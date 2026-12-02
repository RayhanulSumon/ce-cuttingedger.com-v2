import React from 'react';
import { Folder } from 'lucide-react';
import {
    TryOnGarmentTileGrid,
    type GarmentTileItem,
} from '@/Components/Services/TryOnGarmentTileGrid';

interface TryOnGarmentsSectionProps {
    garmentTiles: GarmentTileItem[];
    filledCount: number;
    cloudLink: string;
    instructions: string;
    garmentError?: string;
    onSetTileFile: (key: string, file: File | null) => void;
    onSetTileSublabel: (key: string, sublabel: string) => void;
    onAddCustomTile: (label: string) => void;
    onRemoveCustomTile: (key: string) => void;
    onPickFromGallery: (key: string, label: string) => void;
    onCloudLinkChange: (val: string) => void;
    onInstructionsChange: (val: string) => void;
}

export function TryOnGarmentsSection({
    garmentTiles,
    filledCount,
    cloudLink,
    instructions,
    garmentError,
    onSetTileFile,
    onSetTileSublabel,
    onAddCustomTile,
    onRemoveCustomTile,
    onPickFromGallery,
    onCloudLinkChange,
    onInstructionsChange,
}: TryOnGarmentsSectionProps) {
    return (
        <section className="rounded-3xl border border-ink/10 bg-surface p-5 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.12)] sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-ink/10 pb-3.5">
                <div>
                    <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        Step 02
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                        Garments &amp; Styling References
                    </h2>
                    <p className="mt-0.5 text-xs text-subtle">
                        Click any tile to upload a garment or styling reference, and add item labels
                        (e.g. &ldquo;shirt&rdquo;, &ldquo;blazer&rdquo;).
                    </p>
                </div>
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-2xs font-bold text-ink">
                    {filledCount} attached
                </span>
            </div>

            <div className="mt-4 space-y-4">
                <TryOnGarmentTileGrid
                    tiles={garmentTiles}
                    onSetTileFile={onSetTileFile}
                    onSetTileSublabel={onSetTileSublabel}
                    onAddCustomTile={onAddCustomTile}
                    onRemoveCustomTile={onRemoveCustomTile}
                    onPickFromGallery={onPickFromGallery}
                    error={garmentError}
                />

                <div className="grid grid-cols-1 gap-3 border-t border-ink/10 pt-4 sm:grid-cols-2">
                    <div>
                        <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
                            <Folder size={13} className="text-primary" />
                            Cloud Folder Link (Optional)
                        </label>
                        <input
                            type="url"
                            value={cloudLink}
                            onChange={(e) => onCloudLinkChange(e.target.value)}
                            placeholder="https://drive.google.com/..."
                            className="mt-1.5 h-9 w-full rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/50 focus:border-primary focus:bg-surface focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-ink">
                            Styling &amp; Fit Notes (Optional)
                        </label>
                        <input
                            type="text"
                            value={instructions}
                            onChange={(e) => onInstructionsChange(e.target.value)}
                            placeholder="e.g. Tuck the top in, relaxed sleeve drape, studio light..."
                            className="mt-1.5 h-9 w-full rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/50 focus:border-primary focus:bg-surface focus:outline-none"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
