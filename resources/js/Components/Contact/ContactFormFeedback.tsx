import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ContactSuccessBannerProps {
    message?: string | null;
}

export function ContactSuccessBanner({ message }: ContactSuccessBannerProps) {
    if (!message) {
        return null;
    }

    return (
        <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-success/25 bg-success-soft p-3 text-success"
        >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <div className="space-y-0.5">
                <p className="text-xs font-bold">Message received</p>
                <p className="text-2xs leading-relaxed text-success">{message}</p>
            </div>
        </div>
    );
}

interface ContactFieldErrorProps {
    id?: string;
    message?: string;
}

export function ContactFieldError({ id, message }: ContactFieldErrorProps) {
    if (!message) {
        return null;
    }

    return (
        <p
            id={id}
            className="flex items-center gap-1.5 pt-0.5 text-2xs font-medium text-danger animate-in fade-in duration-150"
        >
            <AlertCircle className="h-3 w-3 shrink-0" />
            <span>{message}</span>
        </p>
    );
}
