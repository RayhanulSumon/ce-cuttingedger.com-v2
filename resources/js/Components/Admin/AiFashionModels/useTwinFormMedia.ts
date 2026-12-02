import React, { useEffect, useState } from 'react';
import {
    STUDIO_IMAGE_SPECS,
    StudioImageValidationResult,
    validateStudioImage,
} from '@/lib/studioImageValidation';
import type { AdminAiFashionModelItem, TwinFormMediaState, TwinPosePreset } from './types';

interface UseTwinFormMediaParams {
    defaultPoses: TwinPosePreset[];
    editingTwin: AdminAiFashionModelItem | null;
    setFormErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

export function useTwinFormMedia({
    defaultPoses,
    editingTwin,
    setFormErrors,
}: UseTwinFormMediaParams) {
    const [modelImageFile, setModelImageFile] = useState<File | null>(null);
    const [modelImagePreviewUrl, setModelImagePreviewUrl] = useState('');
    const [modelImageMeta, setModelImageMeta] = useState<StudioImageValidationResult | null>(null);
    const [sourceZipFile, setSourceZipFile] = useState<File | null>(null);
    const [removeSourceZip, setRemoveSourceZip] = useState(false);
    const [poses, setPoses] = useState<TwinPosePreset[]>(defaultPoses);
    const [poseFiles, setPoseFiles] = useState<Record<number, File | null>>({});
    const [poseMeta, setPoseMeta] = useState<Record<number, StudioImageValidationResult>>({});

    useEffect(() => {
        if (!modelImageFile) return;
        const objectUrl = URL.createObjectURL(modelImageFile);
        setModelImagePreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [modelImageFile]);

    const resetMedia = (previewUrl: string, nextPoses: TwinPosePreset[]) => {
        setModelImageFile(null);
        setModelImagePreviewUrl(previewUrl);
        setModelImageMeta(null);
        setSourceZipFile(null);
        setRemoveSourceZip(false);
        setPoses(nextPoses.map((p) => ({ ...p })));
        setPoseFiles({});
        setPoseMeta({});
    };

    const clearValidationMeta = () => {
        setModelImageMeta(null);
        setPoseMeta({});
    };

    const handleSourceZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (!file) return;
        if (!file.name.toLowerCase().endsWith('.zip')) {
            setFormErrors((prev) => ({ ...prev, source_zip: 'Raw package must be a .zip file.' }));
            return;
        }
        setSourceZipFile(file);
        setRemoveSourceZip(false);
        setFormErrors(({ source_zip: _, ...rest }) => rest);
    };

    const handleRemoveSourceZip = () => {
        setSourceZipFile(null);
        if (editingTwin?.hasSourceZip) setRemoveSourceZip(true);
    };

    const handleModelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (!file) return;
        const result = await validateStudioImage(file, STUDIO_IMAGE_SPECS.twinModel);
        if (!result.valid) {
            setFormErrors((prev) => ({
                ...prev,
                model_image: result.error ?? 'Invalid model image.',
            }));
            return;
        }
        setModelImageFile(file);
        setModelImageMeta(result);
        setFormErrors(({ model_image: _, ...rest }) => rest);
    };

    const handlePoseFileChange = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (!file) return;
        const result = await validateStudioImage(file, STUDIO_IMAGE_SPECS.twinPose);
        if (!result.valid) {
            setFormErrors((prev) => ({
                ...prev,
                [`pose_images.${idx}`]: result.error ?? 'Invalid pose image.',
            }));
            return;
        }
        setPoseFiles((prev) => ({ ...prev, [idx]: file }));
        setPoseMeta((prev) => ({ ...prev, [idx]: result }));
        setFormErrors((prev) => {
            const next = { ...prev };
            delete next[`pose_images.${idx}`];
            return next;
        });
    };

    const handlePoseFieldChange = (idx: number, field: keyof TwinPosePreset, val: string) => {
        setPoses((prev) => prev.map((pose, i) => (i === idx ? { ...pose, [field]: val } : pose)));
    };

    const media: TwinFormMediaState = {
        modelImageFile,
        modelImagePreviewUrl,
        modelImageMeta,
        sourceZipFile,
        removeSourceZip,
        poses,
        poseFiles,
        poseMeta,
    };

    return {
        media,
        resetMedia,
        clearValidationMeta,
        handleModelFileChange,
        handleSourceZipChange,
        handleRemoveSourceZip,
        handlePoseFileChange,
        handlePoseFieldChange,
    };
}
