import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { isClientUser, isVerifiedClient } from '@/Components/Common/OrderAuthNotice';
import { consumeAuthReturn, currentRedirectUrl, markAuthReturn, readOrderDraft } from '@/lib/orderDraft';
import { AI_FASHION_MODELS, type AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import { DEFAULT_STUDIO_BACKGROUND, type StudioBackgroundValue } from '../StudioBackgroundSelector';
import { DEFAULT_ATTRIBUTES, DRAFT_KEY } from './constants';
import { extractPoseErrors, findInitialTwin, formatOrderAttributes, resolveReferenceError } from './helpers';
import { useAiFashionModelOrderDraft } from './useAiFashionModelOrderDraft';
import { usePoseFilesState } from './usePoseFilesState';
import type {
    AiFashionModelOrderConfiguratorProps,
    AiFashionModelOrderDraft,
    AttrValuesMap,
    OrderMode,
    OrderPageProps,
} from './types';

export function useAiFashionModelOrder({
    aiFashionModels,
    attributes,
    initialMode = 'custom',
    initialTwinSlug = '',
    initialReference = '',
    embedded = false,
    mode: controlledMode,
    onModeChange,
    onActiveTwinChange,
    externalSelectedTwin,
}: AiFashionModelOrderConfiguratorProps) {
    const { auth, flash, errors } = usePage<OrderPageProps>().props;
    const clientUser = isClientUser(auth?.user) ? (auth?.user ?? null) : null;
    const twins = aiFashionModels && aiFashionModels.length > 0 ? aiFashionModels : AI_FASHION_MODELS;
    const twinAttributes = attributes && attributes.length > 0 ? attributes : DEFAULT_ATTRIBUTES;

    const initialTwin = useMemo(
        () => findInitialTwin(twins, initialTwinSlug, initialReference, initialMode),
        [initialTwinSlug, initialReference, initialMode, twins]
    );
    const initialDraft = useMemo(() => readOrderDraft<AiFashionModelOrderDraft>(DRAFT_KEY), []);
    const hasExplicitTwin = Boolean((initialTwinSlug.trim() || initialReference.trim()) && initialTwin);
    const draftHasTwin =
        initialDraft?.selectedTwinId !== undefined &&
        (initialDraft.selectedTwinId !== null || (initialDraft.selectedTwinIndex ?? null) !== null);

    const [internalMode, setInternalMode] = useState<OrderMode>(
        embedded ? 'custom' : initialMode === 'custom' ? 'custom' : (initialDraft?.mode ?? initialMode)
    );
    const mode = embedded ? 'custom' : (controlledMode ?? internalMode);
    const setMode = useCallback(
        (next: OrderMode) => {
            setInternalMode(next);
            onModeChange?.(next);
        },
        [onModeChange]
    );

    const [selectedTwinId, setSelectedTwinId] = useState<number | null>(
        hasExplicitTwin
            ? (initialTwin?.id ?? null)
            : initialDraft?.selectedTwinId !== undefined
              ? initialDraft.selectedTwinId
              : (initialTwin?.id ?? null)
    );
    const [selectedTwinIndex, setSelectedTwinIndex] = useState<number | null>(
        hasExplicitTwin
            ? (initialTwin?.index ?? null)
            : initialDraft?.selectedTwinIndex !== undefined
              ? initialDraft.selectedTwinIndex
              : initialTwin
                ? initialTwin.index
                : null
    );
    const [showStudioModels, setShowStudioModels] = useState<boolean>(
        hasExplicitTwin ? true : initialDraft?.selectedTwinId !== undefined ? draftHasTwin : Boolean(initialTwin)
    );
    const [isPickingStudioModel, setIsPickingStudioModel] = useState<boolean>(
        !hasExplicitTwin && !draftHasTwin && !initialTwin
    );

    const poseState = usePoseFilesState(initialDraft?.selectedPoses);
    const [attrValues, setAttrValues] = useState<AttrValuesMap>(initialDraft?.attrValues ?? {});
    const [studioBackground, setStudioBackground] = useState<StudioBackgroundValue>(
        () => initialDraft?.studioBackground ?? DEFAULT_STUDIO_BACKGROUND
    );
    const [facePhotoError, setFacePhotoError] = useState<string | null>(null);
    const [name, setName] = useState(initialDraft?.name || clientUser?.name || '');
    const [email, setEmail] = useState(initialDraft?.email || clientUser?.email || '');
    const [company, setCompany] = useState(initialDraft?.company || clientUser?.company || '');
    const [phone, setPhone] = useState(initialDraft?.phone || clientUser?.phone || '');
    const [cloudLink, setCloudLink] = useState(initialDraft?.cloudLink ?? '');
    const [instructions, setInstructions] = useState(initialDraft?.instructions ?? '');
    const [customModelFile, setCustomModelFile] = useState<File | null>(null);
    const [customModelPreview, setCustomModelPreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(flash?.success ?? null);

    const customModelInputRef = useRef<HTMLInputElement | null>(null);
    const submitCardRef = useRef<HTMLDivElement | null>(null);
    const poseSectionRef = useRef<HTMLDivElement | null>(null);
    const step1Ref = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (externalSelectedTwin) {
            setMode('custom');
            setShowStudioModels(true);
            setSelectedTwinId(externalSelectedTwin.id ?? null);
            setSelectedTwinIndex(externalSelectedTwin.index);
            setIsPickingStudioModel(false);
        }
    }, [externalSelectedTwin, setMode]);

    const activeTwin = useMemo(() => {
        if (selectedTwinId !== null) {
            const byId = twins.find((t) => t.id === selectedTwinId);
            if (byId) return byId;
        }
        return selectedTwinIndex !== null
            ? (twins.find((t) => t.index === selectedTwinIndex) ?? null)
            : null;
    }, [selectedTwinId, selectedTwinIndex, twins]);

    useEffect(() => {
        onActiveTwinChange?.(activeTwin);
    }, [activeTwin, onActiveTwinChange]);

    useEffect(() => {
        if (mode !== 'custom' && (!activeTwin || activeTwin.isCopyrightSold)) {
            const firstAvailable = twins.find((t) => !t.isCopyrightSold) ?? twins[0] ?? null;
            if (firstAvailable) {
                setSelectedTwinId(firstAvailable.id ?? null);
                setSelectedTwinIndex(firstAvailable.index);
            }
        }
    }, [mode, activeTwin, twins]);

    useEffect(() => {
        if (flash?.success) {
            setSuccessMessage(flash.success);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [flash?.success]);

    useEffect(() => {
        if (!embedded && isVerifiedClient(clientUser) && consumeAuthReturn()) {
            requestAnimationFrame(() => {
                submitCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }
    }, [embedded, clientUser?.email_verified_at]);

    const draftData = useMemo<AiFashionModelOrderDraft>(
        () => ({
            mode, selectedTwinId, selectedTwinIndex, attrValues, studioBackground,
            selectedPoses: poseState.selectedPoses, name, email, company, phone, cloudLink, instructions,
        }),
        [
            mode, selectedTwinId, selectedTwinIndex, attrValues, studioBackground,
            poseState.selectedPoses, name, email, company, phone, cloudLink, instructions,
        ]
    );

    const { saveDraft, clearDraft } = useAiFashionModelOrderDraft({
        draftData,
        poseFiles: poseState.poseFiles,
        customModelFile,
        onHydratePoseFiles: poseState.setPoseFiles,
        onHydrateCustomModel: (file, previewUrl) => {
            setCustomModelFile(file);
            setCustomModelPreview(previewUrl);
        },
    });

    const handleSelectTwin = (twin: AiFashionModel | null) => {
        setSelectedTwinId(twin?.id ?? null);
        setSelectedTwinIndex(twin ? twin.index : null);
    };

    const handleCustomModelSelected = (picked: File | null) => {
        poseState.setReferenceError(null);
        setFacePhotoError(null);
        setCustomModelFile(picked);
        setCustomModelPreview(picked ? URL.createObjectURL(picked) : null);
    };

    const handleRemoveCustomModel = () => {
        setCustomModelFile(null);
        setCustomModelPreview(null);
        if (customModelInputRef.current) customModelInputRef.current.value = '';
    };

    const showTraitsStep = mode === 'custom' && !showStudioModels;
    const resolvedFacePhotoError = facePhotoError || errors?.custom_model_file || null;
    const resolvedReferenceError = useMemo(
        () => resolveReferenceError(poseState.referenceError, errors),
        [poseState.referenceError, errors]
    );
    const poseErrors = useMemo(() => extractPoseErrors(errors), [errors]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (mode === 'custom' && !showStudioModels && !customModelFile) {
            setFacePhotoError("Face & likeness photo is required. Please upload your model's photo in Step 01.");
            step1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        if (mode === 'custom' && showStudioModels && !activeTwin) {
            poseState.setReferenceError('Please select a studio model to proceed.');
            step1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        if (poseState.selectedPoses.length === 0) {
            poseState.setReferenceError('Please upload a reference photo or select at least one pose.');
            poseSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        if (mode === 'custom' && !showStudioModels) {
            const missing = poseState.selectedPoses.filter((p) => (poseState.poseFiles[p]?.length ?? 0) === 0);
            if (missing.length > 0) {
                poseState.setReferenceError(`Please upload a reference photo for: ${missing.join(', ')}`);
                poseSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
        }
        if (!clientUser) {
            saveDraft();
            markAuthReturn();
            router.visit(`/login?redirect=${encodeURIComponent(currentRedirectUrl('/ai-fashion-models/order'))}`);
            return;
        }
        if (!isVerifiedClient(clientUser)) {
            saveDraft();
            markAuthReturn();
            router.visit('/verify-email');
            return;
        }

        setIsSubmitting(true);
        poseState.setReferenceError(null);
        setFacePhotoError(null);

        const formattedAttributes = formatOrderAttributes(twinAttributes, attrValues, showTraitsStep, mode, studioBackground);
        const poseReferencesPayload: Record<string, File[]> = {};
        poseState.uploadedPoseEntries.forEach(([pose, files]) => {
            poseReferencesPayload[pose] = files;
        });

        router.post(
            '/ai-fashion-models/order',
            {
                mode,
                ai_fashion_model_id: showStudioModels || mode !== 'custom' ? (activeTwin?.id ?? null) : null,
                reference_twin_name:
                    showStudioModels && activeTwin
                        ? activeTwin.name
                        : customModelFile ? 'Client Uploaded Model' : 'Use My Model',
                name, email, company, phone,
                attributes: formattedAttributes,
                selected_poses: poseState.selectedPoses,
                custom_model_file: customModelFile,
                pose_references: poseReferencesPayload,
                cloud_link: cloudLink,
                instructions,
                attachments: [],
                submission_page_url: typeof window !== 'undefined' ? window.location.href : '',
            },
            {
                forceFormData: true,
                preserveScroll: embedded,
                onSuccess: () => {
                    setAttrValues({});
                    poseState.resetPoses();
                    setCloudLink('');
                    setInstructions('');
                    handleRemoveCustomModel();
                    setStudioBackground(DEFAULT_STUDIO_BACKGROUND);
                    clearDraft();
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    return {
        auth, errors, clientUser, twins, twinAttributes, mode, activeTwin,
        showStudioModels, setShowStudioModels, isPickingStudioModel, setIsPickingStudioModel,
        attrValues, setAttrValues, studioBackground, setStudioBackground,
        ...poseState, poseErrors, resolvedFacePhotoError, resolvedReferenceError,
        name, setName, email, setEmail, company, setCompany, phone, setPhone,
        cloudLink, setCloudLink, instructions, setInstructions,
        customModelFile, customModelPreview, isSubmitting, successMessage, setSuccessMessage,
        showTraitsStep, customModelInputRef, submitCardRef, poseSectionRef, step1Ref,
        saveDraft, handleSelectTwin, handleCustomModelSelected, handleRemoveCustomModel, handleSubmit,
    };
}
