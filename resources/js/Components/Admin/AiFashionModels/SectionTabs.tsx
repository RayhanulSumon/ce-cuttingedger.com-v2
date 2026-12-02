import React from 'react';
import { Settings2, Users } from 'lucide-react';
import type { ActiveSectionTab } from './types';

interface SectionTabsProps {
    activeTab: ActiveSectionTab;
    modelsCount: number;
    attributesCount: number;
    onTabChange: (tab: ActiveSectionTab) => void;
}

export function SectionTabs({
    activeTab,
    modelsCount,
    attributesCount,
    onTabChange,
}: SectionTabsProps) {
    return (
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
            <button
                type="button"
                onClick={() => onTabChange('models')}
                className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    activeTab === 'models'
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'border border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink'
                }`}
            >
                <Users className="h-3.5 w-3.5" />
                Models ({modelsCount})
            </button>
            <button
                type="button"
                onClick={() => onTabChange('attributes')}
                className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    activeTab === 'attributes'
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'border border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink'
                }`}
            >
                <Settings2 className="h-3.5 w-3.5" />
                Order Options ({attributesCount})
            </button>
        </div>
    );
}
