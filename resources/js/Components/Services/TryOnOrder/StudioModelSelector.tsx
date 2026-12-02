import React, { useState } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import type { Look } from '@/Components/Landing/TryOn/looks';
import { TRY_ON_STAGE_BACKGROUND } from './constants';
import type { StudioFilter } from './types';

interface StudioModelSelectorProps {
    looks: Look[];
    aiFashionModels: AiFashionModel[];
    activeTwin: AiFashionModel | null;
    activeLook: Look | null;
    isModelPickerOpen: boolean;
    onSetPickerOpen: (open: boolean) => void;
    onSelectLook: (look: Look) => void;
    onSelectTwin: (twin: AiFashionModel) => void;
}

export function StudioModelSelector({
    looks,
    aiFashionModels,
    activeTwin,
    activeLook,
    isModelPickerOpen,
    onSetPickerOpen,
    onSelectLook,
    onSelectTwin,
}: StudioModelSelectorProps) {
    const [studioFilter, setStudioFilter] = useState<StudioFilter>('all');

    if (!isModelPickerOpen && (activeTwin || activeLook)) {
        return (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/[0.04] p-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className="h-14 w-11 shrink-0 overflow-hidden rounded-xl border border-ink/10"
                        style={{ background: TRY_ON_STAGE_BACKGROUND }}
                    >
                        {activeTwin ? (
                            <TwinSpriteCrop
                                twin={activeTwin}
                                className="h-full w-full object-contain"
                            />
                        ) : activeLook ? (
                            <img
                                src={activeLook.model}
                                alt={activeLook.modelName}
                                className="h-full w-full object-contain object-bottom"
                            />
                        ) : null}
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-bold text-ink">
                                {activeTwin?.name ?? activeLook?.modelName}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary-ink">
                                <Check size={10} /> Selected Model
                            </span>
                        </div>
                        <p className="mt-0.5 text-2xs text-subtle">
                            {activeTwin
                                ? `Studio AI fashion model · Look ${activeTwin.lookNumber}`
                                : `Studio Try-On Look · ${looks.length + aiFashionModels.length} studio models available`}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => onSetPickerOpen(true)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:border-primary/40 hover:bg-surface-2"
                >
                    <ArrowLeftRight size={13} />
                    Change Model
                </button>
            </div>
        );
    }

    return (
        <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                {aiFashionModels.length > 0 && (
                    <div className="inline-flex rounded-xl border border-ink/10 bg-surface-2 p-1 text-2xs font-bold">
                        {[
                            {
                                id: 'all' as const,
                                label: `All Studio Models (${looks.length + aiFashionModels.length})`,
                            },
                            {
                                id: 'looks' as const,
                                label: `Try-On Looks (${looks.length})`,
                            },
                            {
                                id: 'twins' as const,
                                label: `Studio AI fashion models (${aiFashionModels.length})`,
                            },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setStudioFilter(tab.id)}
                                className={`cursor-pointer rounded-lg px-2.5 py-1 transition-all ${
                                    studioFilter === tab.id
                                        ? 'bg-ink text-white shadow-xs'
                                        : 'text-subtle hover:text-ink'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}
                {(activeTwin || activeLook) && (
                    <button
                        type="button"
                        onClick={() => onSetPickerOpen(false)}
                        className="cursor-pointer text-xs font-bold text-primary hover:underline"
                    >
                        Done
                    </button>
                )}
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                {studioFilter !== 'twins' &&
                    looks.map((look) => {
                        const isSelected =
                            !activeTwin &&
                            ((activeLook?.id && activeLook.id === look.id) ||
                                activeLook?.modelName === look.modelName);

                        return (
                            <button
                                key={`look-${look.id ?? look.modelName}`}
                                type="button"
                                onClick={() => onSelectLook(look)}
                                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                    isSelected
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                        : 'border-ink/10 bg-surface hover:border-ink/35'
                                }`}
                            >
                                <div
                                    className="relative aspect-[4/5] w-full overflow-hidden"
                                    style={{ background: TRY_ON_STAGE_BACKGROUND }}
                                >
                                    <img
                                        src={look.model}
                                        alt={look.modelName}
                                        className="h-full w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
                                    />
                                    {isSelected && (
                                        <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                            <Check size={11} strokeWidth={3} />
                                        </span>
                                    )}
                                </div>
                                <div className="px-2 py-1.5">
                                    <p className="truncate text-2xs font-bold text-ink">
                                        {look.modelName}
                                    </p>
                                </div>
                            </button>
                        );
                    })}

                {studioFilter !== 'looks' &&
                    aiFashionModels.map((twin) => {
                        const isSelected = activeTwin?.id === twin.id;

                        return (
                            <button
                                key={`twin-${twin.id}`}
                                type="button"
                                onClick={() => onSelectTwin(twin)}
                                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                    isSelected
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                        : 'border-ink/10 bg-surface hover:border-ink/35'
                                }`}
                            >
                                <div
                                    className="relative aspect-[4/5] w-full overflow-hidden"
                                    style={{ background: TRY_ON_STAGE_BACKGROUND }}
                                >
                                    <TwinSpriteCrop
                                        twin={twin}
                                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                                    />
                                    {isSelected && (
                                        <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                            <Check size={11} strokeWidth={3} />
                                        </span>
                                    )}
                                </div>
                                <div className="px-2 py-1.5">
                                    <p className="truncate text-2xs font-bold text-ink">
                                        {twin.name}
                                    </p>
                                    <p className="truncate text-[10px] text-subtle">Studio Twin</p>
                                </div>
                            </button>
                        );
                    })}
            </div>
        </div>
    );
}
