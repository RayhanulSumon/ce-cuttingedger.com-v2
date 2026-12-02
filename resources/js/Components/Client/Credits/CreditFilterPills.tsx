import React from 'react';
import { CreditHistoryEntry } from '@/Components/Client/types';
import { CreditFilterType } from './types';

interface CreditFilterPillsProps {
    creditHistory: CreditHistoryEntry[];
    activeFilter: CreditFilterType;
    onChange: (filter: CreditFilterType) => void;
}

export function CreditFilterPills({
    creditHistory,
    activeFilter,
    onChange,
}: CreditFilterPillsProps) {
    const purchaseCount = creditHistory.filter((e) => e.entry_type === 'purchase').length;
    const usageCount = creditHistory.filter((e) => e.entry_type === 'usage').length;

    const pills: ReadonlyArray<{ id: CreditFilterType; label: string }> = [
        { id: 'all', label: `All Activity (${creditHistory.length})` },
        { id: 'purchase', label: `Plan Purchases (${purchaseCount})` },
        { id: 'usage', label: `Credit Usages (${usageCount})` },
    ];

    return (
        <div className="flex flex-wrap items-center gap-2">
            {pills.map((pill) => (
                <button
                    key={pill.id}
                    type="button"
                    onClick={() => onChange(pill.id)}
                    className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                        activeFilter === pill.id
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-line bg-surface text-muted hover:text-ink'
                    }`}
                >
                    {pill.label}
                </button>
            ))}
        </div>
    );
}
