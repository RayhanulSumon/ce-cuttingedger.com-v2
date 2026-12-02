import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, ExternalLink, Folder, Layers, ShoppingBag } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { cn } from '@/lib/utils';
import { ClientFilesGallery, DeliverablesPanel } from './OrderFiles';
import { OrderSpecifications } from './OrderSpecifications';
import { OrderItem, OrderStatus, PaymentStatus } from './types';
import { useOrderActions } from './useOrderActions';

interface OrderDetailDialogProps {
    order: OrderItem | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onPreview: (url: string) => void;
}

function InfoGrid({ order }: { order: OrderItem }) {
    const rows: { label: string; value: React.ReactNode; className?: string }[] = [
        { label: 'Client Name', value: order.client_name, className: 'font-semibold text-ink' },
        { label: 'Delivery Email', value: order.client_email, className: 'break-all font-semibold text-primary-ink' },
        { label: 'Phone / WhatsApp', value: order.client_phone || 'Not provided', className: 'text-ink-2' },
        { label: 'Service Type', value: order.service_name, className: 'font-semibold text-ink' },
        { label: 'Complexity', value: order.complexity, className: 'font-bold capitalize text-primary-ink' },
        { label: 'Turnaround SLA', value: order.turnaround, className: 'text-ink' },
    ];

    return (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface-2 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
                <div key={row.label}>
                    <span className="block text-2xs font-semibold uppercase text-faint">{row.label}</span>
                    <span className={row.className}>{row.value}</span>
                </div>
            ))}
        </div>
    );
}

function QuantityBanner({ order }: { order: OrderItem }) {
    const isShort = order.uploaded_count < order.quantity;

    return (
        <div
            className={cn(
                'flex items-center justify-between gap-3 rounded-xl border p-3',
                isShort ? 'border-warning/25 bg-warning-soft text-warning' : 'border-success/25 bg-success-soft text-success'
            )}
        >
            <div className="flex items-center gap-2">
                {isShort ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
                ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                )}
                <div>
                    <span className="block font-bold text-ink">
                        {order.uploaded_count} of {order.quantity} files uploaded
                    </span>
                    <span className="text-2xs text-muted">
                        {isShort
                            ? `Client ordered ${order.quantity} images, and has uploaded ${order.uploaded_count} files (${order.quantity - order.uploaded_count} pending).`
                            : `All ${order.quantity} files received for this production batch.`}
                    </span>
                </div>
            </div>
            <a
                href={`/admin/orders/${order.id}/download-zip`}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
                <Download className="h-3.5 w-3.5" />
                <span>Download All (ZIP)</span>
            </a>
        </div>
    );
}

function PricingSummary({ order }: { order: OrderItem }) {
    return (
        <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2 p-3 text-xs">
            <div>
                <span className="block text-2xs font-semibold uppercase text-subtle">Pricing Breakdown</span>
                <span className="font-medium text-ink">
                    ${order.unit_price.toFixed(2)}/image × {order.quantity} images
                    {order.discount_percent > 0 && ` (${order.discount_percent}% Volume Discount)`}
                </span>
            </div>
            <div className="text-right">
                <span className="block text-2xs font-semibold uppercase text-subtle">Total Order Amount</span>
                <span className="text-base font-bold text-primary-ink">${order.total_price.toFixed(2)} USD</span>
            </div>
        </div>
    );
}

function CloudLinkCard({ link }: { link: string }) {
    return (
        <div className="space-y-2 rounded-xl border border-info/25 bg-info-soft p-3.5">
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-info">
                    <Folder className="h-4 w-4" /> Google Drive / Cloud Folder
                </span>
                <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-lg bg-info px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-info/90"
                >
                    <span>Open Cloud Link</span>
                    <ExternalLink className="h-3 w-3" />
                </a>
            </div>
            <p className="select-all break-all rounded-lg border border-info/25 bg-surface p-2 text-2xs text-info">{link}</p>
        </div>
    );
}

/** Review modal for a single order: details, files, deliverables, notes and status actions. */
export function OrderDetailDialog({ order, open, onOpenChange, onPreview }: OrderDetailDialogProps) {
    const [adminNote, setAdminNote] = useState('');
    const close = () => onOpenChange(false);
    const actions = useOrderActions(close);

    useEffect(() => {
        if (open && order) {
            setAdminNote(order.admin_notes || '');
        }
    }, [open, order?.id]);

    const saveStatus = (status: OrderStatus, payment?: PaymentStatus) => {
        if (order) {
            actions.updateStatus(order.id, status, payment, adminNote);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-line bg-surface text-ink">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-bold text-ink">
                        <ShoppingBag className="h-4 w-4 text-primary" />
                        <span>Order #{order?.order_number}</span>
                    </DialogTitle>
                    <DialogDescription className="text-xs text-subtle">
                        Created on {order?.created_at_formatted} • Source: {order?.source?.toUpperCase()}
                    </DialogDescription>
                </DialogHeader>

                {order && (
                    <div className="space-y-4 py-2 text-xs">
                        <InfoGrid order={order} />
                        <QuantityBanner order={order} />
                        <PricingSummary order={order} />
                        <OrderSpecifications order={order} onPreview={onPreview} />
                        {order.cloud_link && <CloudLinkCard link={order.cloud_link} />}

                        {order.instructions && (
                            <div className="rounded-xl border border-line bg-surface-2 p-3">
                                <span className="mb-1 block text-2xs font-semibold uppercase text-subtle">Client Instructions</span>
                                <p className="leading-relaxed text-ink-2">{order.instructions}</p>
                            </div>
                        )}

                        <ClientFilesGallery order={order} onPreview={onPreview} />

                        <DeliverablesPanel
                            key={order.id}
                            order={order}
                            isUploading={actions.isUploadingDeliverables}
                            onPreview={onPreview}
                            onDelete={(fileUrl) => actions.deleteDeliverable(order.id, fileUrl)}
                            onUpload={(files, markCompleted, reset) =>
                                actions.uploadDeliverables(order.id, files, markCompleted, reset)
                            }
                        />

                        <div className="space-y-1.5">
                            <label htmlFor="order-admin-notes" className="text-2xs font-semibold uppercase text-subtle">
                                Internal Studio Notes
                            </label>
                            <textarea
                                id="order-admin-notes"
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                                placeholder="Add notes on progress, retouch crew assigned, or delivery links..."
                                className="h-20 w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink transition-colors focus:border-ring focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => saveStatus('in_production', order.payment_status)}
                                    disabled={actions.isUpdatingStatus}
                                    className="border-info/25 bg-info-soft text-xs text-info hover:bg-info-soft"
                                >
                                    <Layers className="mr-1 h-3.5 w-3.5" /> Set In Production
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => saveStatus('completed', 'paid')}
                                    disabled={actions.isUpdatingStatus}
                                    className="bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                                >
                                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Mark Delivered &amp; Paid
                                </Button>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => saveStatus(order.status, order.payment_status)}
                                disabled={actions.isUpdatingStatus}
                                className="text-xs text-muted hover:text-ink"
                            >
                                Save Notes Only
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
