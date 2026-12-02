import { LookPiece } from '@/Components/Landing/TryOn/looks';
import { AdminTryOnLookItem, LookModalTab, Pin, TryOnLookFormErrors } from './types';

export const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-ink-2';

export const INPUT_CLASS =
    'w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-ring focus:outline-none focus:ring-2 focus:ring-primary/15';

export const DEFAULT_NEW_PIECES: LookPiece[] = [
    { name: 'Top Garment', brand: 'Studio Label', image: '' },
    { name: 'Bottom Garment', brand: 'Studio Label', image: '' },
    { name: 'Footwear', brand: 'Studio Label', image: '' },
];

export const DEFAULT_NEW_PINS: Pin[] = [
    { left: 50, top: 28 },
    { left: 50, top: 55 },
    { left: 50, top: 88 },
];

export function shiftIndexMap<T>(record: Record<number, T>, removedIdx: number): Record<number, T> {
    const next: Record<number, T> = {};
    Object.entries(record).forEach(([rawKey, val]) => {
        const key = Number(rawKey);
        if (key < removedIdx) {
            next[key] = val;
        } else if (key > removedIdx) {
            next[key - 1] = val;
        }
    });
    return next;
}

export interface LookValidationFailure {
    tab: LookModalTab;
    errors: TryOnLookFormErrors;
    activePinIndex?: number;
}

export function validateTryOnLookForm(
    modelName: string,
    editingLook: AdminTryOnLookItem | null,
    modelImageFile: File | null,
    pieces: LookPiece[],
): LookValidationFailure | null {
    if (!modelName.trim()) {
        return {
            tab: 'info',
            errors: { model_name: 'Please enter a model name in Step 1.' },
        };
    }

    if (!editingLook && !modelImageFile) {
        return {
            tab: 'info',
            errors: { model_image: 'Please upload a model cutout image in Step 1.' },
        };
    }

    const invalidPieceIdx = pieces.findIndex((p) => !p.name.trim() || !p.brand.trim());
    if (invalidPieceIdx !== -1) {
        return {
            tab: 'pins',
            activePinIndex: invalidPieceIdx,
            errors: {
                pieces: `Piece #${invalidPieceIdx + 1} requires both a garment name and a brand.`,
            },
        };
    }

    return null;
}
