import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    buildTwinSubmitPayload,
    createInitialTwinFormValues,
    extractSubmitErrors,
    twinToFormValues,
} from './twinFormHelpers';
import { useTwinFormMedia } from './useTwinFormMedia';
import type {
    AdminAiFashionModelItem,
    TwinFormValues,
    TwinModalTab,
    TwinPosePreset,
} from './types';

export function useAiFashionModelForm(twinsCount: number, defaultPoses: TwinPosePreset[]) {
    const [isOpen, setIsOpen] = useState(false);
    const [modalTab, setModalTab] = useState<TwinModalTab>('basic');
    const [editingTwin, setEditingTwin] = useState<AdminAiFashionModelItem | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [values, setValues] = useState<TwinFormValues>(() => createInitialTwinFormValues(1));

    const {
        media,
        resetMedia,
        clearValidationMeta,
        handleModelFileChange,
        handleSourceZipChange,
        handleRemoveSourceZip,
        handlePoseFileChange,
        handlePoseFieldChange,
    } = useTwinFormMedia({ defaultPoses, editingTwin, setFormErrors });

    const updateField = <K extends keyof TwinFormValues>(key: K, value: TwinFormValues[K]) => {
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    const openCreate = () => {
        setEditingTwin(null);
        setModalTab('basic');
        setFormErrors({});
        setValues(createInitialTwinFormValues(twinsCount + 1));
        resetMedia('', defaultPoses);
        setIsOpen(true);
    };

    const openEdit = (twin: AdminAiFashionModelItem) => {
        setEditingTwin(twin);
        setModalTab('basic');
        setFormErrors({});
        setValues(twinToFormValues(twin));
        const initialPoses = twin.poses && twin.poses.length > 0 ? twin.poses : defaultPoses;
        resetMedia(twin.hiResImage || twin.runwayImage || '', initialPoses);
        setIsOpen(true);
    };

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            setFormErrors({});
            clearValidationMeta();
        }
        setIsOpen(open);
    };

    const handleUpcomingToggle = (checked: boolean) => {
        setValues((prev) => {
            if (checked) {
                return {
                    ...prev,
                    isUpcomingModel: true,
                    archetype: 'Upcoming',
                    presetPrice: 'Upcoming',
                    isFeaturedOnHome: false,
                    isCopyrightSold: false,
                };
            }
            return {
                ...prev,
                isUpcomingModel: false,
                archetype:
                    prev.archetype.trim().toLowerCase() === 'upcoming' ? 'Female' : prev.archetype,
                presetPrice:
                    prev.presetPrice.trim().toLowerCase() === 'upcoming' ? '$149' : prev.presetPrice,
            };
        });
        if (checked) setModalTab('basic');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});
        if (!values.name.trim()) {
            setModalTab('basic');
            setFormErrors({ name: 'Please enter a model name in Basic Info.' });
            return;
        }
        if (!values.isUpcomingModel && !values.description.trim()) {
            setModalTab('basic');
            setFormErrors({ description: 'Please enter a short description in Basic Info.' });
            return;
        }
        setIsSaving(true);
        const url = editingTwin?.id
            ? `/admin/ai-fashion-models/${editingTwin.id}`
            : '/admin/ai-fashion-models';
        const payload = buildTwinSubmitPayload(values, {
            modelImageFile: media.modelImageFile,
            sourceZipFile: media.sourceZipFile,
            removeSourceZip: media.removeSourceZip,
            poses: media.poses,
            defaultPoses,
            poseFiles: media.poseFiles,
        });
        router.post(url, payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setIsOpen(false),
            onError: (errors) => {
                const { flatErrors, targetTab } = extractSubmitErrors(
                    errors,
                    values.isUpcomingModel,
                );
                setFormErrors(flatErrors);
                if (targetTab) setModalTab(targetTab);
            },
            onFinish: () => setIsSaving(false),
        });
    };

    return {
        isOpen,
        modalTab,
        setModalTab,
        editingTwin,
        isSaving,
        formErrors,
        values,
        media,
        openCreate,
        openEdit,
        handleOpenChange,
        updateField,
        handleUpcomingToggle,
        handleModelFileChange,
        handleSourceZipChange,
        handleRemoveSourceZip,
        handlePoseFileChange,
        handlePoseFieldChange,
        handleSubmit,
    };
}
