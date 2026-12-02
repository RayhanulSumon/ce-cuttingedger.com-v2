import type { AiFashionModel, AttributeInputType } from './types';

export const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-ink-2';

export const INPUT_CLASS =
    'w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-ring focus:outline-none focus:ring-2 focus:ring-primary/15';

export const ATTRIBUTE_INPUT_TYPE_LABELS: Record<AttributeInputType, string> = {
    unit_input: 'Unit + Value (ft/in)',
    select: 'Option Chips',
    multi_input: 'Multiple Inputs',
};

export function formatFileSize(bytes?: number | null): string {
    if (!bytes || bytes <= 0) {
        return '';
    }
    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function checkIsUpcoming(
    twin: Pick<AiFashionModel, 'archetype' | 'presetPrice' | 'isUpcoming'>,
): boolean {
    return (
        Boolean(twin.isUpcoming) ||
        twin.archetype.trim().toLowerCase() === 'upcoming' ||
        twin.presetPrice.trim().toLowerCase() === 'upcoming'
    );
}
