import React, { useCallback, useEffect, useRef, useState } from "react";
import { route } from "ziggy-js";

interface UploadCoverResponse {
    success?: boolean;
    url?: string;
    filename?: string;
    message?: string;
    errors?: { image?: string[] };
}

interface UseCoverImageUploadOptions {
    coverImage: string;
    onCoverImageChange: (url: string) => void;
}

function getCsrfToken(): string {
    const meta = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;
    if (meta?.content) return meta.content;
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
}

async function uploadCoverRequest(file: File): Promise<UploadCoverResponse> {
    const formData = new FormData();
    formData.append("image", file);
    const csrfToken = getCsrfToken();
    const headers: Record<string, string> = {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
        ...(csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {}),
    };

    const response = await fetch(route("admin.blogs.upload-cover"), {
        method: "POST",
        headers,
        body: formData,
    });

    if (!response.ok) {
        const errJson: UploadCoverResponse | null = await response.json().catch(() => null);
        throw new Error(
            errJson?.errors?.image?.[0] ||
                errJson?.message ||
                `Upload failed with status ${response.status}`
        );
    }

    return response.json();
}

export function useCoverImageUpload({
    coverImage,
    onCoverImageChange,
}: UseCoverImageUploadOptions) {
    const [imagePreviewError, setImagePreviewError] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        setImagePreviewError(false);
    }, [coverImage]);

    const handleFileUpload = useCallback(
        async (file: File) => {
            if (!file) return;
            if (!file.type.startsWith("image/")) {
                setUploadError("Only image files (JPG, PNG, WEBP, AVIF, GIF) are allowed.");
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                setUploadError("Image size exceeds 10MB limit.");
                return;
            }

            setIsUploading(true);
            setUploadError(null);
            setImagePreviewError(false);

            try {
                const resData = await uploadCoverRequest(file);
                if (resData.success && resData.url) {
                    onCoverImageChange(resData.url);
                    setUploadedFileName(resData.filename || file.name);
                    setUploadError(null);
                } else {
                    throw new Error("Invalid response received from server.");
                }
            } catch (err: unknown) {
                console.error("Cover image upload failed:", err);
                setUploadError(
                    err instanceof Error
                        ? err.message
                        : "Failed to upload image. Please try again or paste a URL."
                );
            } finally {
                setIsUploading(false);
                if (fileInputRef.current) fileInputRef.current.value = "";
            }
        },
        [onCoverImageChange]
    );

    const handleRemoveImage = useCallback(() => {
        onCoverImageChange("");
        setUploadedFileName(null);
    }, [onCoverImageChange]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
            if (e.dataTransfer.files?.[0]) {
                handleFileUpload(e.dataTransfer.files[0]);
            }
        },
        [handleFileUpload]
    );

    const triggerFilePicker = useCallback(() => {
        if (!isUploading) fileInputRef.current?.click();
    }, [isUploading]);

    return {
        fileInputRef, imagePreviewError, setImagePreviewError,
        isUploading, uploadError, clearUploadError: () => setUploadError(null),
        isDragging, uploadedFileName, handleFileUpload, handleRemoveImage,
        handleDragOver, handleDragLeave, handleDrop, triggerFilePicker,
    };
}
