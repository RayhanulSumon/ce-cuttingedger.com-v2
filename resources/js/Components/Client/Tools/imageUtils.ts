export type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface LoadedImage {
    file: File;
    url: string;
    width: number;
    height: number;
    element: HTMLImageElement;
}

export interface ResizePreset {
    label: string;
    width: number;
    height: number;
    tag: string;
}

export const RESIZE_PRESETS: readonly ResizePreset[] = [
    { label: 'Square Product', width: 1080, height: 1080, tag: '1:1' },
    { label: 'Amazon High-Res', width: 2000, height: 2000, tag: '1:1' },
    { label: 'Portrait Lookbook', width: 1200, height: 1600, tag: '3:4' },
    { label: 'Story / Reel', width: 1080, height: 1920, tag: '9:16' },
    { label: 'Wide Banner', width: 1920, height: 1080, tag: '16:9' },
    { label: 'Web Thumbnail', width: 800, height: 800, tag: '1:1' },
];

export const FORMAT_OPTIONS: readonly { value: OutputFormat; label: string; ext: string; supportsQuality: boolean }[] = [
    { value: 'image/webp', label: 'WebP', ext: 'webp', supportsQuality: true },
    { value: 'image/jpeg', label: 'JPEG', ext: 'jpg', supportsQuality: true },
    { value: 'image/png', label: 'PNG', ext: 'png', supportsQuality: false },
];

export function formatBytes(bytes: number): string {
    if (bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const value = bytes / Math.pow(1024, idx);
    return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

export function getBaseFilename(filename: string): string {
    const dotIndex = filename.lastIndexOf('.');
    return dotIndex > 0 ? filename.slice(0, dotIndex) : filename;
}

export function getExtensionForFormat(format: OutputFormat): string {
    return FORMAT_OPTIONS.find((opt) => opt.value === format)?.ext ?? 'png';
}

export function loadImageFile(file: File): Promise<LoadedImage> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            resolve({
                file,
                url,
                width: img.naturalWidth,
                height: img.naturalHeight,
                element: img,
            });
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Could not decode this image file.'));
        };
        img.src = url;
    });
}

export function renderCanvasToBlob(
    img: HTMLImageElement,
    options: {
        width: number;
        height: number;
        format: OutputFormat;
        quality?: number;
        backgroundColor?: string | null;
    }
): Promise<Blob> {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(options.width));
        canvas.height = Math.max(1, Math.round(options.height));

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            reject(new Error('Canvas context unavailable in this browser.'));
            return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        if (options.backgroundColor) {
            ctx.fillStyle = options.backgroundColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const qualityArg = options.format === 'image/png' ? undefined : (options.quality ?? 0.85);
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Failed to export processed image.'));
                    return;
                }
                resolve(blob);
            },
            options.format,
            qualityArg
        );
    });
}

export function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
