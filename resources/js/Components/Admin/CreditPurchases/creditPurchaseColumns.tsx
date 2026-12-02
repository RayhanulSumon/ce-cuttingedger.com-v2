import React from 'react';
import {
    CheckCircle2,
    Coins,
    Eye,
    FileText,
    MoreHorizontal,
    RefreshCw,
    Trash2,
    XCircle,
} from 'lucide-react';
import { Column } from '@/Components/Admin/UI/AdminDataTable';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { CreditPurchasePaymentBadge, CreditPurchaseStatusBadge } from './CreditPurchaseBadges';
import { canApprovePurchase, CreditPurchaseItem } from './types';

interface CreditPurchaseColumnHandlers {
    isProcessing: boolean;
    onReview: (purchase: CreditPurchaseItem) => void;
    onApprove: (purchase: CreditPurchaseItem) => void;
    onMarkInvoiceSent: (purchase: CreditPurchaseItem) => void;
    onCancelRequest: (purchase: CreditPurchaseItem) => void;
    onDelete: (purchase: CreditPurchaseItem) => void;
}

/** Column definitions for the admin credit purchases table. */
export function buildCreditPurchaseColumns({
    isProcessing,
    onReview,
    onApprove,
    onMarkInvoiceSent,
    onCancelRequest,
    onDelete,
}: CreditPurchaseColumnHandlers): Column<CreditPurchaseItem>[] {
    return [
        {
            header: 'Reference / Date',
            accessorKey: 'reference_number',
            cell: (row) => (
                <div className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink">
                        {row.billing_type === 'monthly' ? (
                            <RefreshCw className="h-3.5 w-3.5 shrink-0 text-primary" />
                        ) : (
                            <Coins className="h-3.5 w-3.5 shrink-0 text-primary" />
                        )}
                        {row.reference_number}
                    </span>
                    <span className="text-2xs text-subtle">{row.created_at_formatted}</span>
                </div>
            ),
        },
        {
            header: 'Client',
            accessorKey: 'client_name',
            cell: (row) => (
                <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-ink">{row.client_name}</span>
                    <span className="text-2xs text-subtle">{row.client_email}</span>
                </div>
            ),
        },
        {
            header: 'Plan & Billing',
            accessorKey: 'plan_name',
            cell: (row) => (
                <div className="flex flex-col gap-1 text-xs">
                    <span className="max-w-[210px] truncate font-semibold text-ink">{row.plan_name}</span>
                    <div className="flex items-center gap-1.5">
                        <span className="text-2xs text-subtle">
                            {row.billing_type === 'monthly' ? 'Monthly Subscription' : 'One-Time Pack'}
                        </span>
                        <span
                            className={cn(
                                'rounded-md border px-1.5 py-0.5 text-2xs font-bold uppercase',
                                row.payment_provider === 'stripe'
                                    ? 'border-info/25 bg-info-soft text-info'
                                    : 'border-line bg-surface-2 text-muted'
                            )}
                        >
                            {row.payment_provider === 'stripe' ? 'Stripe' : 'Manual'}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            header: 'Credits & Validity',
            accessorKey: 'total_credits',
            cell: (row) => (
                <div className="flex flex-col gap-0.5 text-xs">
                    <span className="font-bold tabular-nums text-ink">
                        {row.total_credits.toLocaleString()} Credits
                    </span>
                    {row.bonus_credits > 0 && (
                        <span className="text-2xs tabular-nums text-subtle">
                            {row.base_credits.toLocaleString()} + {row.bonus_credits.toLocaleString()} bonus
                        </span>
                    )}
                    <span className="text-2xs text-subtle">
                        {row.credits_activated && row.expires_at_formatted
                            ? row.is_expired
                                ? `Expired ${row.expires_at_formatted}`
                                : `Expires ${row.expires_at_formatted}`
                            : `Valid ${row.validity_days} days`}
                    </span>
                </div>
            ),
        },
        {
            header: 'Amount / Payment',
            accessorKey: 'amount_usd',
            cell: (row) => (
                <div className="flex flex-col gap-1 text-xs">
                    <span className="font-bold tabular-nums text-ink">${row.amount_usd.toFixed(2)}</span>
                    <div>
                        <CreditPurchasePaymentBadge paymentStatus={row.payment_status} />
                    </div>
                </div>
            ),
        },
        {
            header: 'Status',
            accessorKey: 'status',
            cell: (row) => <CreditPurchaseStatusBadge status={row.status} />,
        },
        {
            header: 'Actions',
            cell: (row) => {
                const canApprove = canApprovePurchase(row);

                return (
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onReview(row)}
                            className="h-8 border-line bg-surface px-2.5 text-xs text-ink hover:bg-surface-2"
                        >
                            <Eye className="mr-1 h-3.5 w-3.5 text-subtle" /> Review
                        </Button>

                        {canApprove ? (
                            <Button
                                size="sm"
                                onClick={() => onApprove(row)}
                                disabled={isProcessing}
                                className="h-8 bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                            >
                                <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Approve Credits
                            </Button>
                        ) : row.credits_activated ? (
                            <span className="inline-flex h-8 items-center gap-1 rounded-lg border border-success/25 bg-success-soft px-2.5 text-xs font-semibold text-success">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Credited
                            </span>
                        ) : null}

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    aria-label="More actions"
                                    className="h-8 w-8 p-0 text-subtle hover:text-ink"
                                >
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="text-xs">
                                {canApprove && (
                                    <>
                                        <DropdownMenuItem
                                            onClick={() => onApprove(row)}
                                            className="cursor-pointer font-semibold text-success"
                                        >
                                            <CheckCircle2 className="mr-2 h-3.5 w-3.5" /> Approve &amp; Activate Credits
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => onMarkInvoiceSent(row)}
                                            className="cursor-pointer"
                                        >
                                            <FileText className="mr-2 h-3.5 w-3.5 text-info" /> Mark Invoice Sent
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => onCancelRequest(row)}
                                            className="cursor-pointer text-danger"
                                        >
                                            <XCircle className="mr-2 h-3.5 w-3.5" /> Cancel Request
                                        </DropdownMenuItem>
                                    </>
                                )}
                                <DropdownMenuItem
                                    onClick={() => onDelete(row)}
                                    className="cursor-pointer text-danger focus:text-danger"
                                >
                                    <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete Record
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        },
    ];
}
