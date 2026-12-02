import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/Components/ui/input';
import type { ModelFilter, ModelFilterCounts } from './types';

interface ModelFilterBarProps {
    totalCount: number;
    counts: ModelFilterCounts;
    statusFilter: ModelFilter;
    searchQuery: string;
    onStatusFilterChange: (filter: ModelFilter) => void;
    onSearchQueryChange: (query: string) => void;
}

export function ModelFilterBar({
    totalCount,
    counts,
    statusFilter,
    searchQuery,
    onStatusFilterChange,
    onSearchQueryChange,
}: ModelFilterBarProps) {
    const filterPills: { id: ModelFilter; label: string }[] = [
        { id: 'all', label: `All (${totalCount})` },
        { id: 'homepage', label: `Homepage (${counts.homepage})` },
        { id: 'available', label: `Available (${counts.available})` },
        { id: 'sold_out', label: `Sold Out (${counts.soldOut})` },
        { id: 'upcoming', label: `Upcoming (${counts.upcoming})` },
    ];

    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
                {filterPills.map((pill) => (
                    <button
                        key={pill.id}
                        type="button"
                        onClick={() => onStatusFilterChange(pill.id)}
                        className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            statusFilter === pill.id
                                ? 'bg-ink text-surface'
                                : 'border border-line bg-surface text-muted hover:text-ink'
                        }`}
                    >
                        {pill.label}
                    </button>
                ))}
            </div>

            <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <Input
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    placeholder="Search by name, look #, or category..."
                    className="bg-surface pl-9 border-line text-ink"
                />
            </div>
        </div>
    );
}
