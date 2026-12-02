import React from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import { getShortPoseName } from '@/Components/Landing/AiFashionModels/TwinPoseStage';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import { TWIN_STAGE_BACKGROUND } from './constants';
import type { OrderMode } from './types';

interface StudioModelPickerProps {
    twins: AiFashionModel[];
    activeTwin: AiFashionModel | null;
    mode: OrderMode;
    isPickingStudioModel: boolean;
    selectedPoses: string[];
    onSetPicking: (picking: boolean) => void;
    onSelectTwin: (twin: AiFashionModel) => void;
    onTogglePose: (pose: string) => void;
}

export function StudioModelPicker({
    twins,
    activeTwin,
    mode,
    isPickingStudioModel,
    selectedPoses,
    onSetPicking,
    onSelectTwin,
    onTogglePose,
}: StudioModelPickerProps) {
    if (isPickingStudioModel || !activeTwin) {
        return (
            <div className="mt-4">
                <div className="mb-2.5 flex items-center justify-between text-2xs text-subtle">
                    <span>Select a Studio Model (hover any model to preview all poses)</span>
                    {activeTwin && (
                        <button
                            type="button"
                            onClick={() => onSetPicking(false)}
                            className="cursor-pointer font-bold text-primary hover:underline"
                        >
                            Back to {activeTwin.name.split(' — ')[0]}
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                    {twins.map((twin, idx) => {
                        const [shortName] = twin.name.split(' — ');
                        const isSelected =
                            (activeTwin?.id && activeTwin.id === twin.id) ||
                            activeTwin?.lookNumber === twin.lookNumber;
                        const isDisabled = mode !== 'custom' && twin.isCopyrightSold;

                        const colPos = idx % 6;
                        const hoverAlign =
                            colPos <= 1
                                ? 'left-0 translate-x-0'
                                : colPos >= 4
                                  ? 'right-0 left-auto translate-x-0'
                                  : 'left-1/2 -translate-x-1/2';

                        return (
                            <div
                                key={twin.id ?? twin.lookNumber}
                                className="group/twin relative"
                            >
                                <button
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => {
                                        onSelectTwin(twin);
                                        onSetPicking(false);
                                    }}
                                    className={`flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                        isSelected
                                            ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                            : isDisabled
                                              ? 'cursor-not-allowed border-ink/10 opacity-45'
                                              : 'border-ink/10 bg-surface hover:border-ink/35'
                                    }`}
                                >
                                    <div
                                        className="relative aspect-[4/5] w-full overflow-hidden"
                                        style={{ background: TWIN_STAGE_BACKGROUND }}
                                    >
                                        <TwinSpriteCrop
                                            twin={twin}
                                            className="h-full w-full object-contain transition-transform duration-300 group-hover/twin:scale-105"
                                        />
                                        {twin.isCopyrightSold && (
                                            <span className="absolute left-1.5 top-1.5 rounded-full bg-danger px-1.5 py-0.5 text-2xs font-bold uppercase text-white">
                                                Sold
                                            </span>
                                        )}
                                        {isSelected && (
                                            <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                <Check size={11} strokeWidth={3} />
                                            </span>
                                        )}
                                    </div>
                                    <div className="px-2 py-1.5">
                                        <p className="truncate text-2xs font-bold text-ink">
                                            {shortName}
                                        </p>
                                        <p className="truncate text-2xs text-subtle">
                                            {twin.archetype}
                                        </p>
                                    </div>
                                </button>

                                {twin.poses && twin.poses.length > 0 && (
                                    <div
                                        className={`pointer-events-none absolute bottom-full z-50 mb-2 w-72 opacity-0 transition-all duration-150 group-hover/twin:opacity-100 ${hoverAlign}`}
                                    >
                                        <div className="rounded-2xl border border-line bg-surface p-2.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                                            <div className="mb-1.5 flex items-center justify-between px-0.5">
                                                <span className="text-xs font-bold text-ink">
                                                    {shortName}
                                                </span>
                                                <span className="text-[10px] font-semibold text-primary">
                                                    {twin.poses.length} Poses Available
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-1.5">
                                                {twin.poses.map((pose) => (
                                                    <div
                                                        key={pose.id}
                                                        className="overflow-hidden rounded-lg border border-line/70"
                                                        style={{ background: pose.backdrop }}
                                                    >
                                                        <div className="aspect-[3/4] w-full overflow-hidden">
                                                            <TwinSpriteCrop
                                                                twin={twin}
                                                                pose={pose}
                                                                className="h-full w-full object-contain"
                                                            />
                                                        </div>
                                                        <p className="truncate bg-surface/90 px-1 py-0.5 text-center text-[9px] font-bold text-ink">
                                                            {getShortPoseName(pose.id)}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="mt-4 space-y-3 rounded-xl border border-primary/25 bg-primary/[0.03] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3">
                <div className="flex items-center gap-3">
                    <div
                        className="h-16 w-12 shrink-0 overflow-hidden rounded-xl border border-ink/10"
                        style={{ background: TWIN_STAGE_BACKGROUND }}
                    >
                        <TwinSpriteCrop
                            twin={activeTwin}
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-ink">
                                {activeTwin.name.split(' — ')[0]}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-2xs font-bold text-primary">
                                <Check size={10} strokeWidth={3} />
                                Selected Model
                            </span>
                        </div>
                        <p className="mt-0.5 text-2xs text-subtle">
                            Look {activeTwin.lookNumber} • {activeTwin.archetype} •{' '}
                            {activeTwin.poses.length} Studio Poses
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => onSetPicking(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3 py-1.5 text-xs font-bold text-ink shadow-2xs transition-colors hover:border-primary/40 hover:text-primary"
                >
                    <ArrowLeftRight size={13} />
                    <span>Change Model</span>
                </button>
            </div>

            <div>
                <p className="mb-1.5 text-2xs font-bold uppercase tracking-wider text-subtle">
                    {activeTwin.name.split(' — ')[0]}&apos;s Poses — Click to select (
                    {activeTwin.poses.length} angles)
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {activeTwin.poses.map((pose) => {
                        const poseShort = getShortPoseName(pose.id);
                        const isPoseActive = selectedPoses.includes(poseShort);
                        return (
                            <button
                                key={pose.id}
                                type="button"
                                onClick={() => {
                                    if (mode === 'custom') {
                                        onTogglePose(poseShort);
                                    }
                                }}
                                className={`overflow-hidden rounded-xl border text-left transition-all ${
                                    mode === 'custom' ? 'cursor-pointer' : ''
                                } ${
                                    isPoseActive
                                        ? 'border-primary/70 ring-1 ring-primary/30 shadow-xs'
                                        : 'border-ink/10 opacity-80 hover:border-ink/30 hover:opacity-100'
                                }`}
                            >
                                <div
                                    className="relative h-24 w-full overflow-hidden"
                                    style={{ background: pose.backdrop }}
                                >
                                    <TwinSpriteCrop
                                        twin={activeTwin}
                                        pose={pose}
                                        className="h-full w-full object-contain"
                                    />
                                    {isPoseActive && (
                                        <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                            <Check size={9} strokeWidth={3} />
                                        </span>
                                    )}
                                </div>
                                <div className="bg-surface px-2 py-1">
                                    <p className="truncate text-2xs font-bold text-ink">
                                        {poseShort}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
