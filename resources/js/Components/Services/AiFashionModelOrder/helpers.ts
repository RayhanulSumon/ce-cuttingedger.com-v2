import type {
    AiFashionModel,
    AiFashionModelAttributeItem,
} from '@/Components/Landing/AiFashionModels/twins';
import type { StudioBackgroundValue } from '../StudioBackgroundSelector';
import type { AttrValuesMap, OrderMode } from './types';

export function findInitialTwin(
    twins: AiFashionModel[],
    initialTwinSlug: string,
    initialReference: string,
    initialMode: OrderMode
): AiFashionModel | null {
    const needle = (initialTwinSlug || initialReference).trim().toLowerCase();
    if (!needle) {
        return initialMode === 'custom'
            ? null
            : (twins.find((t) => !t.isCopyrightSold) ?? twins[0] ?? null);
    }
    return (
        twins.find(
            (t) =>
                t.slug?.toLowerCase() === needle ||
                t.name.toLowerCase() === needle ||
                t.name.toLowerCase().includes(needle) ||
                `look ${t.lookNumber}` === needle
        ) ?? null
    );
}

export function resolveReferenceError(
    localError: string | null,
    errors?: Record<string, string>
): string | null {
    if (localError) return localError;
    if (!errors) return null;
    if (errors.pose_references) return errors.pose_references;

    const poseKey = Object.keys(errors).find(
        (k) => k.startsWith('pose_references.') || k.startsWith('pose_references')
    );
    if (poseKey && errors[poseKey]) {
        const raw = errors[poseKey];
        const poseName = poseKey.replace('pose_references.', '').split('.')[0];
        if (raw.includes('failed to upload')) {
            return `The "${poseName}" photo failed to upload. Please ensure your file is a valid image (JPG, PNG, WEBP, TIFF, PSD) under 25MB and try again.`;
        }
        return `${poseName}: ${raw}`;
    }

    const attachKey = Object.keys(errors).find((k) => k.startsWith('attachments'));
    if (attachKey && errors[attachKey]) {
        return errors[attachKey];
    }

    return null;
}

export function extractPoseErrors(errors?: Record<string, string>): Record<string, string> {
    if (!errors) return {};
    const map: Record<string, string> = {};
    Object.entries(errors).forEach(([k, v]) => {
        if (k.startsWith('pose_references.')) {
            const poseName = k.replace('pose_references.', '').split('.')[0];
            map[poseName] = v.includes('failed to upload') ? 'Upload failed (max 25MB)' : v;
        }
    });
    return map;
}

export function formatOrderAttributes(
    twinAttributes: AiFashionModelAttributeItem[],
    attrValues: AttrValuesMap,
    showTraitsStep: boolean,
    mode: OrderMode,
    studioBackground: StudioBackgroundValue
): Record<string, string | Record<string, string>> {
    const formatted: Record<string, string | Record<string, string>> = {};

    if (showTraitsStep) {
        twinAttributes.forEach((attr) => {
            const raw = attrValues[attr.slug];
            if (!raw) return;
            if (attr.inputType === 'unit_input') {
                if (raw.unit || raw.value) {
                    formatted[attr.name] = `${raw.value || ''} ${raw.unit || ''}`.trim();
                }
            } else if (attr.inputType === 'select') {
                if (raw.selected === attr.customLabel && raw.customValue) {
                    formatted[attr.name] = `${raw.selected}: ${raw.customValue}`;
                } else if (raw.selected) {
                    formatted[attr.name] = raw.selected;
                }
            } else if (attr.inputType === 'multi_input') {
                const clean: Record<string, string> = {};
                Object.entries(raw).forEach(([k, v]) => {
                    if (v !== undefined) {
                        clean[k] = v;
                    }
                });
                formatted[attr.name] = clean;
            }
        });
    }

    if (mode === 'custom') {
        formatted['Background'] = studioBackground.label;
    }

    return formatted;
}
