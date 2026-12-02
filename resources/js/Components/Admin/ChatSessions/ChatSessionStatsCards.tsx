import React from "react";
import { ChatSessionStats } from "./types";

interface ChatSessionStatsCardsProps {
    stats: ChatSessionStats;
}

export function ChatSessionStatsCards({ stats }: ChatSessionStatsCardsProps) {
    const needsHuman = stats.needs_human ?? 0;

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-surface border border-line rounded-2xl p-4">
                <span className="text-2xs uppercase tracking-wider text-subtle block mb-1">
                    Total Visitor Chats
                </span>
                <div className="text-2xl font-bold text-ink">{stats.total_sessions}</div>
            </div>
            <div className="bg-surface border border-primary/30 rounded-2xl p-4">
                <span className="text-2xs uppercase tracking-wider text-primary-ink block mb-1">
                    Captured Leads
                </span>
                <div className="text-2xl font-bold text-primary-ink">
                    {stats.captured_leads}
                </div>
            </div>
            <div
                className={`rounded-2xl p-4 border transition-all ${
                    needsHuman > 0
                        ? "bg-danger-soft border-danger/40 shadow-lg shadow-danger/10"
                        : "bg-surface border-line"
                }`}
            >
                <span className="text-2xs uppercase tracking-wider text-danger mb-1 flex items-center gap-1.5">
                    {needsHuman > 0 && (
                        <span className="w-2 h-2 rounded-full bg-danger animate-ping" />
                    )}
                    Needs Human Specialist
                </span>
                <div
                    className={`text-2xl font-bold ${
                        needsHuman > 0 ? "text-danger" : "text-subtle"
                    }`}
                >
                    {needsHuman}
                </div>
            </div>
            <div className="bg-surface border border-info/25 rounded-2xl p-4">
                <span className="text-2xs uppercase tracking-wider text-info block mb-1">
                    Live Operator Active
                </span>
                <div className="text-2xl font-bold text-info">
                    {stats.operator_active ?? 0}
                </div>
            </div>
        </div>
    );
}
