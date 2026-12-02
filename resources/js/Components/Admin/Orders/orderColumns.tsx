import React from 'react';
import {
    AlertTriangle,
    CheckCircle2,
    Download,
    Eye,
    Folder,
    Layers,
    MoreHorizontal,
    ShoppingBag,
    Trash2,
} from 'lucide-react';
import { Column } from '@/Components/Admin/UI/AdminDataTable';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { OrderStatusBadge, OrderTypeBadge, PaymentBadge } from './OrderBadges';
import { OrderItem, OrderStatus } from './types';

interface OrderColumnHandlers {
    onReview: (order: OrderItem) => void;
    onQuickStatus: (orderId: number, status: OrderStatus) => void;
    onDelete: (order: OrderItem) => void;
}

function FilesValidation({ row }: { row: OrderItem }) {
    const isUnder = row.uploaded_count < row.quantity;
    const isOver = row.uploaded_count > row.quantity;
    const chip = 'inline-flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-2xs';

    return (
        <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center gap-1.5">
                <span className="font-bold text-ink">{row.uploaded_count}</span>
                <span className="text-faint">/</span>
                <span className="text-muted">{row.quantity} ordered</span>
            </div>
            {row.cloud_link ? (
                <a
                    href={row.cloud_link}
                    target="_blank"
                    rel="noreferrer"
                    className={`${chip} border-info/25 bg-info-soft text-info transition-colors`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <Folder className="h-2.5 w-2.5 shrink-0" /> Drive Link ↗
                </a>
            ) : isUnder ? (
                <span className={`${chip} border-warning/25 bg-warning-soft text-warning`}>
                    <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                    {row.quantity - row.uploaded_count} pending
                </span>
            ) : isOver ? (
                <span className={`${chip} border-info/25 bg-info-soft text-info`}>
                    +{row.uploaded_count - row.quantity} extra
                </span>
            ) : (
                <span className={`${chip} border-success/25 bg-success-soft text-success`}>
                    <CheckCircle2 className="h-2.5 w-2.5 shrink-0" /> Complete
                </span>
            )}
        </div>
    );
}

function formatOrderTotal(row: OrderItem): string {
    if (row.order_type === 'credit_usage' && row.specifications?.credits_spent) {
        return `${Number(row.specifications.credits_spent).toLocaleString()} Credits`;
    }
    return row.total_price > 0 ? `$${row.total_price.toFixed(2)}` : 'Custom Order';
}

/** Column definitions for the admin orders table. */
export function buildOrderColumns({ onReview, onQuickStatus, onDelete }: OrderColumnHandlers): Column<OrderItem>[] {
    return [
        {
            header: 'Order / Date',
            accessorKey: 'order_number',
            cell: (row) => (
                <div className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink">
                        <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {row.order_number}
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
            header: 'Service & Complexity',
            accessorKey: 'service_name',
            cell: (row) => (
                <div className="flex flex-col gap-1 text-xs">
                    <span className="max-w-[200px] truncate font-semibold text-ink">{row.service_name}</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <OrderTypeBadge order={row} />
                        <span className="text-2xs capitalize text-subtle">
                            {row.complexity} • {row.turnaround}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            header: 'Files Validation',
            accessorKey: 'uploaded_count',
            cell: (row) => <FilesValidation row={row} />,
        },
        {
            header: 'Total / Payment',
            accessorKey: 'total_price',
            cell: (row) => (
                <div className="flex flex-col gap-1 text-xs">
                    <span className="font-bold tabular-nums text-ink">{formatOrderTotal(row)}</span>
                    <div>
                        <PaymentBadge status={row.payment_status} />
                    </div>
                </div>
            ),
        },
        {
            header: 'Status',
            accessorKey: 'status',
            cell: (row) => <OrderStatusBadge status={row.status} />,
        },
        {
            header: 'Actions',
            cell: (row) => (
                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onReview(row)}
                        className="h-8 border-line bg-surface px-2.5 text-xs text-ink hover:bg-surface-2"
                    >
                        <Eye className="mr-1 h-3.5 w-3.5 text-subtle" /> Review
                    </Button>

                    <a
                        href={`/admin/orders/${row.id}/download-zip`}
                        title="Download All Files (ZIP)"
                        className="inline-flex h-8 items-center justify-center rounded-lg border border-line bg-surface-2 px-2.5 text-xs font-medium text-ink transition-colors hover:bg-surface-3"
                    >
                        <Download className="mr-1 h-3.5 w-3.5 text-subtle" /> ZIP
                    </a>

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
                            <DropdownMenuItem onClick={() => onQuickStatus(row.id, 'in_production')} className="cursor-pointer">
                                <Layers className="mr-2 h-3.5 w-3.5 text-info" /> Start Production
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onQuickStatus(row.id, 'completed')} className="cursor-pointer">
                                <CheckCircle2 className="mr-2 h-3.5 w-3.5 text-success" /> Mark Completed
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onDelete(row)}
                                className="cursor-pointer text-danger focus:text-danger"
                            >
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete Order
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ];
}
