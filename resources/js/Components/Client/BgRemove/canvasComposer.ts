import { AspectPreset, ExportFormat, STUDIO_GRADIENTS, StudioSettings } from './types';

function loadImgFromUrl(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to decode image.'));
        img.src = url;
    });
}

function getAlphaBounds(canvas: HTMLCanvasElement): { x: number; y: number; w: number; h: number } {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { x: 0, y: 0, w: canvas.width, h: canvas.height };

    const { width, height } = canvas;
    const { data } = ctx.getImageData(0, 0, width, height);
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y++) {
        const row = y * width * 4;
        for (let x = 0; x < width; x++) {
            if (data[row + x * 4 + 3] > 10) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    if (maxX < minX || maxY < minY) {
        return { x: 0, y: 0, w: width, h: height };
    }
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function applyEdgeRefinement(source: HTMLCanvasElement, contractPx: number, featherPx: number): HTMLCanvasElement {
    if (contractPx <= 0 && featherPx <= 0) {
        return source;
    }

    const { width, height } = source;
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    if (!ctx) return source;

    ctx.drawImage(source, 0, 0);

    if (contractPx > 0) {
        const imgData = ctx.getImageData(0, 0, width, height);
        const srcAlpha = new Uint8ClampedArray(width * height);
        for (let i = 0; i < srcAlpha.length; i++) {
            srcAlpha[i] = imgData.data[i * 4 + 3];
        }
        const radius = Math.min(3, Math.round(contractPx));
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let minA = 255;
                for (let dy = -radius; dy <= radius; dy++) {
                    const ny = y + dy;
                    if (ny < 0 || ny >= height) {
                        minA = 0;
                        break;
                    }
                    for (let dx = -radius; dx <= radius; dx++) {
                        const nx = x + dx;
                        if (nx < 0 || nx >= width) {
                            minA = 0;
                            break;
                        }
                        const a = srcAlpha[ny * width + nx];
                        if (a < minA) minA = a;
                    }
                }
                imgData.data[(y * width + x) * 4 + 3] = minA;
            }
        }
        ctx.putImageData(imgData, 0, 0);
    }

    if (featherPx > 0) {
        const mask = document.createElement('canvas');
        mask.width = width;
        mask.height = height;
        const mCtx = mask.getContext('2d');
        if (mCtx) {
            mCtx.filter = `blur(${featherPx}px)`;
            mCtx.drawImage(out, 0, 0);
            ctx.globalCompositeOperation = 'destination-in';
            ctx.drawImage(mask, 0, 0);
            ctx.globalCompositeOperation = 'source-over';
        }
    }

    return out;
}

function resolveTargetDimensions(
    subjectW: number,
    subjectH: number,
    paddingPercent: number,
    aspect: AspectPreset
): { width: number; height: number } {
    const padFactor = 1 + (Math.max(0, paddingPercent) / 100) * 2;
    const baseW = Math.max(1, Math.round(subjectW * padFactor));
    const baseH = Math.max(1, Math.round(subjectH * padFactor));

    if (aspect === 'original') {
        return { width: baseW, height: baseH };
    }

    const ratio = aspect === '1:1' ? 1 : aspect === '4:5' ? 4 / 5 : 16 / 9;
    if (baseW / baseH > ratio) {
        return { width: baseW, height: Math.round(baseW / ratio) };
    }
    return { width: Math.round(baseH * ratio), height: baseH };
}

/** Composites cutout blob with edge refinement, auto-trim, padding, aspect ratio, backdrop, and drop shadow. */
export async function composeCutoutBlob(
    cutoutBlob: Blob,
    settings: StudioSettings,
    overrideFormat?: ExportFormat
): Promise<Blob> {
    const cutoutUrl = URL.createObjectURL(cutoutBlob);
    try {
        const img = await loadImgFromUrl(cutoutUrl);
        const raw = document.createElement('canvas');
        raw.width = img.naturalWidth;
        raw.height = img.naturalHeight;
        const rawCtx = raw.getContext('2d');
        if (!rawCtx) throw new Error('Canvas unavailable.');
        rawCtx.drawImage(img, 0, 0);

        const refined = applyEdgeRefinement(raw, settings.edgeContract, settings.edgeFeather);
        const bounds = settings.autoTrim
            ? getAlphaBounds(refined)
            : { x: 0, y: 0, w: refined.width, h: refined.height };

        const subjectCanvas = document.createElement('canvas');
        subjectCanvas.width = bounds.w;
        subjectCanvas.height = bounds.h;
        const sCtx = subjectCanvas.getContext('2d');
        if (!sCtx) throw new Error('Canvas unavailable.');
        sCtx.drawImage(refined, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, bounds.w, bounds.h);

        const { width, height } = resolveTargetDimensions(
            bounds.w,
            bounds.h,
            settings.autoTrim || settings.aspectPreset !== 'original' ? settings.paddingPercent : 0,
            settings.aspectPreset
        );

        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = width;
        finalCanvas.height = height;
        const ctx = finalCanvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');

        const format = overrideFormat ?? settings.exportFormat;

        // 1. Draw backdrop
        if (settings.backdropMode === 'solid') {
            ctx.fillStyle = settings.solidColor;
            ctx.fillRect(0, 0, width, height);
        } else if (settings.backdropMode === 'gradient') {
            const preset = STUDIO_GRADIENTS.find((g) => g.id === settings.gradientId) ?? STUDIO_GRADIENTS[0];
            const grad = ctx.createLinearGradient(0, 0, width, height);
            grad.addColorStop(0, preset.from);
            grad.addColorStop(1, preset.to);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);
        } else if (settings.backdropMode === 'image' && settings.bgImageUrl) {
            const bgImg = await loadImgFromUrl(settings.bgImageUrl);
            const scale = Math.max(width / bgImg.naturalWidth, height / bgImg.naturalHeight);
            const drawW = bgImg.naturalWidth * scale;
            const drawH = bgImg.naturalHeight * scale;
            ctx.drawImage(bgImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
        } else if (format === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
        }

        // 2. Draw subject (with optional studio drop shadow)
        const drawX = Math.round((width - bounds.w) / 2);
        const drawY = Math.round((height - bounds.h) / 2);

        if (settings.shadowEnabled) {
            ctx.save();
            ctx.shadowColor = `rgba(15, 23, 42, ${(settings.shadowOpacity / 100).toFixed(2)})`;
            ctx.shadowBlur = settings.shadowBlur;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = settings.shadowOffsetY;
            ctx.drawImage(subjectCanvas, drawX, drawY);
            ctx.restore();
        } else {
            ctx.drawImage(subjectCanvas, drawX, drawY);
        }

        return await new Promise<Blob>((resolve, reject) => {
            finalCanvas.toBlob(
                (b) => (b ? resolve(b) : reject(new Error('Failed to export image.'))),
                format,
                format === 'image/png' ? undefined : settings.exportQuality / 100
            );
        });
    } finally {
        URL.revokeObjectURL(cutoutUrl);
    }
}

const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[n] = c >>> 0;
    }
    return table;
})();

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

/** Zero-dependency standard ZIP (STORE) archive builder for batch cutout downloads. */
export function buildZipBlob(entries: Array<{ name: string; data: Uint8Array }>): Blob {
    const encoder = new TextEncoder();
    const localParts: Uint8Array[] = [];
    const centralParts: Uint8Array[] = [];
    let offset = 0;

    for (const entry of entries) {
        const nameBytes = encoder.encode(entry.name);
        const crc = crc32(entry.data);
        const size = entry.data.length;

        const local = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.length, true);
        local.set(nameBytes, 30);
        localParts.push(local, entry.data);

        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);
        centralParts.push(central);

        offset += local.length + size;
    }

    const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob(
        [...localParts, ...centralParts, eocd].map((u8) => u8.buffer as ArrayBuffer),
        { type: 'application/zip' }
    );
}
