import { useCallback, useEffect, useRef } from 'react';
import {
    clearOrderDraft,
    clearOrderDraftFiles,
    readOrderDraftFiles,
    writeOrderDraft,
    writeOrderDraftFiles,
} from '@/lib/orderDraft';
import { DRAFT_KEY, FILES_DRAFT_KEY } from './constants';
import type { AiFashionModelOrderDraft } from './types';

interface UseAiFashionModelOrderDraftParams {
    draftData: AiFashionModelOrderDraft;
    poseFiles: Record<string, File[]>;
    customModelFile: File | null;
    onHydratePoseFiles: (files: Record<string, File[]>) => void;
    onHydrateCustomModel: (file: File, previewUrl: string) => void;
}

export function useAiFashionModelOrderDraft({
    draftData,
    poseFiles,
    customModelFile,
    onHydratePoseFiles,
    onHydrateCustomModel,
}: UseAiFashionModelOrderDraftParams) {
    const filesHydratedRef = useRef(false);

    const saveDraft = useCallback(() => {
        writeOrderDraft(DRAFT_KEY, draftData);
    }, [draftData]);

    useEffect(() => {
        saveDraft();
    }, [saveDraft]);

    useEffect(() => {
        let active = true;
        readOrderDraftFiles<{
            poseFiles?: Record<string, File[] | File>;
            customModelFile?: File | null;
        }>(FILES_DRAFT_KEY).then((saved) => {
            if (!active) return;
            if (saved?.poseFiles && typeof saved.poseFiles === 'object') {
                const validPoseFiles: Record<string, File[]> = {};
                Object.entries(saved.poseFiles).forEach(([pose, raw]) => {
                    const list = Array.isArray(raw) ? raw : [raw];
                    const clean = list.filter((f): f is File => f instanceof File);
                    if (clean.length > 0) {
                        validPoseFiles[pose] = clean;
                    }
                });
                if (Object.keys(validPoseFiles).length > 0) {
                    onHydratePoseFiles(validPoseFiles);
                }
            }
            if (saved?.customModelFile instanceof File) {
                onHydrateCustomModel(
                    saved.customModelFile,
                    URL.createObjectURL(saved.customModelFile)
                );
            }
            filesHydratedRef.current = true;
        });
        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!filesHydratedRef.current) return;
        writeOrderDraftFiles(FILES_DRAFT_KEY, { poseFiles, customModelFile });
    }, [poseFiles, customModelFile]);

    const clearDraft = useCallback(() => {
        clearOrderDraft(DRAFT_KEY);
        clearOrderDraftFiles(FILES_DRAFT_KEY);
    }, []);

    return { saveDraft, clearDraft };
}
