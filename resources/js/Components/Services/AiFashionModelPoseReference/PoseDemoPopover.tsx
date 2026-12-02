import React from 'react';
import type { PoseMeta } from './types';

interface PoseDemoPopoverProps {
    meta: PoseMeta;
    popoverPosition: string;
    arrowPosition: string;
}

export function PoseDemoPopover({
    meta,
    popoverPosition,
    arrowPosition,
}: PoseDemoPopoverProps) {
    return (
        <div
            className={`pointer-events-none absolute bottom-full z-50 mb-2.5 w-60 opacity-0 transition-all duration-150 group-hover/demo:opacity-100 ${popoverPosition}`}
        >
            <div className="rounded-2xl border border-line bg-surface p-2.5 text-left text-ink shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                <div className="relative h-40 w-full overflow-hidden rounded-xl border border-line/60 bg-surface-2">
                    <img
                        src={meta.imagePath}
                        alt={meta.title}
                        className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2 text-white">
                        <span className="rounded bg-primary/95 px-1.5 py-0.5 text-[8.5px] font-bold text-white">
                            {meta.angleBadge}
                        </span>
                    </div>
                </div>
                <div className="mt-2 px-0.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                            {meta.title}
                        </span>
                        <span className="text-[9px] font-medium text-subtle">{meta.lens}</span>
                    </div>
                    <p className="mt-1 text-2xs leading-relaxed text-subtle">
                        {meta.description}
                    </p>
                </div>
                <div
                    className={`absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-line bg-surface ${arrowPosition}`}
                />
            </div>
        </div>
    );
}
