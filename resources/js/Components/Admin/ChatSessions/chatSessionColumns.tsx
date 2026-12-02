import React from "react";
import { Column } from "@/Components/Admin/UI/AdminDataTable";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { AlertTriangle, Eye, Mail, Radio, Trash2, User } from "lucide-react";
import { ChatSessionItem } from "./types";

function renderStatusBadge(status: string) {
    switch (status) {
        case "converted":
            return <Badge variant="accent">LEAD CONVERTED</Badge>;
        case "active":
            return <Badge variant="success">ACTIVE</Badge>;
        case "idle":
            return <Badge variant="secondary">IDLE</Badge>;
        case "abandoned":
            return <Badge variant="destructive">ABANDONED</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

interface ChatSessionColumnsCallbacks {
    onOpenTranscript: (session: ChatSessionItem) => void;
    onDelete: (session: ChatSessionItem) => void;
}

export function buildChatSessionColumns({
    onOpenTranscript,
    onDelete,
}: ChatSessionColumnsCallbacks): Column<ChatSessionItem>[] {
    return [
        {
            header: "Client / Visitor",
            accessorKey: "lead_name",
            cell: (row) => (
                <div className="space-y-0.5">
                    <div className="font-semibold text-ink flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-primary-ink" />
                        <span>{row.lead_name}</span>
                    </div>
                    <div className="text-xs text-subtle flex items-center gap-1.5">
                        <Mail className="w-3 h-3 text-subtle" />
                        <span>{row.lead_email || "Not shared yet"}</span>
                    </div>
                </div>
            ),
        },
        {
            header: "Phone / WhatsApp",
            accessorKey: "lead_phone",
            cell: (row) => (
                <span className="text-xs text-ink-2">
                    {row.lead_phone || <span className="text-muted">—</span>}
                </span>
            ),
        },
        {
            header: "Messages",
            accessorKey: "messages_count",
            cell: (row) => (
                <span className="text-xs text-ink-2">{row.messages_count} msgs</span>
            ),
        },
        {
            header: "Mode & Status",
            accessorKey: "status",
            cell: (row) => (
                <div className="flex flex-col gap-1 items-start">
                    {row.needs_human && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-2xs font-bold bg-danger-soft text-danger border border-danger/25 animate-pulse">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            NEEDS HUMAN
                        </span>
                    )}
                    {row.mode === "operator" ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-2xs font-bold bg-info-soft text-info border border-info/25">
                            <Radio className="w-2.5 h-2.5 animate-pulse" />
                            OPERATOR LIVE
                        </span>
                    ) : (
                        renderStatusBadge(row.status)
                    )}
                </div>
            ),
        },
        {
            header: "Last Active",
            accessorKey: "last_active_at",
            cell: (row) => (
                <div className="text-xs text-subtle">{row.last_active_formatted}</div>
            ),
        },
        {
            header: "Actions",
            id: "actions",
            cell: (row) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => onOpenTranscript(row)}
                        className={`h-8 px-2.5 text-xs font-mono gap-1.5 transition-all cursor-pointer ${
                            row.needs_human
                                ? "bg-danger text-white hover:bg-danger-hover animate-pulse font-bold"
                                : row.mode === "operator"
                                  ? "bg-info text-white hover:bg-info/90 font-bold"
                                  : "bg-surface-2 hover:bg-primary hover:text-primary-foreground text-primary-foreground"
                        }`}
                        title="Open Live Chat Console & Take Over"
                    >
                        {row.needs_human ? (
                            <>
                                <Radio className="w-3.5 h-3.5" />
                                <span>Join Live</span>
                            </>
                        ) : (
                            <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>{row.mode === "operator" ? "Live Chat" : "Transcript"}</span>
                            </>
                        )}
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete transcript for ${row.lead_name}`}
                        onClick={() => onDelete(row)}
                        className="h-8 w-8 p-0 text-subtle hover:text-danger cursor-pointer"
                        title="Delete transcript"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                </div>
            ),
        },
    ];
}
