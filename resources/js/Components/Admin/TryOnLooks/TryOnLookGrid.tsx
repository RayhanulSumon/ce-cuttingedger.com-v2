import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { AdminTryOnLookItem } from './types';

interface TryOnLookGridProps {
    looks: AdminTryOnLookItem[];
    onEdit: (look: AdminTryOnLookItem) => void;
    onDelete: (look: AdminTryOnLookItem) => void;
}

export function TryOnLookGrid({ looks, onEdit, onDelete }: TryOnLookGridProps) {
    if (looks.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
                <p className="text-sm font-bold text-ink">No matching Virtual Try-On looks</p>
                <p className="mt-1 text-xs text-subtle">
                    Try clearing your search or switching the filter above.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {looks.map((look) => (
                <div
                    key={look.id ?? look.modelName}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-xs transition-shadow hover:shadow-md"
                >
                    <div className="flex gap-4">
                        <div className="h-36 w-[81px] shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                            <img
                                src={look.model}
                                alt={look.modelName}
                                className="h-full w-full object-contain object-bottom"
                            />
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <h3 className="truncate text-base font-bold text-ink">
                                    {look.modelName}
                                </h3>
                                {look.isFeaturedOnHome && (
                                    <Badge className="border-info/25 bg-info-soft text-2xs text-info">
                                        Homepage
                                    </Badge>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {look.pieces.map((piece, i) => (
                                    <span
                                        key={i}
                                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2 py-0.5 text-2xs font-medium text-ink-2"
                                    >
                                        <span className="font-bold text-primary">#{i + 1}</span>
                                        <span className="max-w-[110px] truncate">{piece.name}</span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                        <span className="text-xs font-medium text-subtle">
                            {look.pieces.length} pieces · Order #{look.sortOrder ?? 1}
                        </span>

                        <div className="flex items-center gap-1.5">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onEdit(look)}
                                className="min-h-10 cursor-pointer border-line bg-surface text-xs text-ink hover:bg-surface-2 sm:min-h-8"
                            >
                                <Edit3 className="mr-1 h-3.5 w-3.5 text-primary" />
                                Edit Look
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onDelete(look)}
                                aria-label={`Delete ${look.modelName}`}
                                className="min-h-10 min-w-10 cursor-pointer p-0 text-danger hover:bg-danger-soft hover:text-danger sm:min-h-8 sm:min-w-8"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
