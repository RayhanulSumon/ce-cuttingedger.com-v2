import React from "react";

interface RedirectStatusBadgeProps {
    code: number;
}

export function RedirectStatusBadge({ code }: RedirectStatusBadgeProps) {
    switch (code) {
        case 301:
            return (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-success-soft text-success border border-success/25">
                    301 Permanent
                </span>
            );
        case 302:
            return (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-warning-soft text-warning border border-warning/25">
                    302 Temporary
                </span>
            );
        case 410:
            return (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-danger-soft text-danger border border-danger/25">
                    410 Gone
                </span>
            );
        case 403:
            return (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-info-soft text-info border border-info/25">
                    403 Blocked
                </span>
            );
        case 404:
            return (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-surface-2 text-muted border border-line">
                    404 Dropped
                </span>
            );
        default:
            return (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-surface-2 text-ink-2 border border-line">
                    {code}
                </span>
            );
    }
}
