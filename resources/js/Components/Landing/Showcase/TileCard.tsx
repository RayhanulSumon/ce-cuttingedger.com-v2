import React, { memo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Tile } from './types';

interface TileCardProps {
    tile: Tile;
    onOpen: (tile: Tile) => void;
    decorative: boolean;
}

export const TileCard = memo(function TileCard({ tile, onOpen, decorative }: TileCardProps) {
    const common = {
        type: 'button' as const,
        onClick: () => onOpen(tile),
        tabIndex: decorative ? -1 : 0,
        'aria-hidden': decorative || undefined,
        'aria-label': decorative ? undefined : `Open ${tile.title}`,
        className:
            'group relative aspect-[0.73] w-full shrink-0 cursor-pointer overflow-hidden rounded-[18px] text-left backface-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.025] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:rounded-[22px]',
    };

    const hoverChip = (
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-surface text-ink opacity-0 shadow-md transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45 group-hover:opacity-100">
            <ArrowUpRight size={16} />
        </span>
    );

    if (tile.kind === 'photo') {
        return (
            <button {...common} className={`${common.className} bg-surface-2 ring-1 ring-inset ring-ink/8`}>
                <img
                    src={tile.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 pt-12 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="block text-2xs font-semibold uppercase tracking-[0.22em] opacity-80">{tile.label}</span>
                    <span className="mt-1 block text-sm font-bold leading-tight">{tile.title}</span>
                </span>
                {hoverChip}
            </button>
        );
    }

    return (
        <button
            {...common}
            style={{
                backgroundColor: tile.bg,
                color: tile.fg,
                boxShadow:
                    tile.bg === 'var(--color-surface)' || tile.bg === 'var(--color-surface-3)'
                        ? 'inset 0 0 0 1px var(--color-line)'
                        : 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
            }}
        >
            <span className="flex h-full flex-col justify-between p-4 sm:p-5">
                <span className="text-2xs font-semibold uppercase tracking-[0.25em] opacity-70">{tile.label}</span>
                <span className="text-lg font-black uppercase leading-[0.95] tracking-[-0.03em] sm:text-2xl">{tile.title}</span>
            </span>
            {hoverChip}
        </button>
    );
});
