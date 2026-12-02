import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useInViewport } from '@/hooks/useInViewport';
import { PAD_X, PillButton, Reveal } from './shared';
import { TileCard } from './Showcase/TileCard';
import { TileModal } from './Showcase/TileModal';
import { buildShowcaseColumns, LANE_CONFIGS, LANE_MASK_CLASS } from './Showcase/constants';
import { ShowcaseProps, Tile } from './Showcase/types';
import { useShowcaseMarquee } from './Showcase/useShowcaseMarquee';

export const ShowcaseSection = memo(function ShowcaseSection({
    active,
    projects,
    onOverlayChange,
}: ShowcaseProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const inView = useInViewport(rootRef);
    const [openTile, setOpenTile] = useState<Tile | null>(null);

    const columns = useMemo(() => buildShowcaseColumns(projects), [projects]);

    const { trackRefs, pausedRefs } = useShowcaseMarquee({
        active,
        inView,
        isOverlayOpen: openTile !== null,
        columns,
    });

    const open = useCallback(
        (tile: Tile) => {
            setOpenTile(tile);
            onOverlayChange?.(true);
        },
        [onOverlayChange],
    );

    const close = useCallback(() => {
        setOpenTile(null);
        onOverlayChange?.(false);
    }, [onOverlayChange]);

    return (
        <div
            ref={rootRef}
            className="relative grid h-full w-full grid-rows-[auto_1fr] overflow-hidden bg-page md:grid-cols-[1fr_minmax(300px,48%)] md:grid-rows-1"
        >
            <div className={`relative z-10 flex flex-col justify-center pb-4 pt-24 sm:pt-28 md:pb-10 md:pt-28 ${PAD_X}`}>
                <Reveal active={active}>
                    <h2 className="text-section font-display font-bold uppercase tracking-[-0.025em] text-ink">
                        What We Achieved
                    </h2>
                </Reveal>
                <Reveal active={active} delay={0.14}>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                        Catalogs, campaigns and AI fashion models delivered for fashion and e-commerce brands, from{' '}
                        <strong className="font-semibold text-ink">one-off retouches</strong> to{' '}
                        <strong className="font-semibold text-ink">thousand-SKU programmes</strong>.
                    </p>
                </Reveal>
                <Reveal active={active} delay={0.24} className="mt-5 flex flex-wrap items-center gap-2.5 md:mt-7">
                    <PillButton href="/case-studies" variant="dark">
                        View Case Studies
                    </PillButton>
                    <PillButton href="/book-a-demo" variant="outline">
                        Book a Demo
                        <ArrowUpRight
                            size={14}
                            className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                    </PillButton>
                </Reveal>
            </div>

            <div className="relative min-h-0 overflow-hidden px-5 pb-6 pt-3 sm:px-10 md:pb-10 md:pl-0 md:pr-16 md:pt-28 lg:pr-20 lg:pt-28">
                <div className="flex h-full gap-3.5">
                    {columns.map((tiles, colIdx) => (
                        <Reveal
                            key={colIdx}
                            active={active}
                            delay={LANE_CONFIGS[colIdx].staggerDelay}
                            y="34px"
                            x="0px"
                            className={`${colIdx === 2 ? 'hidden sm:block' : ''} h-full min-w-0 flex-1`}
                        >
                            <div
                                className={`h-full w-full overflow-hidden px-1 py-1 [contain:layout_style_paint] ${LANE_MASK_CLASS}`}
                                onPointerEnter={(event) => {
                                    if (event.pointerType === 'mouse') {
                                        pausedRefs.current[colIdx] = true;
                                    }
                                }}
                                onPointerLeave={() => {
                                    pausedRefs.current[colIdx] = false;
                                }}
                                onFocus={() => {
                                    pausedRefs.current[colIdx] = true;
                                }}
                                onBlur={(event) => {
                                    if (!event.currentTarget.contains(event.relatedTarget)) {
                                        pausedRefs.current[colIdx] = false;
                                    }
                                }}
                            >
                                <div
                                    ref={(el) => {
                                        trackRefs.current[colIdx] = el;
                                    }}
                                    className="flex flex-col gap-3 pb-3 will-change-transform"
                                >
                                    {[...tiles, ...tiles].map((tile, tileIdx) => (
                                        <TileCard
                                            key={`${tile.id}-${tileIdx}`}
                                            tile={tile}
                                            onOpen={open}
                                            decorative={tileIdx >= tiles.length}
                                        />
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>

            <TileModal tile={openTile} onClose={close} />
        </div>
    );
});
