import React from 'react';
import { Link } from '@inertiajs/react';
import { Coins, ExternalLink, UserCheck } from 'lucide-react';
import { ClientUserMenu } from '@/Components/Client/ClientUserMenu';
import { SidebarTrigger } from '@/Components/ui/sidebar';

interface ClientTopbarProps {
    title: string;
    availableCredits: number;
    user: React.ComponentProps<typeof ClientUserMenu>['user'];
}

/** Sticky top bar: page title, verified badge, credits shortcut, website link and account menu. */
export function ClientTopbar({ title, availableCredits, user }: ClientTopbarProps) {
    return (
        <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-2 border-b border-line bg-surface/95 px-4 backdrop-blur-md sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <SidebarTrigger className="shrink-0 text-subtle hover:bg-surface-2 hover:text-ink" />
                <div className="h-4 w-px shrink-0 bg-line" />
                <span className="truncate text-sm font-bold text-ink">{title}</span>
                <span className="hidden shrink-0 items-center gap-1 rounded-full border border-success/25 bg-success-soft px-2.5 py-0.5 text-2xs font-semibold text-success sm:inline-flex">
                    <UserCheck className="h-3 w-3" />
                    Verified Account
                </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                <Link
                    href="/portal/credits"
                    preserveScroll
                    prefetch
                    className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-primary/25 bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary-ink transition-colors hover:bg-primary/15 sm:inline-flex"
                >
                    <Coins className="h-3.5 w-3.5 text-primary" />
                    <span className="tabular-nums">Account Credits: {availableCredits.toLocaleString()}</span>
                </Link>
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View Website"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink sm:px-3"
                >
                    <span className="hidden sm:inline">View Website</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <div className="hidden h-6 w-px bg-line sm:block" />
                <ClientUserMenu user={user} availableCredits={availableCredits} />
            </div>
        </header>
    );
}
