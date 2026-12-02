import React from 'react';
import { CheckCircle2, Clock, Eye, Layers, XCircle } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { OrderItem, OrderStatus, PaymentStatus } from './types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
    switch (status) {
        case 'pending':
            return (
                <Badge className="border border-warning/25 bg-warning-soft text-warning">
                    <Clock className="mr-1 h-3 w-3" /> Pending Review
                </Badge>
            );
        case 'in_production':
            return (
                <Badge className="border border-info/25 bg-info-soft text-info">
                    <Layers className="mr-1 h-3 w-3" /> In Production
                </Badge>
            );
        case 'review':
            return (
                <Badge className="border border-info/25 bg-info-soft text-info">
                    <Eye className="mr-1 h-3 w-3" /> Quality Review
                </Badge>
            );
        case 'completed':
            return (
                <Badge className="border border-success/25 bg-success-soft text-success">
                    <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
                </Badge>
            );
        case 'cancelled':
            return (
                <Badge className="border border-danger/25 bg-danger-soft text-danger">
                    <XCircle className="mr-1 h-3 w-3" /> Cancelled
                </Badge>
            );
    }
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
    switch (status) {
        case 'paid':
            return <Badge className="border border-success/25 bg-success-soft text-success">Paid</Badge>;
        case 'invoice_sent':
            return <Badge className="border border-info/25 bg-info-soft text-info">Invoiced</Badge>;
        case 'free_trial':
            return <Badge className="border border-info/25 bg-info-soft text-info">Free Trial</Badge>;
        default:
            return <Badge className="border border-line bg-surface-2 text-muted">Unpaid</Badge>;
    }
}

const TYPE_BADGE_BASE = 'w-fit border text-2xs';

export function OrderTypeBadge({ order }: { order: OrderItem }) {
    if (order.payment_status === 'free_trial' || order.source === 'web_trial' || order.source === 'chat_trial') {
        return <Badge className={`${TYPE_BADGE_BASE} border-info/25 bg-info-soft text-info`}>Free Trial</Badge>;
    }
    if (order.order_type?.startsWith('ai_fashion_model')) {
        return (
            <Badge className={`${TYPE_BADGE_BASE} border-primary/25 bg-primary/10 text-primary-ink`}>
                AI fashion model
            </Badge>
        );
    }
    if (order.order_type === 'virtual_try_on_order') {
        return <Badge className={`${TYPE_BADGE_BASE} border-info/25 bg-info-soft text-info`}>Virtual Try-On</Badge>;
    }
    if (order.order_type === 'credit_usage') {
        return <Badge className={`${TYPE_BADGE_BASE} border-success/25 bg-success-soft text-success`}>Credit Order</Badge>;
    }
    return <Badge className={`${TYPE_BADGE_BASE} border-line bg-surface-2 text-muted`}>Custom Order</Badge>;
}
