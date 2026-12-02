import React from 'react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { INPUT_CLASS, LABEL_CLASS } from './constants';
import type {
    AiFashionModelAttributeItem,
    AttributeFormValues,
    AttributeInputType,
} from './types';

interface AttributeFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingAttr: AiFashionModelAttributeItem | null;
    isSaving: boolean;
    values: AttributeFormValues;
    onFieldChange: <K extends keyof AttributeFormValues>(
        key: K,
        value: AttributeFormValues[K],
    ) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function AttributeFormDialog({
    open,
    onOpenChange,
    editingAttr,
    isSaving,
    values,
    onFieldChange,
    onSubmit,
}: AttributeFormDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {editingAttr ? `Edit Option — ${editingAttr.name}` : 'Add Order Option'}
                    </DialogTitle>
                    <DialogDescription>
                        Options shown to clients on the Custom AI fashion model order page.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-1 text-xs">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className={LABEL_CLASS}>Option Name *</label>
                            <input
                                type="text"
                                required
                                value={values.name}
                                onChange={(e) => onFieldChange('name', e.target.value)}
                                placeholder="e.g. Skin Tone"
                                className={INPUT_CLASS}
                            />
                        </div>
                        <div>
                            <label className={LABEL_CLASS}>Field Type *</label>
                            <select
                                value={values.inputType}
                                onChange={(e) =>
                                    onFieldChange('inputType', e.target.value as AttributeInputType)
                                }
                                className={INPUT_CLASS}
                            >
                                <option value="select">Option Chips</option>
                                <option value="unit_input">Unit + Value (ft / in)</option>
                                <option value="multi_input">Multiple Inputs (Chest, Waist)</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={LABEL_CLASS}>
                            Choices / Sub-Fields (Comma Separated) *
                        </label>
                        <input
                            type="text"
                            required
                            value={values.optionsText}
                            onChange={(e) => onFieldChange('optionsText', e.target.value)}
                            placeholder="Fair, Blonde, Brown, Dark"
                            className={INPUT_CLASS}
                        />
                    </div>

                    {values.inputType === 'select' && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="flex cursor-pointer items-center gap-2 pt-4 text-xs font-semibold text-ink">
                                <input
                                    type="checkbox"
                                    checked={values.allowCustom}
                                    onChange={(e) => onFieldChange('allowCustom', e.target.checked)}
                                    className="h-4 w-4 rounded border-line-strong text-primary accent-[var(--color-primary)]"
                                />
                                Allow Custom Text Input
                            </label>
                            <div>
                                <label className={LABEL_CLASS}>Custom Button Label</label>
                                <input
                                    type="text"
                                    value={values.customLabel}
                                    onChange={(e) => onFieldChange('customLabel', e.target.value)}
                                    placeholder="Custom or Other"
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className={LABEL_CLASS}>Placeholder Text</label>
                            <input
                                type="text"
                                value={values.placeholder}
                                onChange={(e) => onFieldChange('placeholder', e.target.value)}
                                placeholder="Describe custom value..."
                                className={INPUT_CLASS}
                            />
                        </div>
                        <div>
                            <label className={LABEL_CLASS}>Sort Order</label>
                            <input
                                type="number"
                                value={values.sortOrder}
                                onChange={(e) => onFieldChange('sortOrder', Number(e.target.value))}
                                className={INPUT_CLASS}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t border-line pt-3">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="min-h-10 sm:min-h-9 cursor-pointer text-xs text-muted hover:bg-surface-2 hover:text-ink"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSaving}
                            className="min-h-10 sm:min-h-9 cursor-pointer bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                        >
                            {isSaving ? 'Saving...' : 'Save Option'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
