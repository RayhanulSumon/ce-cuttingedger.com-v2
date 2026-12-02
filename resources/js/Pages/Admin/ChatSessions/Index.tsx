import React, { useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { AdminLayout } from "@/Layouts/Admin/AdminLayout";
import { AdminPageHeader } from "@/Components/Admin/UI/AdminPageHeader";
import { AdminDataTable } from "@/Components/Admin/UI/AdminDataTable";
import { Button } from "@/Components/ui/button";
import { CheckCircle2, Sparkles, Trash2 } from "lucide-react";
import {
    BulkDeleteType,
    ChatSessionItem,
    ChatSessionsIndexProps,
} from "@/Components/Admin/ChatSessions/types";
import { useChatTranscript } from "@/Components/Admin/ChatSessions/useChatTranscript";
import { buildChatSessionColumns } from "@/Components/Admin/ChatSessions/chatSessionColumns";
import { ChatSessionStatsCards } from "@/Components/Admin/ChatSessions/ChatSessionStatsCards";
import { ChatTranscriptDialog } from "@/Components/Admin/ChatSessions/ChatTranscriptDialog";
import {
    BulkDeleteSessionsDialog,
    DeleteSessionDialog,
} from "@/Components/Admin/ChatSessions/ChatDeleteDialogs";

export default function ChatSessionsIndex({ sessions, stats }: ChatSessionsIndexProps) {
    const [sessionToDelete, setSessionToDelete] = useState<ChatSessionItem | null>(null);
    const [bulkDeleteType, setBulkDeleteType] = useState<BulkDeleteType | null>(null);
    const chat = useChatTranscript();

    const columns = useMemo(
        () =>
            buildChatSessionColumns({
                onOpenTranscript: chat.openTranscript,
                onDelete: setSessionToDelete,
            }),
        []
    );

    const handleDelete = () => {
        if (!sessionToDelete) return;
        router.delete(route("admin.chat-sessions.destroy", sessionToDelete.id), {
            preserveScroll: true,
            onSuccess: () => setSessionToDelete(null),
        });
    };

    const handleBulkDelete = () => {
        if (!bulkDeleteType) return;
        router.delete(route("admin.chat-sessions.destroy-all"), {
            data: { type: bulkDeleteType },
            preserveScroll: true,
            onSuccess: () => setBulkDeleteType(null),
        });
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <AdminPageHeader
                    title="Live Chat Sessions & Transcripts"
                    description="Monitor real-time visitor inquiries, captured leads, image quote calculations, and live human operator takeover."
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                router.post(
                                    route("admin.chat-sessions.mark-all-read"),
                                    {},
                                    { preserveScroll: true }
                                )
                            }
                            className="border-success/25 bg-success-soft hover:bg-success-soft text-success text-xs gap-1.5 h-9"
                            title="Mark all new chat leads as acknowledged / read"
                        >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Leads Read</span>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setBulkDeleteType("empty")}
                            className="border-warning/25 bg-warning-soft hover:bg-warning-soft text-warning text-xs gap-1.5 h-9"
                            title="Delete all empty sessions with 0 messages"
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Clear 0-Msg Sessions</span>
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setBulkDeleteType("all")}
                            className="bg-danger-soft border border-danger/25 hover:bg-danger-hover text-danger hover:text-white text-xs gap-1.5 h-9"
                            title="Delete all visitor chat sessions and transcripts"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete All</span>
                        </Button>
                    </div>
                </AdminPageHeader>

                <ChatSessionStatsCards stats={stats} />

                <AdminDataTable
                    data={sessions.data}
                    columns={columns}
                    searchPlaceholder="Search visitor name, email, or company..."
                    searchKey="lead_name"
                />

                <ChatTranscriptDialog
                    open={!!chat.activeSessionId}
                    onClose={chat.closeTranscript}
                    transcript={chat.transcript}
                    isLoading={chat.isLoadingTranscript}
                    replyText={chat.replyText}
                    onReplyTextChange={chat.setReplyText}
                    isSendingReply={chat.isSendingReply}
                    isTogglingTakeover={chat.isTogglingTakeover}
                    onTakeover={chat.handleTakeover}
                    onRelease={chat.handleRelease}
                    onSendReply={chat.handleSendReply}
                />

                <DeleteSessionDialog
                    session={sessionToDelete}
                    onClose={() => setSessionToDelete(null)}
                    onConfirm={handleDelete}
                />

                <BulkDeleteSessionsDialog
                    type={bulkDeleteType}
                    onClose={() => setBulkDeleteType(null)}
                    onConfirm={handleBulkDelete}
                />
            </div>
        </AdminLayout>
    );
}
