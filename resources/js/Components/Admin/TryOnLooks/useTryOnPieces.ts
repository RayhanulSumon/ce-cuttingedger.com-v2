import React, { useState } from 'react';
import { LookPiece } from '@/Components/Landing/TryOn/looks';
import {
    STUDIO_IMAGE_SPECS,
    StudioImageValidationResult,
    validateStudioImage,
} from '@/lib/studioImageValidation';
import { DEFAULT_NEW_PIECES, DEFAULT_NEW_PINS, shiftIndexMap } from './helpers';
import { ActivePieceState, Pin, TryOnLookFormErrors } from './types';

interface UseTryOnPiecesOptions {
    trackBlobUrl: (url: string) => string;
    revokeBlobUrl: (url?: string | null) => void;
    formErrors: TryOnLookFormErrors;
    setFormErrors: React.Dispatch<React.SetStateAction<TryOnLookFormErrors>>;
}

export function useTryOnPieces({
    trackBlobUrl,
    revokeBlobUrl,
    formErrors,
    setFormErrors,
}: UseTryOnPiecesOptions) {
    const [pieces, setPieces] = useState<LookPiece[]>([]);
    const [pieceFiles, setPieceFiles] = useState<Record<number, File | null>>({});
    const [piecePreviews, setPiecePreviews] = useState<Record<number, string>>({});
    const [pieceMeta, setPieceMeta] = useState<Record<number, StudioImageValidationResult>>({});
    const [pins, setPins] = useState<Pin[]>([]);
    const [activePinIndex, setActivePinIndex] = useState(0);

    const clearTransientPieceUploads = () => {
        setPieceFiles({});
        setPiecePreviews({});
        setPieceMeta({});
    };

    const resetToDefaultPieces = () => {
        clearTransientPieceUploads();
        setPieces(DEFAULT_NEW_PIECES.map((p) => ({ ...p })));
        setPins(DEFAULT_NEW_PINS.map((p) => ({ ...p })));
        setActivePinIndex(0);
    };

    const loadExistingPieces = (nextPieces: LookPiece[], nextPins: Pin[]) => {
        clearTransientPieceUploads();
        setPieces(nextPieces.map((p) => ({ ...p })));
        setPins(nextPins.map((p) => ({ ...p })));
        setActivePinIndex(0);
    };

    const handlePieceFileChange = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (!file) return;

        const result = await validateStudioImage(file, STUDIO_IMAGE_SPECS.tryOnPiece);
        if (!result.valid) {
            setFormErrors((prev) => ({
                ...prev,
                [`piece_images.${idx}`]: result.error ?? 'Invalid garment piece image.',
            }));
            return;
        }

        revokeBlobUrl(piecePreviews[idx]);
        const nextPreview = trackBlobUrl(URL.createObjectURL(file));

        setPieceFiles((prev) => ({ ...prev, [idx]: file }));
        setPiecePreviews((prev) => ({ ...prev, [idx]: nextPreview }));
        setPieceMeta((prev) => ({ ...prev, [idx]: result }));
        setFormErrors((prev) => {
            const next = { ...prev };
            delete next[`piece_images.${idx}`];
            return next;
        });
    };

    const handleClearPieceFile = (idx: number) => {
        revokeBlobUrl(piecePreviews[idx]);
        const omit = <T,>(prev: Record<number, T>) => {
            const next = { ...prev };
            delete next[idx];
            return next;
        };
        setPieceFiles(omit);
        setPiecePreviews(omit);
        setPieceMeta(omit);
    };

    const handleAddPiece = () => {
        const nextIndex = pieces.length;
        setPieces((prev) => [
            ...prev,
            { name: `Piece #${prev.length + 1}`, brand: 'Studio Label', image: '' },
        ]);
        setPins((prev) => [...prev, { left: 50, top: 50 }]);
        setActivePinIndex(nextIndex);
    };

    const handleRemovePiece = (idx: number) => {
        if (pieces.length <= 1) return;
        revokeBlobUrl(piecePreviews[idx]);
        setPieces((prev) => prev.filter((_, i) => i !== idx));
        setPins((prev) => prev.filter((_, i) => i !== idx));
        setPieceFiles((prev) => shiftIndexMap(prev, idx));
        setPiecePreviews((prev) => shiftIndexMap(prev, idx));
        setPieceMeta((prev) => shiftIndexMap(prev, idx));
        setFormErrors((prev) => {
            const next = { ...prev };
            delete next[`piece_images.${idx}`];
            return next;
        });
        setActivePinIndex((prev) =>
            prev === idx ? Math.max(0, idx - 1) : prev > idx ? prev - 1 : prev,
        );
    };

    const handlePieceFieldChange = (idx: number, field: keyof LookPiece, val: string) => {
        setPieces((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
    };

    const handlePinMove = (left: number, top: number) => {
        setPins((prev) => prev.map((pin, idx) => (idx === activePinIndex ? { left, top } : pin)));
    };

    const activePiece = pieces[activePinIndex] ?? pieces[0];
    const activePieceState: ActivePieceState = {
        piece: activePiece,
        pin: pins[activePinIndex] ?? { left: 50, top: 50 },
        file: pieceFiles[activePinIndex] ?? null,
        previewUrl: piecePreviews[activePinIndex] || activePiece?.image || '',
        meta: pieceMeta[activePinIndex] ?? null,
        error: formErrors[`piece_images.${activePinIndex}`],
    };

    return {
        pieces,
        pieceFiles,
        piecePreviews,
        pins,
        activePinIndex,
        setActivePinIndex,
        activePieceState,
        clearTransientPieceUploads,
        resetToDefaultPieces,
        loadExistingPieces,
        handlePieceFileChange,
        handleClearPieceFile,
        handleAddPiece,
        handleRemovePiece,
        handlePieceFieldChange,
        handlePinMove,
    };
}
