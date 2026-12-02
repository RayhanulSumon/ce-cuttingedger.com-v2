import React from 'react';
import { CalendarClock, CheckCircle2, Clock, CreditCard, ShieldCheck, XCircle } from 'lucide-react';
import { CreditPurchaseItem } from './types';

export function PurchaseClientSummary({ purchase }: { purchase: CreditPurchaseItem }) {
    return (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface-2 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
                <span className="block text-2xs font-semibold uppercase text-faint">Client Name</span>
                <span className="font-semibold text-ink">{purchase.client_name}</span>
            </div>
            <div>
                <span className="block text-2xs font-semibold uppercase text-faint">Client Email</span>
                <span className="break-all font-semibold text-primary-ink">{purchase.client_email}</span>
            </div>
            <div>
                <span className="block text-2xs font-semibold uppercase text-faint">Current Wallet Balance</span>
                <span className="font-bold tabular-nums text-ink">
                    {purchase.client_credits_balance.toLocaleString()} Credits
                </span>
            </div>
            <div>
                <span className="block text-2xs font-semibold uppercase text-faint">Plan Name</span>
                <span className="font-semibold text-ink">{purchase.plan_name}</span>
            </div>
            <div>
                <span className="block text-2xs font-semibold uppercase text-faint">Billing Mode</span>
                <span className="font-bold text-primary-ink">
                    {purchase.billing_type === 'monthly' ? 'Monthly Subscription' : 'One-Time Pack'}
                </span>
            </div>
            <div>
                <span className="block text-2xs font-semibold uppercase text-faint">Company / Phone</span>
                <span className="text-ink-2">
                    {purchase.client_company || purchase.client_phone || 'Not provided'}
                </span>
            </div>
        </div>
    );
}

export function PurchaseActivationBanner({ purchase }: { purchase: CreditPurchaseItem }) {
    if (purchase.credits_activated) {
        return (
            <div className="flex items-start gap-2.5 rounded-xl border border-success/25 bg-success-soft p-3 text-success">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <div>
                    <div className="font-bold">
                        Credits Activated — {purchase.total_credits.toLocaleString()} studio credits credited
                    </div>
                    <div className="mt-0.5 text-2xs text-success">
                        Activated {purchase.activated_at_formatted || '—'}
                        {purchase.approver_name && ` by ${purchase.approver_name}`}
                        {purchase.expires_at_formatted && ` · Valid until ${purchase.expires_at_formatted}`}
                    </div>
                </div>
            </div>
        );
    }

    if (purchase.status === 'cancelled' || purchase.status === 'refunded') {
        return (
            <div className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft p-3 text-danger">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                <div>
                    <div className="font-bold capitalize">Purchase {purchase.status}</div>
                    <div className="mt-0.5 text-2xs text-danger">
                        No credits were added to the client wallet for this record.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-start gap-2.5 rounded-xl border border-warning/25 bg-warning-soft p-3 text-warning">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <div>
                <div className="font-bold">Pending Approval &amp; Activation</div>
                <div className="mt-0.5 text-2xs text-warning">
                    Approving will atomically add <strong>{purchase.total_credits.toLocaleString()}</strong> studio
                    credits to <strong>{purchase.client_name}</strong>&apos;s wallet and start the{' '}
                    <strong>{purchase.validity_days}-day</strong> validity window.
                </div>
            </div>
        </div>
    );
}

export function PurchaseSnapshotCard({ purchase }: { purchase: CreditPurchaseItem }) {
    return (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
            <span className="block text-2xs font-bold uppercase tracking-wider text-subtle">
                Immutable Checkout Snapshot
            </span>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-lg border border-line bg-surface-2 p-2.5">
                    <span className="block text-2xs font-semibold uppercase text-subtle">Base Credits</span>
                    <span className="text-sm font-bold tabular-nums text-ink">
                        {purchase.base_credits.toLocaleString()}
                    </span>
                </div>
                <div className="rounded-lg border border-line bg-surface-2 p-2.5">
                    <span className="block text-2xs font-semibold uppercase text-subtle">Bonus Credits</span>
                    <span className="text-sm font-bold tabular-nums text-success">
                        +{purchase.bonus_credits.toLocaleString()}
                    </span>
                </div>
                <div className="rounded-lg border border-line bg-surface-2 p-2.5">
                    <span className="block text-2xs font-semibold uppercase text-subtle">Total Credits</span>
                    <span className="text-sm font-bold tabular-nums text-primary-ink">
                        {purchase.total_credits.toLocaleString()}
                    </span>
                </div>
                <div className="rounded-lg border border-line bg-surface-2 p-2.5">
                    <span className="block text-2xs font-semibold uppercase text-subtle">Total Price</span>
                    <span className="block text-sm font-bold tabular-nums text-ink">
                        ${purchase.amount_usd.toFixed(2)} {purchase.currency}
                    </span>
                    <span className="text-2xs text-subtle">
                        ${purchase.effective_rate_per_credit.toFixed(2)}/credit
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-2 px-3 py-2 text-2xs text-muted">
                <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5 text-faint" />
                    {purchase.validity_days} days validity
                </span>
                <span>•</span>
                <span>
                    {purchase.credits_activated && purchase.expires_at_formatted
                        ? `Expires ${purchase.expires_at_formatted}`
                        : 'Starts on activation'}
                </span>
            </div>

            {Array.isArray(purchase.features_snapshot) && purchase.features_snapshot.length > 0 && (
                <div className="space-y-1.5">
                    <span className="block text-2xs font-bold uppercase tracking-wider text-subtle">
                        Snapshot Terms at Checkout
                    </span>
                    <ul className="space-y-1 text-ink-2">
                        {purchase.features_snapshot.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-2xs">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export function PurchaseProviderMetadata({ purchase }: { purchase: CreditPurchaseItem }) {
    const hasStripeIds = Boolean(
        purchase.stripe_customer_id ||
            purchase.stripe_subscription_id ||
            purchase.stripe_invoice_id ||
            purchase.stripe_payment_intent_id ||
            purchase.stripe_checkout_session_id
    );

    return (
        <div className="space-y-2 rounded-xl border border-line bg-surface-2 p-3.5">
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-subtle">
                    <CreditCard className="h-3.5 w-3.5 text-faint" />
                    Billing Provider Metadata
                </span>
                <span className="rounded border border-line bg-surface px-2 py-0.5 text-2xs font-bold uppercase text-ink">
                    {purchase.payment_provider}
                </span>
            </div>

            {hasStripeIds ? (
                <div className="grid grid-cols-1 gap-2 text-2xs text-ink-2 sm:grid-cols-2">
                    {purchase.stripe_customer_id && <div>Customer: {purchase.stripe_customer_id}</div>}
                    {purchase.stripe_subscription_id && <div>Subscription: {purchase.stripe_subscription_id}</div>}
                    {purchase.stripe_invoice_id && <div>Invoice: {purchase.stripe_invoice_id}</div>}
                    {purchase.stripe_payment_intent_id && (
                        <div>PaymentIntent: {purchase.stripe_payment_intent_id}</div>
                    )}
                </div>
            ) : (
                <p className="text-2xs text-subtle">
                    Manual invoice / bank approval flow (Stripe customer, checkout session, payment intent, invoice, and
                    subscription IDs automatically populate when Stripe webhooks go live).
                </p>
            )}
        </div>
    );
}
