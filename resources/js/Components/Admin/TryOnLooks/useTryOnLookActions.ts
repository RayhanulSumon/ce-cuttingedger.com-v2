import { useState } from 'react';
import { router } from '@inertiajs/react';
import { AdminTryOnLookItem, SaveTryOnLookPayload, TryOnLookFormErrors } from './types';

interface SaveCallbacks {
    onSuccess: () => void;
    onError: (errors: TryOnLookFormErrors) => void;
}

export function useTryOnLookActions() {
    const [isSaving, setIsSaving] = useState(false);

    const saveLook = (
        editingLook: AdminTryOnLookItem | null,
        payload: SaveTryOnLookPayload,
        callbacks: SaveCallbacks,
    ) => {
        setIsSaving(true);

        const url = editingLook?.id
            ? `/admin/try-on-looks/${editingLook.id}`
            : '/admin/try-on-looks';

        router.post(
            url,
            {
                model_name: payload.model_name,
                sort_order: payload.sort_order,
                is_featured_on_home: payload.is_featured_on_home,
                is_active: payload.is_active,
                model_image: payload.model_image,
                pieces: payload.pieces.map((piece) => ({
                    name: piece.name,
                    brand: piece.brand,
                    image: piece.image,
                    ...(piece.tag !== undefined ? { tag: piece.tag } : {}),
                })),
                piece_images: payload.piece_images,
                pins: payload.pins.map((pin) => ({
                    left: pin.left,
                    top: pin.top,
                })),
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => callbacks.onSuccess(),
                onError: (errors) => {
                    const flatErrors: TryOnLookFormErrors = {};
                    Object.entries(errors).forEach(([k, v]) => {
                        if (typeof v === 'string') {
                            flatErrors[k] = v;
                        }
                    });
                    callbacks.onError(flatErrors);
                },
                onFinish: () => setIsSaving(false),
            },
        );
    };

    const deleteLook = (look: AdminTryOnLookItem) => {
        if (!look.id) return;
        if (!window.confirm(`Delete Virtual Try-On Look "${look.modelName}"?`)) {
            return;
        }
        router.delete(`/admin/try-on-looks/${look.id}`, { preserveScroll: true });
    };

    return { isSaving, saveLook, deleteLook };
}
