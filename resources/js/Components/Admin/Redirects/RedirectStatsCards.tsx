import React from "react";
import { AlertOctagon, ArrowLeftRight, CheckCircle2 } from "lucide-react";
import { RedirectStats } from "./types";

interface RedirectStatsCardsProps {
    stats: RedirectStats;
}

export function RedirectStatsCards({ stats }: RedirectStatsCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-subtle">
                        Total Active Rules
                    </span>
                    <ArrowLeftRight className="w-4 h-4 text-primary" />
                </div>
                <div className="text-3xl font-bold text-ink mt-2 tabular-nums">
                    {stats.total_redirects.toLocaleString()}
                </div>
                <p className="text-xs text-subtle mt-1">
                    301 / 302 canonical paths preserving pagerank
                </p>
            </div>

            <div className="p-5 rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-subtle">
                        Total Redirect Hits
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-success" />
                </div>
                <div className="text-3xl font-bold text-success mt-2 tabular-nums">
                    {stats.total_hits.toLocaleString()}
                </div>
                <p className="text-xs text-subtle mt-1">
                    Traffic preserved without hitting 404 drops
                </p>
            </div>

            <div className="p-5 rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-wider text-subtle">
                        Logged 404 Paths
                    </span>
                    <AlertOctagon className="w-4 h-4 text-warning" />
                </div>
                <div className="text-3xl font-bold text-warning mt-2 tabular-nums">
                    {stats.total_404s.toLocaleString()}
                </div>
                <p className="text-xs text-subtle mt-1">
                    Broken backlink requests waiting for 301 fixes
                </p>
            </div>
        </div>
    );
}
