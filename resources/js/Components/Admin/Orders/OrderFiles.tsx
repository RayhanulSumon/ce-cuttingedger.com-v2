import React, { useState } from 'react';
import { CheckCircle2, Download, Eye, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { OrderItem } from './types';

const ZIP_URL = (id: number) => `/admin/orders/${id}/download-zip`;

interface ClientFilesGalleryProps {
    order: OrderItem;
    onPreview: (url: string) => void;
}

/** Grid of files uploaded by the client with preview and download actions. */
export function ClientFilesGallery({ order, onPreview }: ClientFilesGalleryProps) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-2xs font-bold uppercase tracking-wider text-muted">
                    Client Uploaded Files ({order.images.length})
                </span>
                <a
                    href={ZIP_URL(order.id)}
                    className="flex items-center gap-1 text-2xs font-semibold text-primary-ink hover:underline"
                >
                    <Download className="h-3 w-3" /> Download All ({order.images.length})
                </a>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {order.images.map((imgUrl, i) => (
                    <div key={i} className="group relative overflow-hidden rounded-xl border border-line bg-surface-2">
                        <div className="aspect-square w-full">
                            <img
                                src={imgUrl}
                                alt={`Order file ${i + 1}`}
                                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                            />
                        </div>
                        <div className="flex items-center justify-between border-t border-line bg-surface p-2 text-2xs">
                            <span>File #{i + 1}</span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => onPreview(imgUrl)}
                                    className="p-1 text-subtle hover:text-primary"
                                    title="Preview"
                                    aria-label="Preview file"
                                >
                                    <Eye className="h-3 w-3" />
                                </button>
                                <a
                                    href={imgUrl}
                                    download
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1 text-subtle hover:text-primary"
                                    title="Download File"
                                    aria-label="Download file"
                                >
                                    <Download className="h-3 w-3" />
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

interface DeliverablesPanelProps {
    order: OrderItem;
    isUploading: boolean;
    onPreview: (url: string) => void;
    onDelete: (fileUrl: string) => void;
    onUpload: (files: File[], markCompleted: boolean, reset: () => void) => void;
}

/** Completed deliverables grid with upload / upload-and-complete controls. */
export function DeliverablesPanel({ order, isUploading, onPreview, onDelete, onUpload }: DeliverablesPanelProps) {
    const [files, setFiles] = useState<File[]>([]);
    const completed = order.completed_files ?? [];
    const disabled = files.length === 0 || isUploading;

    return (
        <div className="space-y-2.5 rounded-xl border border-success/25 bg-success-soft/40 p-3.5">
            <div>
                <span className="block text-2xs font-bold uppercase tracking-wider text-success">
                    Completed Studio Deliverables ({completed.length})
                </span>
                <p className="text-2xs text-subtle">Upload final AI or manual retouched output images for the client.</p>
            </div>

            {completed.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {completed.map((fileUrl, idx) => (
                        <div key={`${fileUrl}-${idx}`} className="group relative overflow-hidden rounded-lg border border-line bg-surface">
                            <button
                                type="button"
                                className="aspect-square w-full cursor-pointer overflow-hidden bg-surface-2"
                                onClick={() => onPreview(fileUrl)}
                                aria-label={`Preview deliverable ${idx + 1}`}
                            >
                                <img
                                    src={fileUrl}
                                    alt={`Deliverable ${idx + 1}`}
                                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                />
                            </button>
                            <div className="flex items-center justify-between gap-1 border-t border-line bg-surface px-2 py-1 text-2xs">
                                <span className="truncate font-medium text-ink">Output #{idx + 1}</span>
                                <button
                                    type="button"
                                    onClick={() => onDelete(fileUrl)}
                                    title="Remove deliverable"
                                    aria-label="Remove deliverable"
                                    className="cursor-pointer text-danger hover:text-danger-hover"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
                <label className="inline-flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-ink/20 bg-surface px-3 py-2 text-xs text-ink hover:border-primary/50">
                    <Upload className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">
                        {files.length > 0 ? `${files.length} file(s) selected` : 'Select output images (JPG, PNG, WEBP, ZIP)...'}
                    </span>
                    <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.tiff,.psd,.zip,.pdf"
                        className="hidden"
                        onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                    />
                </label>
                <div className="flex items-center gap-1.5">
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={disabled}
                        onClick={() => onUpload(files, false, () => setFiles([]))}
                        className="text-xs"
                    >
                        <ImageIcon className="mr-1 h-3.5 w-3.5" /> Upload
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        disabled={disabled}
                        onClick={() => onUpload(files, true, () => setFiles([]))}
                        className="bg-success text-xs font-semibold text-white hover:bg-success/90"
                    >
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Upload &amp; Complete
                    </Button>
                </div>
            </div>
        </div>
    );
}
