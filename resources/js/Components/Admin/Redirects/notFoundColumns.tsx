import React from "react";
import { ArrowLeftRight } from "lucide-react";
import { Column } from "@/Components/Admin/UI/AdminDataTable";
import { Button } from "@/Components/ui/button";
import { NotFoundLog } from "./types";

interface NotFoundColumnHandlers {
    onResolve: (log: NotFoundLog) => void;
}

/** Column definitions for the admin 404 monitoring log table. */
export function buildNotFoundColumns({
    onResolve,
}: NotFoundColumnHandlers): Column<NotFoundLog>[] {
    return [
        {
            header: "404 Dropped URL",
            accessorKey: "path",
            className: "max-w-sm truncate text-xs font-semibold text-warning",
            cell: (log) => log.path,
        },
        {
            header: "Miss Count",
            accessorKey: "hit_count",
            className: "text-center text-xs font-bold",
            cell: (log) => (
                <span className="px-2 py-0.5 rounded-full bg-warning-soft text-warning border border-warning/25">
                    {log.hit_count} hits
                </span>
            ),
        },
        {
            header: "Referer / Backlink Source",
            accessorKey: "referer",
            className: "max-w-xs truncate text-2xs text-subtle",
            cell: (log) => log.referer || "Direct / Bookmark / Bot Crawler",
        },
        {
            header: "Last Attempt",
            accessorKey: "last_seen_at",
            className: "text-2xs text-subtle",
            cell: (log) => log.last_seen_at,
        },
        {
            header: "Instant Resolution",
            mobileRole: "actions",
            className: "text-right text-xs",
            cell: (log) => (
                <Button
                    size="sm"
                    onClick={() => onResolve(log)}
                    className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary-hover font-semibold"
                >
                    <ArrowLeftRight className="w-3 h-3 mr-1" />
                    Resolve with 301
                </Button>
            ),
        },
    ];
}

/** Mobile card renderer for a single 404 monitoring log entry. */
export function renderNotFoundMobileCard(
    log: NotFoundLog,
    onResolve: (log: NotFoundLog) => void
) {
    return (
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 font-mono font-bold text-sm text-warning break-all">
                    {log.path}
                </div>
                <span className="shrink-0 px-2.5 py-0.5 rounded-full text-2xs font-bold bg-warning-soft text-warning border border-warning/25">
                    {log.hit_count} hits
                </span>
            </div>

            <div className="mt-3 divide-y divide-line border-t border-line text-xs">
                <div className="flex items-start justify-between gap-3 py-2">
                    <span className="text-2xs font-semibold uppercase tracking-wide text-faint shrink-0">
                        Referer
                    </span>
                    <span className="font-mono text-right text-muted break-all">
                        {log.referer || "Direct / Bookmark / Bot"}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                    <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                        Last Seen
                    </span>
                    <span className="text-muted">{log.last_seen_at}</span>
                </div>
            </div>

            <div className="mt-3 pt-3 border-t border-line flex justify-end">
                <Button
                    size="sm"
                    onClick={() => onResolve(log)}
                    className="min-h-11 w-full sm:w-auto text-xs bg-primary text-primary-foreground hover:bg-primary-hover font-semibold"
                >
                    <ArrowLeftRight className="w-3.5 h-3.5 mr-1.5" />
                    Resolve with 301
                </Button>
            </div>
        </div>
    );
}
