import { useCallback, useEffect, useRef } from 'react';
import {
    clearOrderDraft,
    clearOrderDraftFiles,
    readOrderDraftFiles,
    writeOrderDraft,
    writeOrderDraftFiles,
} from '@/lib/orderDraft';
import { DRAFT_KEY, FILES_DRAFT_KEY } from './constants';
import type { TryOnOrderDraft } from './types';

interface UseTryOnOrderDraftParams {
    draftData: TryOnOrderDraft;
    modelFile: File | null;
    garmentTop: File | null;
    garmentBottom: File | null;
    garmentShoes: File | null;
    onHydrateModelFile: (file: File, previewUrl: string) => void;
    onHydrateTileFile: (key: string, file: File) => void;
}

export function useTryOnOrderDraft({
    draftData,
    modelFile,
    garmentTop,
    garmentBottom,
    garmentShoes,
    onHydrateModelFile,
    onHydrateTileFile,
}: UseTryOnOrderDraftParams) {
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
            modelFile?: File | null;
            garmentTop?: File | null;
            garmentBottom?: File | null;
            garmentShoes?: File | null;
        }>(FILES_DRAFT_KEY).then((saved) => {
            if (!active) return;
            if (saved?.modelFile instanceof File) {
                onHydrateModelFile(saved.modelFile, URL.createObjectURL(saved.modelFile));
            }
            if (saved?.garmentTop instanceof File) {
                onHydrateTileFile('top', saved.garmentTop);
            }
            if (saved?.garmentBottom instanceof File) {
                onHydrateTileFile('bottom', saved.garmentBottom);
            }
            if (saved?.garmentShoes instanceof File) {
                onHydrateTileFile('footwear', saved.garmentShoes);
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
        writeOrderDraftFiles(FILES_DRAFT_KEY, {
            modelFile,
            garmentTop,
            garmentBottom,
            garmentShoes,
        });
    }, [modelFile, garmentTop, garmentBottom, garmentShoes]);

    const clearDraft = useCallback(() => {
        clearOrderDraft(DRAFT_KEY);
        clearOrderDraftFiles(FILES_DRAFT_KEY);
    }, []);

    return { saveDraft, clearDraft };
}
