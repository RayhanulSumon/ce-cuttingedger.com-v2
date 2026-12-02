import React from 'react';
import { Archive, Download, Upload } from 'lucide-react';
import { formatFileSize } from './constants';
import type { AdminAiFashionModelItem } from './types';

interface TwinSourceZipFieldProps {
    editingTwin: AdminAiFashionModelItem | null;
    sourceZipFile: File | null;
    removeSourceZip: boolean;
    error?: string;
    onSourceZipChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveSourceZip: () => void;
}

export function TwinSourceZipField({
    editingTwin,
    sourceZipFile,
    removeSourceZip,
    error,
    onSourceZipChange,
    onRemoveSourceZip,
}: TwinSourceZipFieldProps) {
    const hasActiveZip = Boolean(sourceZipFile || (editingTwin?.hasSourceZip && !removeSourceZip));

    const zipStatusText = sourceZipFile
        ? `${sourceZipFile.name} (${formatFileSize(sourceZipFile.size)})`
        : removeSourceZip
          ? 'Removed on save'
          : editingTwin?.hasSourceZip
            ? `${editingTwin.sourceZipName || 'raw-pack.zip'}${
                  editingTwin.sourceZipSize ? ` (${formatFileSize(editingTwin.sourceZipSize)})` : ''
              }`
            : 'No ZIP uploaded';

    return (
        <div className="space-y-2 rounded-xl border border-line bg-surface p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
                        <Archive className="h-3.5 w-3.5 text-primary" />
                        Raw Source Package (ZIP)
                    </label>
                    <p className="mt-0.5 text-2xs text-subtle">
                        Private ZIP delivered after purchase (never public).
                    </p>
                </div>
                {editingTwin?.hasSourceZip && !removeSourceZip && editingTwin.id && (
                    <a
                        href={`/admin/ai-fashion-models/${editingTwin.id}/download-package`}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-2xs font-semibold text-ink hover:bg-surface-2"
                    >
                        <Download className="h-3 w-3 text-primary" />
                        Download
                    </a>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-2">
                    <Upload className="h-3.5 w-3.5 text-primary" />
                    <span>{hasActiveZip ? 'Replace ZIP' : 'Upload ZIP'}</span>
                    <input
                        key="twin-source-zip"
                        type="file"
                        accept=".zip,application/zip,application/x-zip-compressed"
                        onChange={onSourceZipChange}
                        className="sr-only"
                    />
                </label>

                <span className="max-w-[260px] truncate text-xs text-muted">{zipStatusText}</span>

                {hasActiveZip && (
                    <button
                        type="button"
                        onClick={onRemoveSourceZip}
                        className="cursor-pointer text-2xs font-semibold text-danger hover:underline"
                    >
                        Remove
                    </button>
                )}
            </div>

            {error && <p className="text-2xs font-semibold text-danger">{error}</p>}
        </div>
    );
}
