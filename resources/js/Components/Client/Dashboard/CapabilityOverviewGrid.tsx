import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { DASHBOARD_CAPABILITY_CARDS } from './capabilityCards';

interface CapabilityOverviewGridProps {
    stats?: {
        ai_fashion_model_orders?: number;
        try_on_orders?: number;
    };
}

/** Visual overview cards for quick access and management of core studio capabilities. */
export function CapabilityOverviewGrid({ stats }: CapabilityOverviewGridProps) {
    return (
        <section aria-label="Studio capabilities" className="space-y-3.5">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-ink">Main Capabilities</h2>
                    <p className="text-xs text-subtle">
                        Launch and manage your core AI studio workspaces directly from here.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {DASHBOARD_CAPABILITY_CARDS.map((card) => {
                    const Icon = card.icon;
                    const orderCount = card.statKey ? stats?.[card.statKey] ?? 0 : 0;

                    return (
                        <Link
                            key={card.id}
                            href={card.href}
                            preserveScroll
                            prefetch
                            className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                        >
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
                                <img
                                    src={card.image}
                                    alt={card.imageAlt}
                                    loading="lazy"
                                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${card.imagePosition ?? 'object-center'}`}
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-transparent" />

                                <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-surface/90 px-2.5 py-1 text-2xs font-bold text-ink shadow-xs backdrop-blur-md">
                                    <Icon className="h-3.5 w-3.5 text-primary" />
                                    <span>{card.badge}</span>
                                </div>

                                {orderCount > 0 && (
                                    <span className="absolute right-3 top-3 rounded-full bg-primary px-2.5 py-1 text-2xs font-bold tabular-nums text-primary-foreground shadow-xs">
                                        {orderCount} {orderCount === 1 ? 'order' : 'orders'}
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-bold text-ink transition-colors group-hover:text-primary sm:text-base">
                                        {card.title}
                                    </h3>
                                    <p className="line-clamp-2 text-xs leading-relaxed text-subtle">
                                        {card.description}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between border-t border-line/70 pt-3 text-xs font-semibold text-primary">
                                    <span>{card.ctaLabel}</span>
                                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
