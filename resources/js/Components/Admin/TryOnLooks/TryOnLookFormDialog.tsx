import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { ModelInfoStep } from './ModelInfoStep';
import { PiecesEditorStep } from './PiecesEditorStep';
import { TryOnLookFormController } from './useTryOnLookForm';

interface TryOnLookFormDialogProps {
    form: TryOnLookFormController;
    isSaving: boolean;
}

export function TryOnLookFormDialog({ form, isSaving }: TryOnLookFormDialogProps) {
    return (
        <Dialog open={form.isDialogOpen} onOpenChange={form.handleDialogOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {form.editingLook
                            ? `Edit ${form.editingLook.modelName}`
                            : 'Add Virtual Try-On Look'}
                    </DialogTitle>
                    <DialogDescription>
                        Configure model info, garment pieces, and click-to-place hotspot pins.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit} noValidate className="space-y-4 pt-1 text-xs">
                    {form.bannerErrors.length > 0 && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                            <div className="space-y-0.5">
                                {form.bannerErrors.map((msg, idx) => (
                                    <p key={idx} className="font-medium">
                                        {msg}
                                    </p>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex items-center gap-1.5 rounded-xl bg-surface-2 p-1">
                        <button
                            type="button"
                            onClick={() => form.setLookModalTab('info')}
                            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                form.lookModalTab === 'info'
                                    ? 'bg-surface text-ink shadow-xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            1. Full-Body Model
                        </button>
                        <button
                            type="button"
                            onClick={() => form.setLookModalTab('pins')}
                            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                form.lookModalTab === 'pins'
                                    ? 'bg-surface text-ink shadow-xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            2. Garment Pieces &amp; Pins ({form.pieces.length})
                        </button>
                    </div>

                    {form.lookModalTab === 'info' && (
                        <ModelInfoStep
                            editingLook={form.editingLook}
                            modelName={form.modelName}
                            onModelNameChange={form.setModelName}
                            modelPreviewUrl={form.modelPreviewUrl}
                            modelImageFile={form.modelImageFile}
                            modelImageMeta={form.modelImageMeta}
                            modelImageError={form.formErrors.model_image}
                            onModelFileChange={form.handleModelFileChange}
                            isFeaturedOnHome={form.isFeaturedOnHome}
                            onFeaturedChange={form.setIsFeaturedOnHome}
                            sortOrder={form.sortOrder}
                            onSortOrderChange={form.setSortOrder}
                        />
                    )}

                    {form.lookModalTab === 'pins' && (
                        <PiecesEditorStep
                            modelPreviewUrl={form.modelPreviewUrl}
                            pieces={form.pieces}
                            piecePreviews={form.piecePreviews}
                            pins={form.pins}
                            activePinIndex={form.activePinIndex}
                            activePieceState={form.activePieceState}
                            onSelectPin={form.setActivePinIndex}
                            onPinMove={form.handlePinMove}
                            onModelFileChange={form.handleModelFileChange}
                            onAddPiece={form.handleAddPiece}
                            onRemovePiece={form.handleRemovePiece}
                            onPieceFieldChange={form.handlePieceFieldChange}
                            onPieceFileChange={form.handlePieceFileChange}
                            onClearPieceFile={form.handleClearPieceFile}
                        />
                    )}

                    <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3">
                        <div>
                            {form.lookModalTab === 'info' ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => form.setLookModalTab('pins')}
                                    className="min-h-10 cursor-pointer gap-1.5 text-xs sm:min-h-9"
                                >
                                    <span>Next: Outfit &amp; Pins</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => form.setLookModalTab('info')}
                                    className="min-h-10 cursor-pointer text-xs sm:min-h-9"
                                >
                                    Back to Info
                                </Button>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => form.handleDialogOpenChange(false)}
                                className="min-h-10 cursor-pointer text-xs text-muted hover:bg-surface-2 hover:text-ink sm:min-h-9"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSaving}
                                className="min-h-10 cursor-pointer bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:min-h-9"
                            >
                                {isSaving ? 'Saving...' : 'Save Look'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
