import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, LucideIcon } from 'lucide-react';

interface DashboardStatCardProps {
    label: string;
    value: number | string;
    caption: string;
    href: string;
    icon: LucideIcon;
    iconClassName: string;
    captionClassName?: string;
}

/** Clickable KPI tile linking to the related portal page. */
export function DashboardStatCard({
    label,
    value,
    caption,
    href,
    icon: Icon,
    iconClassName,
    captionClassName = 'text-subtle',
}: DashboardStatCardProps) {
    return (
        <Link
            href={href}
            preserveScroll
            prefetch
            className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted">{label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconClassName}`}>
                    <Icon className="h-4 w-4" />
                </span>
            </div>
            <div className="text-3xl font-extrabold tracking-tight tabular-nums text-ink">{value}</div>
            <div className="flex items-center justify-between text-xs">
                <span className={`truncate pr-2 font-medium ${captionClassName}`}>{caption}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-faint transition-colors group-hover:text-primary" />
            </div>
        </Link>
    );
}
