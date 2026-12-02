import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { ATTRIBUTE_INPUT_TYPE_LABELS } from './constants';
import type { AiFashionModelAttributeItem } from './types';

interface AttributeListProps {
    attributes: AiFashionModelAttributeItem[];
    onEdit: (attr: AiFashionModelAttributeItem) => void;
    onDelete: (attr: AiFashionModelAttributeItem) => void;
}

export function AttributeList({ attributes, onEdit, onDelete }: AttributeListProps) {
    if (attributes.length === 0) {
        return (
            <div className="space-y-3">
                <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
                    <p className="text-sm font-bold text-ink">No order options configured</p>
                    <p className="mt-1 text-xs text-subtle">
                        Add attributes like Skin Tone, Body Type, or Height to customize orders.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {attributes.map((attr, idx) => (
                <div
                    key={attr.id ?? attr.slug}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs sm:flex-row sm:items-center"
                >
                    <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-primary">#{idx + 1}</span>
                            <h3 className="text-sm font-bold text-ink">{attr.name}</h3>
                            <Badge variant="secondary" className="text-2xs">
                                {ATTRIBUTE_INPUT_TYPE_LABELS[attr.inputType]}
                            </Badge>
                            {attr.allowCustom && (
                                <Badge className="border-info/25 bg-info-soft text-2xs text-info">
                                    Allows {attr.customLabel || 'Custom'} Input
                                </Badge>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {attr.options.map((opt) => (
                                <span
                                    key={opt}
                                    className="rounded-lg border border-line bg-surface-2 px-2.5 py-0.5 text-xs text-ink-2"
                                >
                                    {opt}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEdit(attr)}
                            className="min-h-10 sm:min-h-8 cursor-pointer border-line bg-surface text-xs text-ink hover:bg-surface-2"
                        >
                            <Edit3 className="mr-1 h-3.5 w-3.5 text-primary" />
                            Edit
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDelete(attr)}
                            aria-label={`Delete ${attr.name}`}
                            className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 cursor-pointer p-0 text-danger hover:bg-danger-soft hover:text-danger"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    );
}
