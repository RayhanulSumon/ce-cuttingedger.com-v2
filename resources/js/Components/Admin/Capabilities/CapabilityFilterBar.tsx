import React from "react";
import { Input } from "@/Components/ui/input";
import { Search } from "lucide-react";
import { Capability } from "@/types/models";

interface CapabilityFilterBarProps {
    capabilities: Capability[];
    categoryFilter: number | "all";
    onSelectCategory: (value: number | "all") => void;
    searchQuery: string;
    onSearchChange: (value: string) => void;
}

export function CapabilityFilterBar({
    capabilities,
    categoryFilter,
    onSelectCategory,
    searchQuery,
    onSearchChange,
}: CapabilityFilterBarProps) {
    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onSelectCategory("all")}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        categoryFilter === "all"
                            ? "bg-ink text-surface"
                            : "border border-line bg-surface text-muted hover:text-ink"
                    }`}
                >
                    All ({capabilities.length})
                </button>
                {capabilities.map((cat) => (
                    <button
                        key={cat.id}
                        type="button"
                        onClick={() => onSelectCategory(cat.id)}
                        className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            categoryFilter === cat.id
                                ? "bg-ink text-surface"
                                : "border border-line bg-surface text-muted hover:text-ink"
                        }`}
                    >
                        {cat.tag || cat.title} ({(cat.children ?? []).length})
                    </button>
                ))}
            </div>

            <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <Input
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search categories or services..."
                    className="bg-surface pl-9 border-line text-ink"
                />
            </div>
        </div>
    );
}
