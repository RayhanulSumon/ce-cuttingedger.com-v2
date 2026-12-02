import React, { useMemo, useState } from 'react';
import { Check, Images, Sparkles, X } from 'lucide-react';

export interface ReusableClientAsset {
    url: string;
    order_number: string;
    service_name: string;
    label: string;
    category?: 'ai_fashion_model' | 'try_on' | 'bg_remove' | 'studio';
}

interface AssetGalleryPickerModalProps {
    open: boolean;
    onClose: () => void;
    assets: ReusableClientAsset[];
    selectedUrl?: string | null;
    title?: string;
    subtitle?: string;
    onSelect: (asset: ReusableClientAsset) => void;
}

const CATEGORY_TABS = [
    { id: 'all', label: 'All Assets' },
    { id: 'ai_fashion_model', label: 'AI fashion models' },
    { id: 'try_on', label: 'Try-On' },
    { id: 'bg_remove', label: 'BG Removed' },
] as const;

export function AssetGalleryPickerModal({
    open,
    onClose,
    assets,
    selectedUrl,
    title = 'Pick from Your Asset Gallery',
    subtitle = 'Reuse any completed AI fashion model, Try-On, or Background Removal output without re-uploading.',
    onSelect,
}: AssetGalleryPickerModalProps) {
    const [filter, setFilter] = useState<'all' | 'ai_fashion_model' | 'try_on' | 'bg_remove'>('all');

    const filtered = useMemo(() => {
        if (filter === 'all') {
            return assets;
        }
        return assets.filter((a) => a.category === filter);
    }, [assets, filter]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[600] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-primary">
                            <Sparkles size={12} />
                            Client Asset Library
                        </span>
                        <h3 className="mt-0.5 text-base font-bold text-ink">{title}</h3>
                        <p className="mt-0.5 text-xs text-subtle">{subtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close asset gallery"
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3"
                    >
                        <X size={16} />
                    </button>
                </div>

                {assets.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-b border-line bg-surface-2/60 px-5 py-2.5">
                        {CATEGORY_TABS.map((tab) => {
                            const count =
                                tab.id === 'all'
                                    ? assets.length
                                    : assets.filter((a) => a.category === tab.id).length;
                            if (tab.id !== 'all' && count === 0) {
                                return null;
                            }
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setFilter(tab.id)}
                                    className={`cursor-pointer rounded-full px-3 py-1 text-2xs font-bold transition-all ${
                                        filter === tab.id
                                            ? 'bg-ink text-white'
                                            : 'border border-line bg-surface text-subtle hover:text-ink'
                                    }`}
                                >
                                    {tab.label} ({count})
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-5">
                    {filtered.length > 0 ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                            {filtered.map((asset, idx) => {
                                const isSelected = selectedUrl === asset.url;
                                return (
                                    <button
                                        key={`${asset.url}-${idx}`}
                                        type="button"
                                        onClick={() => {
                                            onSelect(asset);
                                            onClose();
                                        }}
                                        className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                            isSelected
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                                : 'border-ink/10 bg-surface hover:border-primary/45'
                                        }`}
                                    >
                                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-2">
                                            <img
                                                src={asset.url}
                                                alt={asset.label}
                                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                            {isSelected && (
                                                <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                    <Check size={11} strokeWidth={3} />
                                                </span>
                                            )}
                                        </div>
                                        <div className="p-2">
                                            <p className="truncate text-2xs font-bold text-ink">
                                                {asset.label}
                                            </p>
                                            <p className="truncate text-[10px] text-subtle">
                                                {asset.service_name}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-surface-2/50 px-6 py-12 text-center">
                            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-surface text-subtle shadow-xs">
                                <Images size={20} />
                            </div>
                            <p className="mt-3 text-sm font-bold text-ink">
                                No reusable assets yet
                            </p>
                            <p className="mt-1 max-w-sm text-xs text-subtle">
                                Once your AI fashion model, Virtual Try-On, or Background Removal jobs complete, all generated outputs will appear right here for 1-click reuse.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
