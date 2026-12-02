import React from 'react';
import { Clock, Edit3, Trash2 } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import { checkIsUpcoming } from './constants';
import type { AdminAiFashionModelItem } from './types';

interface ModelCardGridProps {
    twins: AdminAiFashionModelItem[];
    hasActiveFilters: boolean;
    onClearFilters: () => void;
    onToggleSoldOut: (twin: AdminAiFashionModelItem) => void;
    onEdit: (twin: AdminAiFashionModelItem) => void;
    onDelete: (twin: AdminAiFashionModelItem) => void;
}

export function ModelCardGrid({
    twins,
    hasActiveFilters,
    onClearFilters,
    onToggleSoldOut,
    onEdit,
    onDelete,
}: ModelCardGridProps) {
    if (twins.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
                <p className="text-sm font-bold text-ink">No matching AI fashion models</p>
                <p className="mt-1 text-xs text-subtle">
                    Try clearing your search or switching the status filter.
                </p>
                {hasActiveFilters && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onClearFilters}
                        className="mt-4 min-h-10 sm:min-h-8 text-xs font-semibold"
                    >
                        Clear Filters
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {twins.map((twin) => {
                const upcoming = checkIsUpcoming(twin);

                return (
                    <div
                        key={twin.id ?? twin.lookNumber}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-xs transition-shadow hover:shadow-md"
                    >
                        <div className="flex gap-4">
                            <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                                <TwinSpriteCrop
                                    twin={twin}
                                    className="h-full w-full object-contain"
                                />
                                <span className="absolute bottom-1.5 left-1.5 rounded-md border border-line bg-surface/95 px-1.5 py-0.5 text-2xs font-bold text-ink shadow-xs">
                                    #{String(twin.lookNumber).padStart(2, '0')}
                                </span>
                            </div>

                            <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {upcoming ? (
                                        <Badge className="border-line-strong bg-surface-2 text-2xs text-ink-2">
                                            Upcoming
                                        </Badge>
                                    ) : twin.isCopyrightSold ? (
                                        <Badge variant="destructive" className="text-2xs">
                                            Sold Out
                                        </Badge>
                                    ) : (
                                        <Badge variant="success" className="text-2xs">
                                            Available
                                        </Badge>
                                    )}
                                    {twin.isFeaturedOnHome && !upcoming && (
                                        <Badge className="border-info/25 bg-info-soft text-2xs text-info">
                                            Homepage
                                        </Badge>
                                    )}
                                    {twin.hasSourceZip && (
                                        <Badge className="border-success/25 bg-success-soft text-2xs text-success">
                                            ZIP
                                        </Badge>
                                    )}
                                </div>

                                <h3 className="truncate text-base font-bold text-ink">{twin.name}</h3>
                                <p className="text-xs font-medium text-subtle">{twin.archetype}</p>

                                {!upcoming && (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted">
                                        <span>
                                            Preset <strong className="text-ink">{twin.presetPrice}</strong>
                                        </span>
                                        <span>
                                            Lifetime{' '}
                                            <strong className="text-primary">{twin.lifetimePrice}</strong>
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                            {upcoming ? (
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-2xs font-semibold text-muted">
                                    <Clock className="h-3 w-3" />
                                    Preview Only
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => onToggleSoldOut(twin)}
                                    className={`min-h-10 sm:min-h-8 cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                        twin.isCopyrightSold
                                            ? 'border-success/25 bg-success-soft text-success hover:bg-success-soft'
                                            : 'border-warning/25 bg-warning-soft text-warning hover:bg-warning-soft'
                                    }`}
                                >
                                    {twin.isCopyrightSold ? 'Mark Available' : 'Mark Sold Out'}
                                </button>
                            )}

                            <div className="flex items-center gap-1.5">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => onEdit(twin)}
                                    className="min-h-10 sm:min-h-8 cursor-pointer border-line bg-surface text-xs text-ink hover:bg-surface-2"
                                >
                                    <Edit3 className="mr-1 h-3.5 w-3.5 text-primary" />
                                    Edit
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => onDelete(twin)}
                                    aria-label={`Delete ${twin.name}`}
                                    className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 cursor-pointer p-0 text-danger hover:bg-danger-soft hover:text-danger"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
