import React from 'react';
import { CornerDownRight } from 'lucide-react';
import { BlogCategory } from '@/types/models';

interface CategoryFilterBarProps {
    categories: BlogCategory[];
    activeCategory: string;
    activeSubcategory: string;
    onFilter: (catSlug: string, subSlug?: string) => void;
}

export function CategoryFilterBar({
    categories,
    activeCategory,
    activeSubcategory,
    onFilter,
}: CategoryFilterBarProps) {
    const currentCategory = categories.find((c) => c.slug === activeCategory);
    const subcategories = currentCategory?.subcategories || [];

    return (
        <section id="latest-blogs" className="bg-surface border-b border-ink/10 py-5 sm:py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-ink tracking-tight">
                        Latest Blogs
                    </h2>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                        <button
                            type="button"
                            onClick={() => onFilter('all')}
                            className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                                activeCategory === 'all'
                                    ? 'bg-primary text-primary-foreground font-bold shadow-[0_6px_20px_color-mix(in_srgb,var(--color-primary)_28%,transparent)] border border-primary'
                                    : 'bg-page text-muted border border-ink/10 hover:border-primary/40 hover:text-ink'
                            }`}
                        >
                            ALL
                        </button>

                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => onFilter(cat.slug)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                                    activeCategory === cat.slug
                                        ? 'bg-primary text-primary-foreground font-bold shadow-[0_6px_20px_color-mix(in_srgb,var(--color-primary)_28%,transparent)] border border-primary'
                                        : 'bg-page text-muted border border-ink/10 hover:border-primary/40 hover:text-ink'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {subcategories.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-ink/10 flex items-center gap-2 overflow-x-auto scrollbar-none">
                        <span className="text-2xs text-subtle uppercase flex items-center gap-1 shrink-0">
                            <CornerDownRight className="w-3 h-3 text-primary-ink" />
                            Subtopics:
                        </span>
                        <button
                            type="button"
                            onClick={() => onFilter(activeCategory, 'all')}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                                activeSubcategory === 'all'
                                    ? 'bg-ink text-surface font-semibold'
                                    : 'bg-page text-muted hover:text-ink border border-ink/10'
                            }`}
                        >
                            All {currentCategory?.name}
                        </button>
                        {subcategories.map((sub) => (
                            <button
                                key={sub.id}
                                type="button"
                                onClick={() => onFilter(activeCategory, sub.slug)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                                    activeSubcategory === sub.slug
                                        ? 'bg-primary/15 text-primary-ink border border-primary/40 font-semibold'
                                        : 'bg-page text-muted hover:text-ink border border-ink/10'
                                }`}
                            >
                                {sub.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
