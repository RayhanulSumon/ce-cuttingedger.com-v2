import React from 'react';
import { Link } from '@inertiajs/react';
import { Coins, CreditCard } from 'lucide-react';

export function CreditHistoryEmptyState() {
    return (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="space-y-3 p-10 sm:p-12 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Coins className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-sm font-bold text-ink">No credit transactions yet</p>
                    <p className="mx-auto mt-1 max-w-md text-xs text-subtle">
                        Purchase a preset or custom credit bundle on our pricing page to start
                        redeeming studio credits on orders.
                    </p>
                </div>
                <Link
                    href="/pricing"
                    className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>Browse Credit Plans</span>
                </Link>
            </div>
        </div>
    );
}
