import React, { useEffect, useState } from 'react';
import { CheckCircle2, Coins, FileText, XCircle } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import {
    PurchaseActivationBanner,
    PurchaseClientSummary,
    PurchaseProviderMetadata,
    PurchaseSnapshotCard,
} from './CreditPurchaseDetailSections';
import { canApprovePurchase, CreditPurchaseItem } from './types';

interface CreditPurchaseDetailDialogProps {
    purchase: CreditPurchaseItem | null;
    open: boolean;
    isProcessing: boolean;
    onOpenChange: (open: boolean) => void;
    onApprove: (purchase: CreditPurchaseItem, notes: string) => void;
    onUpdate: (purchaseId: number, status: string, paymentStatus: string, notes: string) => void;
}

export function CreditPurchaseDetailDialog({
    purchase,
    open,
    isProcessing,
    onOpenChange,
    onApprove,
    onUpdate,
}: CreditPurchaseDetailDialogProps) {
    const [adminNote, setAdminNote] = useState('');

    useEffect(() => {
        setAdminNote(purchase?.admin_notes || '');
    }, [purchase?.id, purchase?.admin_notes]);

    const canApprove = purchase ? canApprovePurchase(purchase) : false;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-line bg-surface text-ink">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base font-bold text-ink">
                        <Coins className="h-4 w-4 text-primary" />
                        <span>Purchase #{purchase?.reference_number}</span>
                    </DialogTitle>
                    <DialogDescription className="text-xs text-subtle">
                        Submitted on {purchase?.created_at_formatted} • Provider:{' '}
                        {purchase?.payment_provider?.toUpperCase()}
                    </DialogDescription>
                </DialogHeader>

                {purchase && (
                    <div className="space-y-4 py-2 text-xs">
                        <PurchaseClientSummary purchase={purchase} />
                        <PurchaseActivationBanner purchase={purchase} />
                        <PurchaseSnapshotCard purchase={purchase} />
                        <PurchaseProviderMetadata purchase={purchase} />

                        {purchase.client_notes && (
                            <div className="rounded-xl border border-line bg-surface-2 p-3">
                                <span className="mb-1 block text-2xs font-semibold uppercase text-subtle">
                                    Client Checkout Note
                                </span>
                                <p className="leading-relaxed text-ink-2">{purchase.client_notes}</p>
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <label
                                htmlFor="credit-purchase-admin-notes"
                                className="text-2xs font-semibold uppercase text-subtle"
                            >
                                Internal Admin Notes
                            </label>
                            <textarea
                                id="credit-purchase-admin-notes"
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                                placeholder="Add invoice reference, wire confirmation, or activation notes..."
                                className="h-20 w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink transition-colors focus:border-ring focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
                            <div className="flex flex-wrap items-center gap-2">
                                {canApprove ? (
                                    <>
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => onApprove(purchase, adminNote)}
                                            disabled={isProcessing}
                                            className="bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                                        >
                                            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Approve &amp; Activate
                                            Credits
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                onUpdate(purchase.id, purchase.status, 'invoice_sent', adminNote)
                                            }
                                            disabled={isProcessing}
                                            className="text-xs"
                                        >
                                            <FileText className="mr-1 h-3.5 w-3.5 text-info" /> Mark Invoice Sent
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                onUpdate(purchase.id, 'cancelled', purchase.payment_status, adminNote)
                                            }
                                            disabled={isProcessing}
                                            className="border-danger/25 text-xs text-danger hover:bg-danger-soft"
                                        >
                                            <XCircle className="mr-1 h-3.5 w-3.5" /> Cancel Request
                                        </Button>
                                    </>
                                ) : purchase.credits_activated ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-success/25 bg-success-soft px-3 py-1.5 text-xs font-semibold text-success">
                                        <CheckCircle2 className="h-3.5 w-3.5" /> Credits Activated
                                    </span>
                                ) : null}
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    onUpdate(purchase.id, purchase.status, purchase.payment_status, adminNote)
                                }
                                disabled={isProcessing}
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
