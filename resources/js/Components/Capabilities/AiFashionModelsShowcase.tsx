import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ChevronDown, Clock } from 'lucide-react';
import { TwinPresetModal } from '@/Components/Landing/AiFashionModels/TwinPresetModal';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import { AI_FASHION_MODELS, AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import { aiFashionModelOrderUrl, OrderCta, PAD_X } from '@/Components/Landing/shared';
import { Capability } from '@/types/models';

const ALL = 'All';
const UPCOMING = 'Coming Soon';
const INITIAL_ROWS = 2;
const ROWS_PER_LOAD = 2;
const CARD_STAGE_BACKGROUND = 'linear-gradient(90deg, var(--color-page) 0%, var(--color-surface-2) 55%, var(--color-surface) 100%)';

const CATEGORY_ORDER = ['Female', 'Male', 'Kids'] as const;

interface AiFashionModelsShowcaseProps {
    capability?: Capability;
    parent?: Capability | null;
    aiFashionModels?: AiFashionModel[];
}

function isUpcomingTwin(twin: AiFashionModel): boolean {
    return Boolean(twin.isUpcoming) || twin.archetype.trim().toLowerCase() === 'upcoming' || twin.archetype.trim().toLowerCase() === 'coming soon';
}

function categoryOf(twin: AiFashionModel): string {
    if (isUpcomingTwin(twin)) {
        return UPCOMING;
    }

    return twin.archetype.trim() || 'Editorial';
}

function twinKey(twin: AiFashionModel): string {
    return String(twin.id ?? twin.slug ?? twin.lookNumber);
}

/** Matches `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6` so each Load More reveals full rows. */
function useColumnsPerRow(): number {
    const getColumns = () => {
        if (typeof window === 'undefined') {
            return 6;
        }
        if (window.innerWidth >= 1280) {
            return 6;
        }
        if (window.innerWidth >= 1024) {
            return 4;
        }
        if (window.innerWidth >= 640) {
            return 3;
        }
        return 2;
    };

    const [columns, setColumns] = useState<number>(getColumns);

    useEffect(() => {
        const update = () => setColumns(getColumns());
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    return columns;
}

/**
 * AI fashion models catalog page with a clean minimal top header, under-header category tabs,
 * 2-row initial grid with Load More (+2 rows) pagination, and a dedicated Upcoming preview card.
 */
export function AiFashionModelsShowcase({ capability, parent, aiFashionModels }: AiFashionModelsShowcaseProps) {
    const fallbackUpcoming = useMemo(
        () => AI_FASHION_MODELS.find((twin) => isUpcomingTwin(twin)),
        [],
    );

    const allTwins = useMemo(() => {
        const base = aiFashionModels && aiFashionModels.length > 0 ? aiFashionModels : AI_FASHION_MODELS;
        const upcomingModels = base.filter((twin) => isUpcomingTwin(twin));

        if (upcomingModels.length === 1) {
            return base;
        }

        if (upcomingModels.length > 1) {
            let keptUpcoming = false;
            return base.filter((twin) => {
                if (!isUpcomingTwin(twin)) {
                    return true;
                }
                if (keptUpcoming) {
                    return false;
                }
                keptUpcoming = true;
                return true;
            });
        }

        return fallbackUpcoming ? [...base, fallbackUpcoming] : base;
    }, [aiFashionModels, fallbackUpcoming]);

    const releasedTwins = useMemo(
        () => allTwins.filter((twin) => !isUpcomingTwin(twin)),
        [allTwins],
    );

    const [category, setCategory] = useState<string>(ALL);
    const [visibleRows, setVisibleRows] = useState<number>(INITIAL_ROWS);
    const [modalTwinIndex, setModalTwinIndex] = useState<number | null>(null);
    const [upcomingActiveKey, setUpcomingActiveKey] = useState<string | null>(null);
    const colsPerRow = useColumnsPerRow();

    const closeModal = useCallback(() => setModalTwinIndex(null), []);

    const categories = useMemo(() => {
        const present = new Set(allTwins.map(categoryOf));
        const standardCategories: string[] = ['Female', 'Male', 'Kids'];
        const extraCategories = Array.from(present).filter(
            (name) => !standardCategories.includes(name) && name !== UPCOMING,
        );

        const ordered = [...standardCategories, ...extraCategories];
        ordered.push(UPCOMING);

        return [ALL, ...ordered];
    }, [allTwins]);

    const twins = useMemo(
        () => (category === ALL ? allTwins : allTwins.filter((twin) => categoryOf(twin) === category)),
        [allTwins, category],
    );

    const visibleLimit = visibleRows * colsPerRow;
    const visibleTwins = twins.slice(0, visibleLimit);
    const hasMore = visibleTwins.length < twins.length;

    const handleSelectCategory = (name: string) => {
        setCategory(name);
        setVisibleRows(INITIAL_ROWS);
        setUpcomingActiveKey(null);
    };

    const handleCardClick = (twin: AiFashionModel) => {
        if (isUpcomingTwin(twin)) {
            const key = twinKey(twin);
            setUpcomingActiveKey((current) => (current === key ? null : key));
            return;
        }

        setUpcomingActiveKey(null);
        const releasedIdx = releasedTwins.findIndex((item) => twinKey(item) === twinKey(twin));
        setModalTwinIndex(releasedIdx >= 0 ? releasedIdx : 0);
    };

    return (
        <div className="min-h-screen bg-surface text-ink">
            {/* Clean Top Header */}
            <header className={`border-b border-ink/10 bg-surface pb-6 pt-20 sm:pb-7 sm:pt-24 ${PAD_X}`}>
                <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4">
                    <div>
                        {capability && (
                            <Link
                                href={parent ? `/capabilities/${parent.slug}` : '/capabilities'}
                                prefetch
                                className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-subtle transition-colors hover:text-primary"
                            >
                                <ArrowLeft size={13} />
                                {parent ? `Back to ${parent.title}` : 'All capabilities'}
                            </Link>
                        )}
                        <h1 className="font-display text-[clamp(24px,3vw,38px)] leading-[1.08] text-ink">
                            {capability?.title ?? 'AI fashion models'}
                        </h1>
                    </div>

                    <OrderCta href={aiFashionModelOrderUrl({ mode: 'custom' })}>Order custom model</OrderCta>
                </div>
            </header>

            {/* Category Filter Toolbar + 2-Row Paginated Grid */}
            <section className={`py-6 sm:py-8 ${PAD_X}`}>
                <div className="mx-auto max-w-[1440px]">
                    {/* Clean Category Bar Under Header */}
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div
                            role="tablist"
                            aria-label="Filter AI fashion models by category"
                            className="flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {categories.map((name) => {
                                const isSelected = category === name;

                                return (
                                    <button
                                        key={name}
                                        type="button"
                                        role="tab"
                                        aria-selected={isSelected}
                                        onClick={() => handleSelectCategory(name)}
                                        className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                                            isSelected
                                                ? 'border-ink bg-ink text-white shadow-sm'
                                                : 'border-ink/15 bg-surface text-subtle hover:border-primary/60 hover:text-primary'
                                        }`}
                                    >
                                        {name}
                                    </button>
                                );
                            })}
                        </div>

                        <span className="text-2xs font-semibold uppercase tracking-[0.16em] text-subtle">
                            Showing {visibleTwins.length} of {twins.length} {twins.length === 1 ? 'model' : 'models'}
                        </span>
                    </div>

                    {/* Models Grid */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
                        {visibleTwins.length === 0 ? (
                            <div className="col-span-full py-16 flex flex-col items-center justify-center text-center space-y-3 rounded-2xl border border-dashed border-ink/15 bg-surface-2/40 p-8">
                                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary-ink">
                                    <Clock size={20} />
                                </span>
                                <h3 className="text-base font-bold text-ink">Kids AI fashion models Coming Soon</h3>
                                <p className="text-xs text-muted max-w-sm leading-relaxed">
                                    Our photoreal Kids AI fashion model roster is currently in studio capture and lighting training. Looking for custom age-group models?
                                </p>
                                <Link
                                    href={aiFashionModelOrderUrl({ mode: 'custom' })}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors"
                                >
                                    Order Custom Kids Model &rarr;
                                </Link>
                            </div>
                        ) : (
                            visibleTwins.map((twin) => {
                                const [name, style] = twin.name.split(' — ');
                                const categoryName = categoryOf(twin);
                                const upcoming = isUpcomingTwin(twin);
                                const key = twinKey(twin);
                                const showUpcomingNotice = upcoming && upcomingActiveKey === key;

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => handleCardClick(twin)}
                                        aria-label={upcoming ? `${name} — Coming Soon` : `View ${name}`}
                                        className={`group cursor-pointer overflow-hidden rounded-2xl border bg-white text-left shadow-[0_8px_22px_-16px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] transition-all duration-300 hover:-translate-y-1 ${
                                            showUpcomingNotice
                                                ? 'border-ink/40 ring-2 ring-ink/15'
                                                : 'border-ink/10 hover:border-primary/50 hover:shadow-[0_14px_34px_-16px_color-mix(in_srgb,var(--color-primary)_35%,transparent)]'
                                        }`}
                                    >
                                        <div className="relative aspect-[3/4] overflow-hidden" style={{ background: CARD_STAGE_BACKGROUND }}>
                                            <TwinSpriteCrop
                                                twin={twin}
                                                className={`h-full w-full object-contain transition-transform duration-500 ${
                                                    upcoming ? 'opacity-80 group-hover:scale-[1.03]' : 'group-hover:scale-[1.04]'
                                                }`}
                                            />

                                            {upcoming ? (
                                                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-2xs font-bold uppercase tracking-[0.1em] text-white shadow-sm">
                                                    <Clock size={10} />
                                                    Coming Soon
                                                </span>
                                            ) : (
                                                twin.isCopyrightSold && (
                                                    <span className="absolute left-2 top-2 rounded-full bg-danger px-2.5 py-1 text-2xs font-bold uppercase tracking-[0.1em] text-white shadow-[0_6px_14px_-6px_rgba(220,38,38,0.7)]">
                                                        Sold out
                                                    </span>
                                                )
                                            )}

                                            {showUpcomingNotice ? (
                                                <div
                                                    role="status"
                                                    className="absolute inset-0 flex flex-col items-center justify-center bg-ink/60 p-3 text-center backdrop-blur-[2px]"
                                                >
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink shadow-md">
                                                        <Clock size={12} />
                                                        Coming Soon
                                                    </span>
                                                    <span className="mt-2 text-2xs font-medium text-white/90">
                                                        Available shortly
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:bg-black/15 backdrop-blur-[1px]">
                                                    <span
                                                        className={`inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-bold text-white shadow-lg transition-transform duration-300 group-hover:scale-105 ${
                                                            upcoming ? 'bg-ink' : 'bg-primary'
                                                        }`}
                                                    >
                                                        {upcoming ? 'Coming Soon' : 'View'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-baseline justify-between gap-2 p-3">
                                            <div className="min-w-0">
                                                <h2 className="truncate text-sm font-semibold text-ink">{name}</h2>
                                                <p className="truncate text-2xs text-subtle">{style || categoryName}</p>
                                            </div>
                                            <span className={`shrink-0 text-xs font-bold ${upcoming ? 'text-subtle' : 'text-ink'}`}>
                                                {upcoming ? 'Coming Soon' : twin.presetPrice}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {/* Load More (+2 Rows) Pagination */}
                    {hasMore && (
                        <div className="mt-8 flex justify-center">
                            <button
                                type="button"
                                onClick={() => setVisibleRows((rows) => rows + ROWS_PER_LOAD)}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 bg-surface px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-ink shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white active:translate-y-0"
                            >
                                Load more
                                <ChevronDown size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </section>

            <div className={`fixed inset-0 z-[500] ${modalTwinIndex === null ? 'pointer-events-none' : ''}`}>
                <TwinPresetModal
                    twins={releasedTwins}
                    twinIndex={modalTwinIndex}
                    onSelectTwin={setModalTwinIndex}
                    onClose={closeModal}
                />
            </div>
        </div>
    );
}
