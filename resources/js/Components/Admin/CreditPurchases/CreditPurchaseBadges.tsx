import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';

export function CreditPurchaseStatusBadge({ status }: { status: string }) {
    switch (status) {
        case 'pending':
            return (
                <Badge className="border border-warning/25 bg-warning-soft text-warning">
                    <Clock className="mr-1 h-3 w-3" /> Pending Approval
                </Badge>
            );
        case 'active':
            return (
                <Badge className="border border-success/25 bg-success-soft text-success">
                    <CheckCircle2 className="mr-1 h-3 w-3" /> Active
                </Badge>
            );
        case 'expired':
            return (
                <Badge className="border border-line bg-surface-2 text-muted">
                    <Clock className="mr-1 h-3 w-3" /> Expired
                </Badge>
            );
        case 'cancelled':
            return (
                <Badge className="border border-danger/25 bg-danger-soft text-danger">
                    <XCircle className="mr-1 h-3 w-3" /> Cancelled
                </Badge>
            );
        case 'refunded':
            return (
                <Badge className="border border-info/25 bg-info-soft text-info">
                    Refunded
                </Badge>
            );
        default:
            return (
                <Badge className="border border-line bg-surface-2 text-muted">
                    {status}
                </Badge>
            );
    }
}

export function CreditPurchasePaymentBadge({ paymentStatus }: { paymentStatus: string }) {
    switch (paymentStatus) {
        case 'paid':
            return (
                <Badge className="border border-success/25 bg-success-soft text-success">
                    Paid
                </Badge>
            );
        case 'invoice_sent':
            return (
                <Badge className="border border-info/25 bg-info-soft text-info">
                    Invoiced
                </Badge>
            );
        case 'failed':
            return (
                <Badge className="border border-danger/25 bg-danger-soft text-danger">
                    Failed
                </Badge>
            );
        case 'refunded':
            return (
                <Badge className="border border-info/25 bg-info-soft text-info">
                    Refunded
                </Badge>
            );
        default:
            return (
                <Badge className="border border-line bg-surface-2 text-muted">
                    Unpaid
                </Badge>
            );
    }
}
