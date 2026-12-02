import React from "react";
import { PaginationLink } from "./types";

interface RedirectPaginationProps {
    links: PaginationLink[];
    onNavigate: (url: string | null) => void;
}

export function RedirectPagination({ links, onNavigate }: RedirectPaginationProps) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-center gap-1 pt-2">
            {links.map((link, idx) => (
                <button
                    key={idx}
                    type="button"
                    onClick={() => onNavigate(link.url)}
                    disabled={!link.url}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                    className={`min-h-10 sm:min-h-8 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                        link.active
                            ? "bg-primary text-primary-foreground font-bold"
                            : link.url
                            ? "bg-surface border border-line text-muted hover:text-ink hover:bg-surface-2 cursor-pointer"
                            : "bg-surface-2 border border-line text-faint cursor-not-allowed"
                    }`}
                />
            ))}
        </div>
    );
}
