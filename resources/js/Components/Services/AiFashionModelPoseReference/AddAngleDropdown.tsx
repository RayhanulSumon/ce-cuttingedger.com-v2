import React, { useRef, useState } from 'react';
import { Focus, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { CREDITS_PER_POSE, POSE_CATEGORIES, POSE_METADATA } from './constants';

interface AddAngleDropdownProps {
    availablePoses: readonly string[];
    onSelectPose: (pose: string) => void;
}

export function AddAngleDropdown({ availablePoses, onSelectPose }: AddAngleDropdownProps) {
    const [addMenuOpen, setAddMenuOpen] = useState(false);
    const [menuPlacement, setMenuPlacement] = useState<{
        vertical: 'up' | 'down';
        horizontal: 'left' | 'right';
    }>({ vertical: 'up', horizontal: 'right' });

    const addButtonRef = useRef<HTMLButtonElement | null>(null);

    if (availablePoses.length === 0) {
        return null;
    }

    const handleToggleAddMenu = () => {
        if (!addMenuOpen && addButtonRef.current) {
            const rect = addButtonRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            const vertical = spaceBelow < 340 && spaceAbove > 280 ? 'up' : 'down';
            const horizontal = rect.right > window.innerWidth - 140 ? 'right' : 'left';
            setMenuPlacement({ vertical, horizontal });
        }
        setAddMenuOpen((prev) => !prev);
    };

    return (
        <div className="relative">
            <button
                ref={addButtonRef}
                type="button"
                onClick={handleToggleAddMenu}
                className="group flex h-full min-h-[140px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 bg-surface-2/30 p-2.5 text-center transition-colors hover:border-primary/50 hover:bg-primary/[0.04]"
            >
                <div className="grid h-7 w-7 place-items-center rounded-full bg-surface text-subtle transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                    <Plus size={15} />
                </div>
                <span className="mt-1.5 text-xs font-bold text-ink group-hover:text-primary">
                    Add Angle
                </span>
                <span className="mt-0.5 text-[10px] text-subtle">
                    {availablePoses.length} available
                </span>
            </button>

            {addMenuOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setAddMenuOpen(false)}
                    />
                    <div
                        className={`absolute z-50 w-72 max-w-[90vw] rounded-2xl border border-line bg-surface p-2.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-md ${
                            menuPlacement.vertical === 'up'
                                ? 'bottom-full mb-2'
                                : 'top-full mt-2'
                        } ${menuPlacement.horizontal === 'right' ? 'right-0' : 'left-0'}`}
                    >
                        <div className="flex items-center justify-between border-b border-line/60 px-1 pb-2 text-2xs font-bold uppercase tracking-wider text-subtle">
                            <span>Add Camera Angle</span>
                            <span className="text-primary">+{CREDITS_PER_POSE} Cr / pose</span>
                        </div>

                        <div className="mt-2 max-h-72 space-y-3 overflow-y-auto pr-1">
                            {POSE_CATEGORIES.map((cat) => {
                                const catAvailable = cat.poses.filter((p) =>
                                    availablePoses.includes(p)
                                );
                                if (catAvailable.length === 0) return null;

                                return (
                                    <div key={cat.name}>
                                        <div className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-subtle">
                                            {cat.icon === 'catalog' && (
                                                <ShoppingBag size={11} className="text-primary" />
                                            )}
                                            {cat.icon === 'editorial' && (
                                                <Sparkles size={11} className="text-primary" />
                                            )}
                                            {cat.icon === 'detail' && (
                                                <Focus size={11} className="text-primary" />
                                            )}
                                            <span>{cat.name}</span>
                                        </div>
                                        <div className="mt-1 space-y-0.5">
                                            {catAvailable.map((extraPose) => {
                                                const m =
                                                    POSE_METADATA[extraPose] ??
                                                    POSE_METADATA['Front'];
                                                return (
                                                    <button
                                                        key={extraPose}
                                                        type="button"
                                                        onClick={() => {
                                                            onSelectPose(extraPose);
                                                            setAddMenuOpen(false);
                                                        }}
                                                        className="group flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-surface-2"
                                                    >
                                                        <div className="min-w-0 pr-2">
                                                            <div className="truncate text-xs font-bold text-ink transition-colors group-hover:text-primary">
                                                                {extraPose}
                                                            </div>
                                                            <div className="truncate text-[10px] text-subtle">
                                                                {m.subtitle}
                                                            </div>
                                                        </div>
                                                        <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 text-[9px] font-semibold text-subtle group-hover:bg-primary/10 group-hover:text-primary">
                                                            +{CREDITS_PER_POSE} Cr
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
