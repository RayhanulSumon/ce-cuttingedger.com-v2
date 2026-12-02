import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { StudioImageValidationResult } from '@/lib/studioImageValidation';

interface ImageValidationBadgeProps {
    meta: StudioImageValidationResult | null;
}

export function ImageValidationBadge({ meta }: ImageValidationBadgeProps) {
    if (!meta?.valid) {
        return null;
    }

    return (
        <p
            className={`flex items-center gap-1.5 text-2xs font-medium ${
                meta.warning ? 'text-warning' : 'text-success'
            }`}
        >
            {meta.warning ? (
                <>
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>
                        {meta.width}×{meta.height} px · {meta.warning}
                    </span>
                </>
            ) : (
                <>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                        {meta.width}×{meta.height} px · Transparent
                    </span>
                </>
            )}
        </p>
    );
}
