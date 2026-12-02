import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/Components/ui/input';

interface TryOnLookFiltersProps {
    totalCount: number;
    featuredCount: number;
    homepageOnly: boolean;
    searchQuery: string;
    onHomepageOnlyChange: (homepageOnly: boolean) => void;
    onSearchQueryChange: (query: string) => void;
}

export function TryOnLookFilters({
    totalCount,
    featuredCount,
    homepageOnly,
    searchQuery,
    onHomepageOnlyChange,
    onSearchQueryChange,
}: TryOnLookFiltersProps) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onHomepageOnlyChange(false)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        !homepageOnly
                            ? 'bg-ink text-surface'
                            : 'border border-line bg-surface text-muted hover:text-ink'
                    }`}
                >
                    All ({totalCount})
                </button>
                <button
                    type="button"
                    onClick={() => onHomepageOnlyChange(true)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        homepageOnly
                            ? 'bg-ink text-surface'
                            : 'border border-line bg-surface text-muted hover:text-ink'
                    }`}
                >
                    Homepage ({featuredCount})
                </button>
            </div>

            <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <Input
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    placeholder="Search by model or garment..."
                    className="border-line bg-surface pl-9 text-ink"
                />
            </div>
        </div>
    );
}
