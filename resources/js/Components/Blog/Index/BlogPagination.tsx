import React from 'react';

interface BlogPaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function BlogPagination({
    currentPage,
    totalPages,
    onPageChange,
}: BlogPaginationProps) {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Blog pagination"
            className="pt-10 sm:pt-12 flex flex-wrap items-center justify-center gap-2"
        >
            <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-muted hover:text-ink disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
                &laquo; Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                <button
                    key={pageNum}
                    type="button"
                    onClick={() => onPageChange(pageNum)}
                    aria-current={pageNum === currentPage ? 'page' : undefined}
                    className={`w-9 h-9 rounded-lg text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center ${
                        pageNum === currentPage
                            ? 'bg-primary text-primary-foreground font-bold shadow-[0_6px_18px_color-mix(in_srgb,var(--color-primary)_28%,transparent)]'
                            : 'bg-surface border border-ink/10 text-ink-2 hover:border-primary/40 hover:text-ink font-medium'
                    }`}
                >
                    {pageNum}
                </button>
            ))}

            <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-muted hover:text-ink disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
                Next &raquo;
            </button>
        </nav>
    );
}
