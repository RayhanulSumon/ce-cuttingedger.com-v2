import React from 'react';
import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { Button } from '@/Components/ui/button';

export interface PageHeaderProps {
    title: string;
    description?: string;
    badge?: string;
    eyebrow?: string;
    actionLabel?: string;
    actionHref?: string;
    onActionClick?: () => void;
    createLabel?: string;
    onCreate?: () => void;
    children?: React.ReactNode;
}

/** Shared page header used across both Admin and Client workspaces. */
export function PageHeader({
    title,
    description,
    badge,
    eyebrow,
    actionLabel,
    actionHref,
    onActionClick,
    createLabel,
    onCreate,
    children,
}: PageHeaderProps) {
    const finalActionLabel = actionLabel || createLabel;
    const finalActionClick = onActionClick || onCreate;

    return (
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:mb-8 sm:flex-row sm:items-end sm:pb-8">
            <div className="space-y-1">
                {eyebrow && <div className="text-xs font-bold uppercase tracking-widest text-primary">{eyebrow}</div>}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
                    {badge && (
                        <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                            {badge}
                        </span>
                    )}
                </div>
                {description && <p className="text-sm text-muted">{description}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {children}

                {finalActionLabel &&
                    (actionHref ? (
                        <Link href={actionHref}>
                            <Button className="gap-2 bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary-hover">
                                <Plus className="h-4 w-4" />
                                <span>{finalActionLabel}</span>
                            </Button>
                        </Link>
                    ) : (
                        <Button
                            onClick={finalActionClick}
                            className="cursor-pointer gap-2 bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary-hover"
                        >
                            <Plus className="h-4 w-4" />
                            <span>{finalActionLabel}</span>
                        </Button>
                    ))}
            </div>
        </div>
    );
}
