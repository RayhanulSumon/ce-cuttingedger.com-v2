import React, { useRef, useState } from 'react';
import { Maximize2, Plus, RotateCcw, X } from 'lucide-react';
import { TwinSpriteCrop } from '@/Components/Landing/DigitalTwins/TwinSpriteCrop';
import { DigitalTwinModel } from '@/Components/Landing/DigitalTwins/twins';

export interface GarmentTileItem {
    key: string;
    label: string;
    sublabel: string;
    file: File | null;
    previewUrl: string | null;
    isCustom?: boolean;
}

export interface ModelTileConfig {
    imageUrl: string | null;
    twin?: DigitalTwinModel | null;
    label: string;
    sublabel?: string;
    canRemove?: boolean;
    onPickModel?: () => void;
    onClearModel?: () => void;
}

export const DEFAULT_TRY_ON_TILES: Array<{ key: string; label: string; placeholder: string }> = [
    { key: 'pose', label: 'Pose', placeholder: 'e.g. walking, front' },
    { key: 'accessories', label: 'Accessories', placeholder: 'e.g. sunglasses, watch' },
    { key: 'jacket', label: 'Jacket', placeholder: 'e.g. blazer, trench' },
    { key: 'top', label: 'Top', placeholder: 'e.g. shirt' },
    { key: 'bags_belts', label: 'Bags & Belts', placeholder: 'e.g. leather tote' },
    { key: 'footwear', label: 'Footwear', placeholder: 'e.g. sneakers' },
    { key: 'bottom', label: 'Bottom', placeholder: 'e.g. trousers' },
    { key: 'background', label: 'Background', placeholder: 'e.g. studio grey' },
];

interface TryOnGarmentTileGridProps {
    modelTile: ModelTileConfig;
    tiles: GarmentTileItem[];
    onSetTileFile: (key: string, file: File | null) => void;
    onSetTileSublabel: (key: string, sublabel: string) => void;
    onAddCustomTile: (label: string) => void;
    onRemoveCustomTile: (key: string) => void;
    error?: string;
}

export function TryOnGarmentTileGrid({
    modelTile,
    tiles,
    onSetTileFile,
    onSetTileSublabel,
    onAddCustomTile,
    onRemoveCustomTile,
    error,
}: TryOnGarmentTileGridProps) {
    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const [lightbox, setLightbox] = useState<{
        url: string;
        title: string;
        subtitle?: string;
    } | null>(null);
    const [isAddingRef, setIsAddingRef] = useState(false);
    const [newRefLabel, setNewRefLabel] = useState('');

    const handleAddCustomSubmit = () => {
        const trimmed = newRefLabel.trim();
        if (!trimmed) {
            return;
        }
        onAddCustomTile(trimmed);
        setNewRefLabel('');
        setIsAddingRef(false);
    };

    const renderGarmentTile = (tile: GarmentTileItem) => {
        const defaultMeta = DEFAULT_TRY_ON_TILES.find((d) => d.key === tile.key);
        const placeholder = defaultMeta?.placeholder ?? 'Add label...';
        const hasImage = Boolean(tile.previewUrl && tile.file);

        return (
            <div key={tile.key} className="relative">
                <input
                    ref={(el) => {
                        fileInputRefs.current[tile.key] = el;
                    }}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                    onChange={(e) => {
                        const picked = e.target.files?.[0] ?? null;
                        if (picked) {
                            onSetTileFile(tile.key, picked);
                        }
                    }}
                    className="hidden"
                />

                {hasImage ? (
                    <div className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2 shadow-xs ring-1 ring-ink/10">
                        <img
                            src={tile.previewUrl ?? ''}
                            alt={`${tile.label}${tile.sublabel ? ` — ${tile.sublabel}` : ''}`}
                            onClick={() => fileInputRefs.current[tile.key]?.click()}
                            className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSetTileFile(tile.key, null);
                                const input = fileInputRefs.current[tile.key];
                                if (input) {
                                    input.value = '';
                                }
                            }}
                            aria-label={`Remove ${tile.label}`}
                            title={`Remove ${tile.label}`}
                            className="absolute left-1.5 top-1.5 z-10 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-all hover:bg-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <RotateCcw size={11} />
                        </button>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setLightbox({
                                    url: tile.previewUrl ?? '',
                                    title: tile.label,
                                    subtitle: tile.sublabel || tile.file?.name,
                                });
                            }}
                            aria-label={`Preview ${tile.label}`}
                            title="Preview image"
                            className="absolute bottom-1.5 right-1.5 z-10 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-all hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <Maximize2 size={11} />
                        </button>

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-7 pb-2 pt-8 text-center">
                            <p className="truncate text-xs font-bold leading-tight text-white">
                                {tile.label}
                            </p>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingKey(tile.key);
                                }}
                                className="pointer-events-auto mx-auto mt-0.5 block max-w-full cursor-pointer truncate rounded px-1 text-[11px] font-medium leading-tight text-white/90 hover:bg-white/15"
                            >
                                {tile.sublabel || 'add label'}
                            </button>
                        </div>

                        {editingKey === tile.key && (
                            <div
                                className="absolute inset-x-1.5 bottom-1.5 z-20 rounded-lg bg-ink/95 p-1.5 shadow-lg backdrop-blur-sm"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-center gap-1">
                                    <input
                                        type="text"
                                        autoFocus
                                        value={tile.sublabel}
                                        onChange={(e) =>
                                            onSetTileSublabel(tile.key, e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                setEditingKey(null);
                                            }
                                        }}
                                        placeholder={placeholder}
                                        className="h-6 w-full rounded bg-white/15 px-1.5 text-[11px] text-white placeholder:text-white/50 focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setEditingKey(null)}
                                        className="h-6 shrink-0 cursor-pointer rounded bg-primary px-1.5 text-[10px] font-bold text-white"
                                    >
                                        OK
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="relative aspect-square">
                        <button
                            type="button"
                            onClick={() => fileInputRefs.current[tile.key]?.click()}
                            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-ink/[0.06] bg-surface-2/60 p-2 text-center transition-all hover:border-ink/15 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <Plus size={18} strokeWidth={1.6} className="text-subtle" />
                            <span className="text-xs font-medium text-ink/80">
                                {tile.label}
                            </span>
                        </button>
                        {tile.isCustom && (
                            <button
                                type="button"
                                onClick={() => onRemoveCustomTile(tile.key)}
                                aria-label={`Delete ${tile.label} slot`}
                                className="absolute right-1.5 top-1.5 grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-surface text-subtle shadow-xs hover:text-danger"
                            >
                                <X size={11} />
                            </button>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const renderModelTile = () => {
        const hasModel = Boolean(modelTile.twin || modelTile.imageUrl);

        if (!hasModel) {
            return (
                <button
                    key="model-slot"
                    type="button"
                    onClick={modelTile.onPickModel}
                    className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-ink/[0.06] bg-surface-2/60 p-2 text-center transition-all hover:border-primary/40 hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    <Plus size={18} strokeWidth={1.6} className="text-subtle" />
                    <span className="text-xs font-medium text-ink/80">Model / Face</span>
                </button>
            );
        }

        return (
            <div
                key="model-slot"
                className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2 shadow-xs ring-1 ring-ink/10"
            >
                {modelTile.twin ? (
                    <div
                        onClick={modelTile.onPickModel}
                        className="h-full w-full cursor-pointer bg-surface-2"
                    >
                        <TwinSpriteCrop
                            twin={modelTile.twin}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    </div>
                ) : (
                    <img
                        src={modelTile.imageUrl ?? ''}
                        alt={modelTile.label}
                        onClick={modelTile.onPickModel}
                        className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                )}

                {modelTile.canRemove && modelTile.onClearModel && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            modelTile.onClearModel?.();
                        }}
                        aria-label="Remove model photo"
                        title="Remove model photo"
                        className="absolute left-1.5 top-1.5 z-10 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-all hover:bg-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <RotateCcw size={11} />
                    </button>
                )}

                {modelTile.imageUrl && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setLightbox({
                                url: modelTile.imageUrl ?? '',
                                title: modelTile.label,
                                subtitle: modelTile.sublabel,
                            });
                        }}
                        aria-label="Preview model"
                        title="Preview model"
                        className="absolute bottom-1.5 right-1.5 z-10 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-all hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <Maximize2 size={11} />
                    </button>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-7 pb-2 pt-8 text-center">
                    <p className="truncate text-xs font-bold leading-tight text-white">
                        {modelTile.label}
                    </p>
                    {modelTile.sublabel && (
                        <p className="truncate text-[10px] font-medium text-white/85">
                            {modelTile.sublabel}
                        </p>
                    )}
                </div>
            </div>
        );
    };

    const firstTile = tiles[0];
    const remainingTiles = tiles.slice(1);

    return (
        <div className="space-y-3">
            <div className="grid w-full grid-cols-3 gap-2.5">
                {firstTile && renderGarmentTile(firstTile)}
                {renderModelTile()}
                {remainingTiles.map((tile) => renderGarmentTile(tile))}

                {/* + Add reference tile */}
                {isAddingRef ? (
                    <div className="flex aspect-square flex-col justify-between rounded-xl border border-primary/40 bg-surface p-2.5 shadow-xs">
                        <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-primary">
                                Label
                            </span>
                            <input
                                type="text"
                                autoFocus
                                value={newRefLabel}
                                onChange={(e) => setNewRefLabel(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddCustomSubmit();
                                    } else if (e.key === 'Escape') {
                                        setIsAddingRef(false);
                                    }
                                }}
                                placeholder="e.g. Scarf, Dress"
                                className="mt-1 h-7 w-full rounded-lg border border-ink/15 bg-surface-2 px-2 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={handleAddCustomSubmit}
                                className="flex-1 cursor-pointer rounded-lg bg-primary py-1 text-[11px] font-bold text-primary-foreground hover:bg-primary-hover"
                            >
                                Add
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsAddingRef(false);
                                    setNewRefLabel('');
                                }}
                                className="cursor-pointer rounded-lg border border-ink/15 px-2 py-1 text-[11px] font-semibold text-subtle hover:text-ink"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setIsAddingRef(true)}
                        className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-ink/[0.06] bg-surface-2/60 p-2 text-center transition-all hover:border-ink/15 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <Plus size={18} strokeWidth={1.6} className="text-subtle" />
                        <span className="text-xs font-medium text-ink/80">
                            Add reference
                        </span>
                    </button>
                )}
            </div>

            {error && <p className="text-xs font-semibold text-danger">{error}</p>}

            {/* Lightbox Preview */}
            {lightbox && lightbox.url && (
                <div
                    className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
                    onClick={() => setLightbox(null)}
                >
                    <div
                        className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setLightbox(null)}
                            aria-label="Close preview"
                            className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/80 text-white hover:bg-ink"
                        >
                            <X size={16} />
                        </button>
                        <img
                            src={lightbox.url}
                            alt={lightbox.title}
                            className="max-h-[76vh] w-auto rounded-xl object-contain"
                        />
                        <div className="mt-2 flex items-center justify-between px-1 text-xs">
                            <span className="font-bold text-ink">
                                {lightbox.title}
                                {lightbox.subtitle ? ` — ${lightbox.subtitle}` : ''}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
