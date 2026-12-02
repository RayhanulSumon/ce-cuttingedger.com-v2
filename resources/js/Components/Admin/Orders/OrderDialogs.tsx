import React from 'react';
import { Download } from 'lucide-react';
import { Dialog, DialogContent } from '@/Components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';
import { OrderItem } from './types';

export function ImagePreviewDialog({ src, onClose }: { src: string | null; onClose: () => void }) {
    return (
        <Dialog open={!!src} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl border-line bg-surface p-3 text-ink">
                {src && (
                    <div className="relative flex flex-col items-center">
                        <img src={src} alt="Order Asset Preview" className="max-h-[80vh] w-auto rounded-lg object-contain" />
                        <div className="mt-2 flex w-full items-center justify-between px-2 text-xs">
                            <span className="max-w-md truncate text-subtle">{src}</span>
                            <a
                                href={src}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground"
                            >
                                <Download className="h-3 w-3" /> Download High-Res
                            </a>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

interface DeleteOrderDialogProps {
    order: OrderItem | null;
    onCancel: () => void;
    onConfirm: () => void;
}

export function DeleteOrderDialog({ order, onCancel, onConfirm }: DeleteOrderDialogProps) {
    return (
        <AlertDialog open={!!order} onOpenChange={(open) => !open && onCancel()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete Order #{order?.order_number}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently remove the order record and references to uploaded client files.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm} className="bg-danger text-white">
                        Delete Order
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
