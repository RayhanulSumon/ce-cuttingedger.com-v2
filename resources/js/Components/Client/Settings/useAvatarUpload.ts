import React, { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { ACCEPTED_AVATAR_TYPES, MAX_AVATAR_BYTES } from './types';

export function useAvatarUpload() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [avatarRemoving, setAvatarRemoving] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const clearPreview = () => {
        setPreviewUrl((current) => {
            if (current) {
                URL.revokeObjectURL(current);
            }
            return null;
        });
    };

    const uploadAvatarFile = (file: File) => {
        setAvatarError(null);

        if (!ACCEPTED_AVATAR_TYPES.includes(file.type)) {
            setAvatarError('Please choose a JPG, PNG, or WebP image file.');
            return;
        }

        if (file.size > MAX_AVATAR_BYTES) {
            setAvatarError('Image size must be 4 MB or smaller.');
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl((previous) => {
            if (previous) {
                URL.revokeObjectURL(previous);
            }
            return objectUrl;
        });

        router.post(
            route('client.portal.avatar', undefined, false),
            { avatar: file },
            {
                forceFormData: true,
                preserveScroll: true,
                preserveState: true,
                only: ['auth', 'flash'],
                onStart: () => setAvatarUploading(true),
                onError: (errors) => {
                    clearPreview();
                    setAvatarError(errors.avatar || 'Unable to upload profile picture.');
                },
                onSuccess: () => {
                    clearPreview();
                    setAvatarError(null);
                },
                onFinish: () => {
                    setAvatarUploading(false);
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                },
            }
        );
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            uploadAvatarFile(file);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        if (avatarUploading || avatarRemoving) {
            return;
        }
        const file = event.dataTransfer.files?.[0];
        if (file) {
            uploadAvatarFile(file);
        }
    };

    const handleRemoveAvatar = () => {
        setAvatarError(null);
        router.delete(route('client.portal.avatar.destroy', undefined, false), {
            preserveScroll: true,
            preserveState: true,
            only: ['auth', 'flash'],
            onStart: () => setAvatarRemoving(true),
            onSuccess: () => clearPreview(),
            onError: () => setAvatarError('Unable to remove profile picture right now.'),
            onFinish: () => setAvatarRemoving(false),
        });
    };

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    return {
        fileInputRef,
        previewUrl,
        avatarUploading,
        avatarRemoving,
        avatarBusy: avatarUploading || avatarRemoving,
        avatarError,
        isDragging,
        handleFileChange,
        handleDragOver,
        handleDragLeave,
        handleDrop,
        handleRemoveAvatar,
        openFilePicker,
    };
}
