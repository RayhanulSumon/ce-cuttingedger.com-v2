import React, { useState } from 'react';
import {
    STUDIO_IMAGE_SPECS,
    StudioImageValidationResult,
    validateStudioImage,
} from '@/lib/studioImageValidation';
import { validateTryOnLookForm } from './helpers';
import {
    AdminTryOnLookItem,
    LookModalTab,
    SaveTryOnLookPayload,
    TryOnLookFormErrors,
} from './types';
import { useBlobUrls } from './useBlobUrls';
import { useTryOnPieces } from './useTryOnPieces';

interface UseTryOnLookFormOptions {
    looksCount: number;
    onSave: (
        editingLook: AdminTryOnLookItem | null,
        payload: SaveTryOnLookPayload,
        callbacks: { onSuccess: () => void; onError: (errors: TryOnLookFormErrors) => void },
    ) => void;
}

export function useTryOnLookForm({ looksCount, onSave }: UseTryOnLookFormOptions) {
    const { trackBlobUrl, revokeBlobUrl, revokeAllManagedBlobs } = useBlobUrls();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [lookModalTab, setLookModalTab] = useState<LookModalTab>('info');
    const [editingLook, setEditingLook] = useState<AdminTryOnLookItem | null>(null);
    const [formErrors, setFormErrors] = useState<TryOnLookFormErrors>({});

    const [modelName, setModelName] = useState('');
    const [sortOrder, setSortOrder] = useState(1);
    const [isFeaturedOnHome, setIsFeaturedOnHome] = useState(true);
    const [isActive, setIsActive] = useState(true);
    const [modelImageFile, setModelImageFile] = useState<File | null>(null);
    const [modelPreviewUrl, setModelPreviewUrl] = useState('');
    const [modelImageMeta, setModelImageMeta] = useState<StudioImageValidationResult | null>(null);

    const piecesApi = useTryOnPieces({
        trackBlobUrl,
        revokeBlobUrl,
        formErrors,
        setFormErrors,
    });

    const resetTransientState = () => {
        revokeAllManagedBlobs();
        piecesApi.clearTransientPieceUploads();
        setModelImageFile(null);
        setModelImageMeta(null);
        setFormErrors({});
    };

    const handleDialogOpenChange = (open: boolean) => {
        if (!open) resetTransientState();
        setIsDialogOpen(open);
    };

    const openCreateLook = () => {
        resetTransientState();
        setEditingLook(null);
        setLookModalTab('info');
        setModelName('');
        setSortOrder(looksCount + 1);
        setIsFeaturedOnHome(true);
        setIsActive(true);
        setModelPreviewUrl('');
        piecesApi.resetToDefaultPieces();
        setIsDialogOpen(true);
    };

    const openEditLook = (look: AdminTryOnLookItem) => {
        resetTransientState();
        setEditingLook(look);
        setLookModalTab('info');
        setModelName(look.modelName);
        setSortOrder(look.sortOrder ?? 1);
        setIsFeaturedOnHome(look.isFeaturedOnHome ?? true);
        setIsActive(look.isActive ?? true);
        setModelPreviewUrl(look.modelHiRes || look.model);
        piecesApi.loadExistingPieces(look.pieces, look.pins);
        setIsDialogOpen(true);
    };

    const handleModelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (!file) return;

        const result = await validateStudioImage(file, STUDIO_IMAGE_SPECS.tryOnModel);
        if (!result.valid) {
            setFormErrors((prev) => ({
                ...prev,
                model_image: result.error ?? 'Invalid model image.',
            }));
            return;
        }

        revokeBlobUrl(modelPreviewUrl);
        setModelImageFile(file);
        setModelPreviewUrl(trackBlobUrl(URL.createObjectURL(file)));
        setModelImageMeta(result);
        setFormErrors((prev) => {
            if (!prev.model_image) return prev;
            const { model_image: _, ...rest } = prev;
            return rest;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});

        const failure = validateTryOnLookForm(modelName, editingLook, modelImageFile, piecesApi.pieces);
        if (failure) {
            setLookModalTab(failure.tab);
            if (failure.activePinIndex !== undefined) {
                piecesApi.setActivePinIndex(failure.activePinIndex);
            }
            setFormErrors(failure.errors);
            return;
        }

        const validPieceFiles: Record<string, File> = {};
        Object.entries(piecesApi.pieceFiles).forEach(([k, file]) => {
            if (file instanceof File) validPieceFiles[k] = file;
        });

        onSave(
            editingLook,
            {
                model_name: modelName,
                sort_order: sortOrder,
                is_featured_on_home: isFeaturedOnHome,
                is_active: isActive,
                model_image: modelImageFile,
                pieces: piecesApi.pieces,
                piece_images: validPieceFiles,
                pins: piecesApi.pins,
            },
            {
                onSuccess: () => handleDialogOpenChange(false),
                onError: (errors) => {
                    setFormErrors(errors);
                    if (errors.model_name || errors.model_image) setLookModalTab('info');
                    else if (Object.keys(errors).length > 0) setLookModalTab('pins');
                },
            },
        );
    };

    const bannerErrors = Object.entries(formErrors)
        .filter(([key, msg]) => {
            if (!msg) return false;
            if (lookModalTab === 'info' && key === 'model_image') return false;
            if (lookModalTab === 'pins' && key === `piece_images.${piecesApi.activePinIndex}`) return false;
            return true;
        })
        .map(([, msg]) => msg);

    return {
        isDialogOpen, lookModalTab, setLookModalTab, editingLook, formErrors, bannerErrors,
        modelName, setModelName, sortOrder, setSortOrder, isFeaturedOnHome, setIsFeaturedOnHome,
        modelImageFile, modelPreviewUrl, modelImageMeta,
        ...piecesApi,
        handleDialogOpenChange, openCreateLook, openEditLook, handleModelFileChange, handleSubmit,
    };
}

export type TryOnLookFormController = ReturnType<typeof useTryOnLookForm>;
