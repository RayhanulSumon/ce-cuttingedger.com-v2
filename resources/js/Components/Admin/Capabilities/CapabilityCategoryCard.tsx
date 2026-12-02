import React from "react";
import { capabilityIcon } from "@/Components/Common/capabilityIcons";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { cn } from "@/lib/utils";
import { Capability } from "@/types/models";
import { ChevronDown, Edit, Plus, Trash2 } from "lucide-react";

interface CapabilityCategoryCardProps {
    main: Capability;
    childrenList: Capability[];
    isExpanded: boolean;
    onToggle: () => void;
    onAddService: () => void;
    onEdit: (capability: Capability) => void;
    onDelete: (capability: Capability) => void;
}

export function CapabilityCategoryCard({
    main,
    childrenList,
    isExpanded,
    onToggle,
    onAddService,
    onEdit,
    onDelete,
}: CapabilityCategoryCardProps) {
    const MainIcon = capabilityIcon(main.icon);

    return (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={isExpanded}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                    {main.image ? (
                        <img
                            src={main.image}
                            alt={main.title}
                            className="h-11 w-9 shrink-0 rounded-lg border border-line object-cover"
                        />
                    ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                            <MainIcon size={18} />
                        </span>
                    )}

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            {main.tag && (
                                <span className="rounded-md bg-primary/10 px-2 py-0.5 text-2xs font-bold text-primary">
                                    {main.tag}
                                </span>
                            )}
                            <h2 className="truncate text-sm font-bold text-ink sm:text-base">
                                {main.title}
                            </h2>
                            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-2xs font-semibold text-muted">
                                {childrenList.length} services
                            </span>
                            {!main.is_active && (
                                <Badge variant="outline" className="text-2xs">
                                    Hidden
                                </Badge>
                            )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-subtle">{main.subtitle}</p>
                    </div>

                    <ChevronDown
                        className={cn(
                            "h-4 w-4 shrink-0 text-faint transition-transform duration-200",
                            isExpanded ? "rotate-180" : ""
                        )}
                    />
                </button>

                <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center shrink-0">
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={onAddService}
                        className="min-h-10 sm:min-h-8 border-line bg-surface text-xs font-semibold text-ink hover:bg-surface-2 cursor-pointer"
                    >
                        <Plus className="mr-1 h-3.5 w-3.5 text-primary" />
                        Add Service
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(main)}
                        aria-label={`Edit ${main.title}`}
                        className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 p-0 text-muted hover:bg-surface-2 hover:text-ink cursor-pointer"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(main)}
                        aria-label={`Delete ${main.title}`}
                        className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 p-0 text-danger hover:bg-danger-soft hover:text-danger cursor-pointer"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {isExpanded && (
                <div className="divide-y divide-line border-t border-line bg-surface-2">
                    {childrenList.length === 0 ? (
                        <div className="px-5 py-6 text-center text-xs text-subtle">
                            No services added under this category yet.
                        </div>
                    ) : (
                        childrenList.map((child) => {
                            const ChildIcon = capabilityIcon(child.icon);
                            return (
                                <div
                                    key={child.id}
                                    className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 hover:bg-surface-2 transition-colors"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-3">
                                        {child.image ? (
                                            <img
                                                src={child.image}
                                                alt={child.title}
                                                className="h-10 w-8 shrink-0 rounded-lg border border-line object-cover"
                                            />
                                        ) : (
                                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-primary">
                                                <ChildIcon size={16} />
                                            </span>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate text-sm font-semibold text-ink">
                                                    {child.title}
                                                </p>
                                                {!child.is_active && (
                                                    <Badge variant="outline" className="text-2xs">
                                                        Hidden
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="truncate text-xs text-subtle">
                                                {child.subtitle}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onEdit(child)}
                                            aria-label={`Edit ${child.title}`}
                                            className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 p-0 text-muted hover:bg-surface-3 hover:text-ink cursor-pointer"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDelete(child)}
                                            aria-label={`Delete ${child.title}`}
                                            className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 p-0 text-danger hover:bg-danger-soft hover:text-danger cursor-pointer"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </section>
    );
}
