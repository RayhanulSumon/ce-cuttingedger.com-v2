import React from 'react';
import { ImagePlus, Plus, Upload } from 'lucide-react';
import { LookPiece } from '@/Components/Landing/TryOn/looks';
import { INPUT_CLASS, LABEL_CLASS } from './helpers';
import { ImageValidationBadge } from './ImageValidationBadge';
import { PinPlacementCanvas } from './PinPlacementCanvas';
import { ActivePieceState, Pin } from './types';

interface PiecesEditorStepProps {
    modelPreviewUrl: string;
    pieces: LookPiece[];
    piecePreviews: Record<number, string>;
    pins: Pin[];
    activePinIndex: number;
    activePieceState: ActivePieceState;
    onSelectPin: (index: number) => void;
    onPinMove: (left: number, top: number) => void;
    onModelFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onAddPiece: () => void;
    onRemovePiece: (index: number) => void;
    onPieceFieldChange: (index: number, field: keyof LookPiece, value: string) => void;
    onPieceFileChange: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearPieceFile: (index: number) => void;
}

export function PiecesEditorStep({
    modelPreviewUrl,
    pieces,
    piecePreviews,
    pins,
    activePinIndex,
    activePieceState,
    onSelectPin,
    onPinMove,
    onModelFileChange,
    onAddPiece,
    onRemovePiece,
    onPieceFieldChange,
    onPieceFileChange,
    onClearPieceFile,
}: PiecesEditorStepProps) {
    const {
        piece: activePiece,
        pin: activePin,
        file: activePieceFile,
        previewUrl: activePiecePreview,
        meta: activePieceMeta,
        error: activePieceError,
    } = activePieceState;

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <PinPlacementCanvas
                modelPreviewUrl={modelPreviewUrl}
                pins={pins}
                activePinIndex={activePinIndex}
                onSelectPin={onSelectPin}
                onPinMove={onPinMove}
                onModelFileChange={onModelFileChange}
            />

            <div className="space-y-3 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-1.5">
                    {pieces.map((piece, idx) => {
                        const hasImage = Boolean(piecePreviews[idx] || piece.image);
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => onSelectPin(idx)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                                    activePinIndex === idx
                                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                        : 'border-line bg-surface text-muted hover:text-ink'
                                }`}
                            >
                                <span>
                                    #{idx + 1} {piece.name}
                                </span>
                                {hasImage && (
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            activePinIndex === idx ? 'bg-surface' : 'bg-success'
                                        }`}
                                        title="Image attached"
                                    />
                                )}
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={onAddPiece}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add Piece
                    </button>
                </div>

                {activePiece && (
                    <div className="space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-ink">
                                Piece #{activePinIndex + 1} · Pin ({activePin.left}%, {activePin.top}%)
                            </span>
                            {pieces.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => onRemovePiece(activePinIndex)}
                                    className="cursor-pointer text-xs font-semibold text-danger hover:underline"
                                >
                                    Remove Piece
                                </button>
                            )}
                        </div>

                        <div>
                            <label className={LABEL_CLASS}>Garment Name *</label>
                            <input
                                type="text"
                                value={activePiece.name}
                                onChange={(e) =>
                                    onPieceFieldChange(activePinIndex, 'name', e.target.value)
                                }
                                placeholder="e.g. Tailored Wool Blazer"
                                className={INPUT_CLASS}
                            />
                        </div>

                        <div>
                            <label className={LABEL_CLASS}>Brand *</label>
                            <input
                                type="text"
                                value={activePiece.brand}
                                onChange={(e) =>
                                    onPieceFieldChange(activePinIndex, 'brand', e.target.value)
                                }
                                placeholder="Brand"
                                className={INPUT_CLASS}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className={LABEL_CLASS}>
                                Garment Image (Piece #{activePinIndex + 1})
                            </label>
                            <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5">
                                {activePiecePreview ? (
                                    <img
                                        src={activePiecePreview}
                                        alt={activePiece.name}
                                        className="h-12 w-12 shrink-0 rounded-lg border border-line bg-surface-2 object-contain p-0.5"
                                    />
                                ) : (
                                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-dashed border-line-strong bg-surface-2 text-faint">
                                        <ImagePlus className="h-4 w-4" />
                                    </div>
                                )}

                                <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-3">
                                            <Upload className="h-3.5 w-3.5 text-primary" />
                                            <span>
                                                {activePiecePreview
                                                    ? 'Replace Image'
                                                    : 'Choose Image'}
                                            </span>
                                            <input
                                                key={`piece-file-${activePinIndex}`}
                                                type="file"
                                                accept="image/png,image/webp,.png,.webp"
                                                onChange={(e) =>
                                                    onPieceFileChange(activePinIndex, e)
                                                }
                                                className="sr-only"
                                            />
                                        </label>
                                        {activePieceFile && (
                                            <button
                                                type="button"
                                                onClick={() => onClearPieceFile(activePinIndex)}
                                                className="cursor-pointer text-2xs font-semibold text-subtle hover:text-danger"
                                            >
                                                Clear
                                            </button>
                                        )}
                                    </div>
                                    <p className="truncate text-2xs text-subtle">
                                        {activePieceFile
                                            ? activePieceFile.name
                                            : activePiece.image
                                              ? 'Current garment image saved'
                                              : 'No garment image selected'}
                                    </p>
                                </div>
                            </div>
                            <p className="text-2xs text-subtle">
                                Transparent PNG/WebP · 1:1 or 3:4 (800×800 px)
                            </p>

                            <ImageValidationBadge meta={activePieceMeta} />

                            {activePieceError && (
                                <p className="text-2xs font-semibold text-danger">
                                    {activePieceError}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
