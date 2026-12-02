import React from "react";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/Components/ui/dialog";
import {
    Bot,
    ExternalLink,
    Loader2,
    MessageSquareText,
    Radio,
    Send,
    UserCheck,
} from "lucide-react";
import { TranscriptData } from "./types";

interface ChatTranscriptDialogProps {
    open: boolean;
    onClose: () => void;
    transcript: TranscriptData | null;
    isLoading: boolean;
    replyText: string;
    onReplyTextChange: (value: string) => void;
    isSendingReply: boolean;
    isTogglingTakeover: boolean;
    onTakeover: () => void;
    onRelease: () => void;
    onSendReply: () => void;
}

export function ChatTranscriptDialog({
    open,
    onClose,
    transcript,
    isLoading,
    replyText,
    onReplyTextChange,
    isSendingReply,
    isTogglingTakeover,
    onTakeover,
    onRelease,
    onSendReply,
}: ChatTranscriptDialogProps) {
    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent className="max-w-3xl bg-surface border border-line text-ink max-h-[90vh] flex flex-col p-0 overflow-hidden shadow-2xl">
                <div className="p-4 border-b border-line bg-surface flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div>
                        <DialogTitle className="flex items-center gap-2 text-sm">
                            <MessageSquareText className="w-4 h-4 text-primary-ink" />
                            <span>Live Client Chat Console</span>
                            {transcript?.session?.needs_human && (
                                <Badge variant="destructive" className="text-2xs animate-pulse">
                                    NEEDS OPERATOR
                                </Badge>
                            )}
                            {transcript?.session?.mode === "operator" && (
                                <Badge
                                    variant="accent"
                                    className="text-2xs bg-info-soft text-info border-info/25"
                                >
                                    OPERATOR ACTIVE ({transcript.session.operator_name || "You"})
                                </Badge>
                            )}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-subtle mt-0.5">
                            {transcript?.session?.lead_email
                                ? `Lead: ${transcript.session.lead_email} (${transcript.session.lead_name || "Visitor"})`
                                : `Anonymous Visitor • IP: ${transcript?.session?.ip_address || "Unknown"}`}
                        </DialogDescription>
                    </div>

                    <div className="flex items-center gap-2">
                        {transcript?.session?.mode === "operator" ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onRelease}
                                disabled={isTogglingTakeover}
                                className="h-8 px-3 text-xs border-line text-ink-2 hover:text-ink hover:bg-surface-2 cursor-pointer"
                                title="Hand chat back to automated assistant"
                            >
                                <Bot className="w-3.5 h-3.5 mr-1 text-primary-ink" />
                                <span>Release to Bot</span>
                            </Button>
                        ) : (
                            <Button
                                variant="default"
                                size="sm"
                                onClick={onTakeover}
                                disabled={isTogglingTakeover}
                                className="h-8 px-3 text-xs bg-primary hover:bg-primary-hover text-primary-foreground font-bold cursor-pointer"
                                title="Take over this conversation and chat live"
                            >
                                <Radio className="w-3.5 h-3.5 mr-1" />
                                <span>Take Over Chat</span>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-white/10 min-h-[340px]">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-20 text-subtle gap-2 text-xs">
                            <Loader2 className="w-4 h-4 animate-spin text-primary-ink" />
                            <span>Loading conversation stream...</span>
                        </div>
                    ) : transcript?.messages && transcript.messages.length > 0 ? (
                        transcript.messages.map((m) => {
                            const isUser = m.sender === "user";
                            const isOperator = m.sender === "operator";

                            return (
                                <div
                                    key={m.id}
                                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                                >
                                    <div className="flex items-center gap-1.5 mb-1 text-2xs text-subtle">
                                        {isUser ? (
                                            <>
                                                <span>{m.created_at_formatted}</span>
                                                <span className="text-ink font-semibold">Client</span>
                                            </>
                                        ) : isOperator ? (
                                            <>
                                                <span className="text-info font-semibold flex items-center gap-1">
                                                    <UserCheck className="w-3 h-3 text-info" />
                                                    Operator ({transcript.session?.operator_name || "You"})
                                                </span>
                                                <span>{m.created_at_formatted}</span>
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-primary-ink font-semibold">
                                                    Assistant Bot
                                                </span>
                                                <span>{m.created_at_formatted}</span>
                                            </>
                                        )}
                                    </div>

                                    <div
                                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                                            isUser
                                                ? "bg-primary text-primary-foreground font-medium rounded-br-xs"
                                                : isOperator
                                                  ? "bg-info-soft text-ink border border-info/40 rounded-bl-xs shadow-md shadow-info/5"
                                                  : "bg-surface-2 text-ink-2 border border-line rounded-bl-xs"
                                        }`}
                                    >
                                        {m.attachments && m.attachments.length > 0 && (
                                            <div className="mb-2 flex flex-wrap gap-1.5">
                                                {m.attachments.map((url, i) => (
                                                    <a
                                                        key={i}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="relative group/att block"
                                                    >
                                                        <img
                                                            src={url}
                                                            alt="Uploaded attachment"
                                                            className="w-16 h-16 object-cover rounded-lg border border-line"
                                                        />
                                                        <span className="absolute inset-0 bg-surface-2 flex items-center justify-center opacity-0 group-hover/att:opacity-100 transition-opacity rounded-lg">
                                                            <ExternalLink className="w-3.5 h-3.5 text-ink" />
                                                        </span>
                                                    </a>
                                                ))}
                                            </div>
                                        )}

                                        <p className="whitespace-pre-wrap">{m.content}</p>

                                        {m.tool_results && m.tool_results.length > 0 && (
                                            <div className="mt-2 pt-2 border-t border-line space-y-1 text-2xs">
                                                {m.tool_results.map((res, rIdx) => (
                                                    <div
                                                        key={rIdx}
                                                        className="bg-surface-2 p-2 rounded-lg border border-line"
                                                    >
                                                        <span className="text-primary-ink block text-2xs uppercase font-bold">
                                                            Tool Executed: {res.type}
                                                        </span>
                                                        {res.service_name && (
                                                            <div>
                                                                Service: {res.service_name} •{" "}
                                                                {res.quantity} imgs • $
                                                                {res.total_price} USD
                                                            </div>
                                                        )}
                                                        {res.datetime_formatted && (
                                                            <div>
                                                                Booked for: {res.datetime_formatted}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-center text-subtle py-12 text-xs">
                            No transcript messages recorded for this session.
                        </p>
                    )}
                </div>

                <div className="p-3 border-t border-line bg-surface shrink-0">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            onSendReply();
                        }}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-2"
                    >
                        <input
                            type="text"
                            value={replyText}
                            onChange={(e) => onReplyTextChange(e.target.value)}
                            placeholder={
                                transcript?.session?.mode === "operator"
                                    ? "Type live message to client... (Press Enter to send)"
                                    : "Type message to take over and reply directly..."
                            }
                            disabled={isSendingReply}
                            className="min-w-0 flex-1 bg-surface-2 border border-line rounded-xl px-4 py-2.5 text-xs text-ink placeholder:text-faint focus:outline-none focus:border-ring transition-colors"
                        />
                        <Button
                            type="submit"
                            disabled={!replyText.trim() || isSendingReply}
                            className="min-h-10 px-4 bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                            {isSendingReply ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-3.5 h-3.5" />
                                    <span>Send</span>
                                </>
                            )}
                        </Button>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
