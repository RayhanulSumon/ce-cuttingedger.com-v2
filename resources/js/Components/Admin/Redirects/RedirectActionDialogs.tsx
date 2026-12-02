import React, { useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { ArrowLeftRight, Upload, X } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { NotFoundLog } from "./types";

interface ResolveNotFoundDialogProps {
    log: NotFoundLog | null;
    onClose: () => void;
}

export function ResolveNotFoundDialog({ log, onClose }: ResolveNotFoundDialogProps) {
    const resolveForm = useForm({
        target_url: "",
        status_code: 301,
    });

    useEffect(() => {
        if (log) {
            resolveForm.setData({
                target_url: "/capabilities",
                status_code: 301,
            });
        }
    }, [log]);

    if (!log) {
        return null;
    }

    const submitResolve404 = (e: React.FormEvent) => {
        e.preventDefault();
        resolveForm.post(route("admin.redirects.resolve-404", log.id), {
            onSuccess: onClose,
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-2 backdrop-blur-sm">
            <div className="w-full max-w-md bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-2xl relative space-y-5 animate-in fade-in-50 zoom-in-95 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <div>
                        <h2 className="text-base font-bold text-ink flex items-center gap-2">
                            <ArrowLeftRight className="w-4 h-4 text-primary" />
                            Resolve 404 to 301 Redirect
                        </h2>
                        <p className="text-xs text-subtle mt-1">
                            Convert dropped traffic into active visitors.
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Close resolve 404 modal"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-faint hover:text-ink hover:bg-surface-2"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={submitResolve404} className="space-y-4">
                    <div>
                        <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                            Original 404 Path ({log.hit_count} hits recorded)
                        </label>
                        <div className="p-2.5 rounded-lg bg-warning-soft border border-warning/25 font-mono text-xs text-warning break-all">
                            {log.path}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                            Permanent Target Destination (301) *
                        </label>
                        <Input
                            value={resolveForm.data.target_url}
                            onChange={(e) =>
                                resolveForm.setData("target_url", e.target.value)
                            }
                            placeholder="/capabilities or /case-studies"
                            className="bg-surface border-line text-xs text-ink"
                            required
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-line">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="min-h-10 sm:min-h-9 text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={resolveForm.processing}
                            className="min-h-10 sm:min-h-9 bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold"
                        >
                            Save 301 Redirect
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

interface ImportRedirectsDialogProps {
    open: boolean;
    onClose: () => void;
}

export function ImportRedirectsDialog({ open, onClose }: ImportRedirectsDialogProps) {
    const importForm = useForm<{ csv_file: File | null }>({
        csv_file: null,
    });

    if (!open) {
        return null;
    }

    const handleImportCsv = (e: React.FormEvent) => {
        e.preventDefault();
        importForm.post(route("admin.redirects.import"), {
            onSuccess: () => {
                onClose();
                importForm.reset();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-2 backdrop-blur-sm">
            <div className="w-full max-w-md bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-2xl relative space-y-5 animate-in fade-in-50 zoom-in-95 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <div>
                        <h2 className="text-base font-bold text-ink flex items-center gap-2">
                            <Upload className="w-4 h-4 text-primary" />
                            Bulk Import Redirects
                        </h2>
                        <p className="text-xs text-subtle mt-1">
                            Upload a CSV with columns: source_path, target_url, status_code
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Close CSV import modal"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-faint hover:text-ink hover:bg-surface-2"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleImportCsv} className="space-y-4">
                    <div className="p-4 rounded-xl border border-dashed border-line-strong bg-surface-2 text-center">
                        <input
                            type="file"
                            accept=".csv,.txt"
                            onChange={(e) =>
                                importForm.setData("csv_file", e.target.files?.[0] || null)
                            }
                            className="block w-full text-xs text-muted file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary-hover cursor-pointer"
                        />
                    </div>

                    <div className="text-2xs text-muted space-y-1 bg-surface-2 p-3 rounded-lg border border-line">
                        <p className="text-ink font-semibold">CSV Column Format Example:</p>
                        <p className="text-subtle">source_path, target_url, status_code</p>
                        <p className="text-success">
                            /old-service, /capabilities/2d/ghost-mannequin, 301
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-line">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="min-h-10 sm:min-h-9 text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={!importForm.data.csv_file || importForm.processing}
                            className="min-h-10 sm:min-h-9 bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold"
                        >
                            Upload &amp; Ingest
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
