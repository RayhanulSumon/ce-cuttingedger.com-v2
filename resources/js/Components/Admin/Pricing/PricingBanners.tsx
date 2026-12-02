import React from "react";
import { Link } from "@inertiajs/react";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";

interface PricingBannersProps {
    pendingCreditOrdersCount: number;
    totalCreditOrdersCount: number;
}

export function PricingBanners({
    pendingCreditOrdersCount,
    totalCreditOrdersCount,
}: PricingBannersProps) {
    return (
        <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 rounded-2xl border border-success/25 bg-success-soft px-5 py-3.5 text-xs text-success">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <div>
                    <span className="font-bold">Immutable Purchase Snapshots Active:</span>{" "}
                    Updating or deleting a plan here updates the public{" "}
                    <code className="font-mono font-semibold">/pricing</code> page immediately. All
                    previous client purchases retain their exact price, base/bonus credits, and
                    features snapshot at the time of checkout.
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-3.5 text-xs shadow-xs">
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-warning-soft border border-warning/25 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-warning" />
                    </div>
                    <div>
                        <div className="font-bold text-ink flex items-center gap-2">
                            <span>Client Credit Plan Requests</span>
                            {pendingCreditOrdersCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-warning-soft text-warning text-2xs font-bold tabular-nums">
                                    {pendingCreditOrdersCount} pending
                                </span>
                            )}
                        </div>
                        <p className="text-subtle mt-0.5">
                            {totalCreditOrdersCount} total credit plan{" "}
                            {totalCreditOrdersCount === 1 ? "request" : "requests"} submitted by
                            clients
                        </p>
                    </div>
                </div>

                <Link
                    href="/admin/credit-purchases"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold transition-colors shrink-0"
                >
                    <span>Review &amp; Approve Requests</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </div>
    );
}
