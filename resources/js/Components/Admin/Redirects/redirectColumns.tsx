import React from "react";
import { Power, Trash2 } from "lucide-react";
import { Column } from "@/Components/Admin/UI/AdminDataTable";
import { Button } from "@/Components/ui/button";
import { RedirectStatusBadge } from "./RedirectStatusBadge";
import { RedirectRule } from "./types";

interface RedirectColumnHandlers {
    onToggle: (id: number) => void;
    onEdit: (rule: RedirectRule) => void;
    onDelete: (id: number, source: string) => void;
}

/** Column definitions for the admin redirect rules table. */
export function buildRedirectColumns({
    onToggle,
    onEdit,
    onDelete,
}: RedirectColumnHandlers): Column<RedirectRule>[] {
    return [
        {
            header: "Source Path",
            accessorKey: "source_path",
            className: "max-w-xs truncate text-xs",
            cell: (rule) => (
                <span className="font-semibold text-ink">
                    <span className="text-faint select-none">/</span>
                    {rule.source_path.replace(/^\//, "")}
                    {rule.is_regex && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-2xs bg-info-soft text-info border border-info/25">
                            REGEX
                        </span>
                    )}
                </span>
            ),
        },
        {
            header: "Target Destination",
            accessorKey: "target_url",
            className: "max-w-xs truncate text-xs text-muted",
            cell: (rule) => rule.target_url,
        },
        {
            header: "Code",
            accessorKey: "status_code",
            className: "whitespace-nowrap text-xs",
            cell: (rule) => <RedirectStatusBadge code={rule.status_code} />,
        },
        {
            header: "Hits",
            accessorKey: "hit_count",
            className: "text-center text-xs font-semibold text-ink tabular-nums",
            cell: (rule) => rule.hit_count.toLocaleString(),
        },
        {
            header: "Notes",
            accessorKey: "notes",
            className: "max-w-[200px] truncate text-xs text-subtle",
            cell: (rule) => rule.notes || "—",
        },
        {
            header: "Status",
            accessorKey: "is_active",
            className: "text-center whitespace-nowrap text-xs",
            cell: (rule) => (
                <button
                    type="button"
                    onClick={() => onToggle(rule.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs transition-all cursor-pointer ${
                        rule.is_active
                            ? "bg-success-soft text-success border border-success/25"
                            : "bg-surface-2 text-subtle border border-line"
                    }`}
                >
                    <Power className="w-3 h-3" />
                    {rule.is_active ? "Active" : "Disabled"}
                </button>
            ),
        },
        {
            header: "Actions",
            className: "text-right whitespace-nowrap text-xs",
            cell: (rule) => (
                <div className="flex items-center justify-end gap-1.5">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(rule)}
                        className="h-8 px-2.5 text-xs text-muted hover:text-ink"
                    >
                        Edit
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete redirect ${rule.source_path}`}
                        onClick={() => onDelete(rule.id, rule.source_path)}
                        className="h-8 px-2 text-xs text-danger hover:text-danger hover:bg-danger-soft"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                </div>
            ),
        },
    ];
}

/** Mobile card renderer for a single redirect rule. */
export function renderRedirectMobileCard(
    rule: RedirectRule,
    { onToggle, onEdit, onDelete }: RedirectColumnHandlers
) {
    return (
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 font-mono font-bold text-sm text-ink break-all">
                    <span className="text-faint select-none">/</span>
                    {rule.source_path.replace(/^\//, "")}
                    {rule.is_regex && (
                        <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded text-2xs bg-info-soft text-info border border-info/25">
                            REGEX
                        </span>
                    )}
                </div>
                <div className="shrink-0">
                    <RedirectStatusBadge code={rule.status_code} />
                </div>
            </div>

            <div className="mt-3 divide-y divide-line border-t border-line text-xs">
                <div className="flex items-start justify-between gap-3 py-2">
                    <span className="text-2xs font-semibold uppercase tracking-wide text-faint shrink-0">
                        Target
                    </span>
                    <span className="font-mono text-right text-ink-2 break-all">
                        {rule.target_url}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                    <span className="text-2xs font-semibold uppercase tracking-wide text-faint">
                        Hits &amp; State
                    </span>
                    <span className="font-semibold text-ink">
                        {rule.hit_count.toLocaleString()} hits ·{" "}
                        {rule.is_active ? "Active" : "Disabled"}
                    </span>
                </div>
                {rule.notes && (
                    <div className="flex items-start justify-between gap-3 py-2">
                        <span className="text-2xs font-semibold uppercase tracking-wide text-faint shrink-0">
                            Notes
                        </span>
                        <span className="text-right text-muted break-words">
                            {rule.notes}
                        </span>
                    </div>
                )}
            </div>

            <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-end gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onToggle(rule.id)}
                    className={`min-h-11 px-3 text-xs font-mono gap-1.5 ${
                        rule.is_active
                            ? "border-success/25 bg-success-soft text-success hover:bg-success-soft"
                            : "border-line text-muted"
                    }`}
                >
                    <Power className="w-3.5 h-3.5" />
                    <span>{rule.is_active ? "Active" : "Disabled"}</span>
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onEdit(rule)}
                    className="min-h-11 px-3.5 text-xs font-semibold"
                >
                    Edit
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onDelete(rule.id, rule.source_path)}
                    className="min-h-11 px-3 text-xs border-danger/25 text-danger hover:bg-danger-soft"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                </Button>
            </div>
        </div>
    );
}
