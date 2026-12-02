import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeftRight,
    ArrowRight,
    Check,
    ChevronDown,
    Coins,
    FileUp,
    ImagePlus,
    Loader2,
    SlidersHorizontal,
    Trash2,
    UserCheck,
    UserPlus,
} from 'lucide-react';
import { isClientUser, isVerifiedClient, OrderAuthNotice } from '@/Components/Common/OrderAuthNotice';
import { OrderSuccessCard } from '@/Components/Common/OrderSuccessCard';
import {
    clearOrderDraft,
    clearOrderDraftFiles,
    consumeAuthReturn,
    currentRedirectUrl,
    markAuthReturn,
    readOrderDraft,
    readOrderDraftFiles,
    writeOrderDraft,
    writeOrderDraftFiles,
} from '@/lib/orderDraft';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import { getShortPoseName } from '@/Components/Landing/AiFashionModels/TwinPoseStage';
import {
    AI_FASHION_MODELS,
    AiFashionModelAttributeItem,
    AiFashionModel,
} from '@/Components/Landing/AiFashionModels/twins';
import {
    CREDITS_PER_POSE,
    DEFAULT_POSES,
    AiFashionModelPoseReferenceSection,
    getPoseCreditCost,
    getPoseShotCount,
} from './AiFashionModelPoseReferenceSection';
import {
    DEFAULT_STUDIO_BACKGROUND,
    StudioBackgroundSelector,
    StudioBackgroundValue,
} from './StudioBackgroundSelector';

export const TWIN_STAGE_BACKGROUND =
    'linear-gradient(90deg, var(--color-page) 0%, var(--color-surface-2) 55%, var(--color-surface) 100%)';

const DEFAULT_ATTRIBUTES: AiFashionModelAttributeItem[] = [
    {
        id: 1,
        name: 'Height',
        slug: 'height',
        inputType: 'unit_input',
        options: ['ft', 'in'],
        allowCustom: false,
        customLabel: 'Custom',
        placeholder: 'Enter height (e.g. 5\'9" or 69)',
        isRequired: true,
        isActive: true,
        sortOrder: 1,
    },
    {
        id: 2,
        name: 'Body Structure',
        slug: 'body_structure',
        inputType: 'select',
        options: ['Slim', 'Toned', 'Curvy', 'Plus Size'],
        allowCustom: true,
        customLabel: 'Other',
        placeholder: 'Describe custom body structure...',
        isRequired: true,
        isActive: true,
        sortOrder: 2,
    },
    {
        id: 3,
        name: 'Skin Tone',
        slug: 'skin_tone',
        inputType: 'select',
        options: ['Fair', 'Blonde', 'Brown', 'White', 'Dark'],
        allowCustom: true,
        customLabel: 'Custom',
        placeholder: 'Describe custom skin tone or undertone...',
        isRequired: true,
        isActive: true,
        sortOrder: 3,
    },
    {
        id: 4,
        name: 'Body Measurement',
        slug: 'body_measurement',
        inputType: 'multi_input',
        options: ['Shoulder', 'Chest', 'Hip'],
        allowCustom: false,
        customLabel: 'Custom',
        placeholder: 'in / cm',
        isRequired: false,
        isActive: true,
        sortOrder: 4,
    },
    {
        id: 5,
        name: 'Forehead',
        slug: 'forehead',
        inputType: 'select',
        options: ['Triangle', 'Round', 'Square', 'Diamond'],
        allowCustom: true,
        customLabel: 'Custom',
        placeholder: 'Describe custom forehead shape...',
        isRequired: false,
        isActive: true,
        sortOrder: 5,
    },
    {
        id: 6,
        name: 'Eye Shapes',
        slug: 'eye_shapes',
        inputType: 'select',
        options: ['Round', 'Almond', 'Upturned', 'Hooded'],
        allowCustom: true,
        customLabel: 'Custom',
        placeholder: 'Describe custom eye shape...',
        isRequired: false,
        isActive: true,
        sortOrder: 6,
    },
    {
        id: 7,
        name: 'Lip',
        slug: 'lip',
        inputType: 'select',
        options: ['Wide', 'Thin', 'Round', 'Full'],
        allowCustom: true,
        customLabel: 'Custom',
        placeholder: 'Describe custom lip shape...',
        isRequired: false,
        isActive: true,
        sortOrder: 7,
    },
];

export interface AiFashionModelOrderConfiguratorProps {
    aiFashionModels?: AiFashionModel[];
    attributes?: AiFashionModelAttributeItem[];
    initialMode?: 'custom' | 'preset' | 'lifetime';
    initialTwinSlug?: string;
    initialReference?: string;
    /** True when rendered inside the Client Portal layout instead of the public frontend page. */
    embedded?: boolean;
    /** Optional controlled mode setter when the parent header renders mode tabs. */
    mode?: 'custom' | 'preset' | 'lifetime';
    onModeChange?: (mode: 'custom' | 'preset' | 'lifetime') => void;
    /** Optional callback reporting the currently selected twin to a parent header. */
    onActiveTwinChange?: (twin: AiFashionModel | null) => void;
    /** Optional externally selected twin (e.g. chosen from the in-portal Studio Twins modal). */
    externalSelectedTwin?: AiFashionModel | null;
    /** Optional callback to open the Buy Credits modal from Order Summary. */
    onBuyCredits?: () => void;
}

/**
 * Shared Customize Your AI fashion model & Licensing configurator component.
 * Rendered identically on both the public frontend (/ai-fashion-models/order)
 * and inside the Client Portal (/portal/capabilities/ai-fashion-models).
 */
export function AiFashionModelOrderConfigurator({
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
    onBuyCredits,
}: AiFashionModelOrderConfiguratorProps) {
    const { auth, flash, errors } = usePage<{
        auth?: {
            user?: {
                name: string;
                email: string;
                company?: string | null;
                phone?: string | null;
                email_verified_at?: string | null;
                role?: string | null;
            } | null;
        };
        flash?: { success?: string; error?: string };
        errors?: Record<string, string>;
    }>().props;
    const clientUser = isClientUser(auth?.user) ? (auth?.user ?? null) : null;

    const twins = aiFashionModels && aiFashionModels.length > 0 ? aiFashionModels : AI_FASHION_MODELS;
    const twinAttributes = attributes && attributes.length > 0 ? attributes : DEFAULT_ATTRIBUTES;

    const initialTwin = useMemo(() => {
        const needle = (initialTwinSlug || initialReference).trim().toLowerCase();
        if (!needle) {
            return initialMode === 'custom'
                ? null
                : (twins.find((t) => !t.isCopyrightSold) ?? twins[0] ?? null);
        }
        return (
            twins.find(
                (t) =>
                    t.slug?.toLowerCase() === needle ||
                    t.name.toLowerCase() === needle ||
                    t.name.toLowerCase().includes(needle) ||
                    `look ${t.lookNumber}` === needle
            ) ?? null
        );
    }, [initialTwinSlug, initialReference, initialMode, twins]);

    const DRAFT_KEY = 'ce_draft_ai_fashion_model_order';
    const FILES_DRAFT_KEY = 'ce_draft_ai_fashion_model_order_files';
    const filesHydratedRef = useRef(false);
    const initialDraft = useMemo(
        () =>
            readOrderDraft<{
                mode: 'custom' | 'preset' | 'lifetime';
                selectedTwinId: number | null;
                selectedTwinIndex: number | null;
                attrValues: Record<string, any>;
                selectedPoses: string[];
                name: string;
                email: string;
                company: string;
                phone: string;
                cloudLink: string;
                instructions: string;
            }>(DRAFT_KEY),
        []
    );

    const hasExplicitTwin = Boolean((initialTwinSlug.trim() || initialReference.trim()) && initialTwin);

    const [internalMode, setInternalMode] = useState<'custom' | 'preset' | 'lifetime'>(
        embedded ? 'custom' : initialMode === 'custom' ? 'custom' : (initialDraft?.mode ?? initialMode)
    );
    const mode = embedded ? 'custom' : (controlledMode ?? internalMode);
    const setMode = useCallback(
        (next: 'custom' | 'preset' | 'lifetime') => {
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
        hasExplicitTwin
            ? true
            : initialDraft?.selectedTwinId !== undefined
              ? initialDraft.selectedTwinId !== null || (initialDraft.selectedTwinIndex ?? null) !== null
              : Boolean(initialTwin)
    );
    const [isPickingStudioModel, setIsPickingStudioModel] = useState<boolean>(
        !hasExplicitTwin &&
            !(initialDraft?.selectedTwinId !== undefined &&
                (initialDraft.selectedTwinId !== null || (initialDraft.selectedTwinIndex ?? null) !== null)) &&
            !initialTwin
    );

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
        if (selectedTwinIndex !== null) {
            return twins.find((t) => t.index === selectedTwinIndex) ?? null;
        }
        return null;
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

    const [attrValues, setAttrValues] = useState<Record<string, any>>(initialDraft?.attrValues ?? {});
    const [studioBackground, setStudioBackground] = useState<StudioBackgroundValue>(
        () => initialDraft?.studioBackground ?? DEFAULT_STUDIO_BACKGROUND
    );
    const [selectedPoses, setSelectedPoses] = useState<string[]>(() => {
        if (Array.isArray(initialDraft?.selectedPoses)) {
            return initialDraft.selectedPoses;
        }
        return [];
    });
    const [poseFiles, setPoseFiles] = useState<Record<string, File[]>>({});
    const [referenceError, setReferenceError] = useState<string | null>(null);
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

    const CORE_ATTR_SLUGS = useMemo(() => ['height', 'body_structure', 'skin_tone'], []);
    const coreAttributes = useMemo(
        () => twinAttributes.filter((attr) => CORE_ATTR_SLUGS.includes(attr.slug)),
        [twinAttributes, CORE_ATTR_SLUGS]
    );
    const advancedAttributes = useMemo(
        () => twinAttributes.filter((attr) => !CORE_ATTR_SLUGS.includes(attr.slug)),
        [twinAttributes, CORE_ATTR_SLUGS]
    );

    const hasAdvancedValues = useMemo(() => {
        return Boolean(
            attrValues.forehead?.selected ||
            attrValues.eye_shapes?.selected ||
            attrValues.lip?.selected ||
            attrValues.body_measurement?.Shoulder ||
            attrValues.body_measurement?.Chest ||
            attrValues.body_measurement?.Hip
        );
    }, [attrValues]);

    const [showAdvancedSpecs, setShowAdvancedSpecs] = useState(hasAdvancedValues);
    const [showEditContact, setShowEditContact] = useState(false);

    const resolvedFacePhotoError = useMemo(() => {
        if (facePhotoError) return facePhotoError;
        if (errors?.custom_model_file) return errors.custom_model_file;
        return null;
    }, [facePhotoError, errors]);

    const resolvedReferenceError = useMemo(() => {
        if (referenceError) return referenceError;
        if (!errors) return null;
        if (errors.pose_references) return errors.pose_references;

        // Check for any dot-notation error starting with pose_references.
        const poseKey = Object.keys(errors).find(
            (k) => k.startsWith('pose_references.') || k.startsWith('pose_references')
        );
        if (poseKey && errors[poseKey]) {
            const raw = errors[poseKey];
            const poseName = poseKey.replace('pose_references.', '').split('.')[0];
            if (raw.includes('failed to upload')) {
                return `The "${poseName}" photo failed to upload. Please ensure your file is a valid image (JPG, PNG, WEBP, TIFF, PSD) under 25MB and try again.`;
            }
            return `${poseName}: ${raw}`;
        }

        const attachKey = Object.keys(errors).find((k) => k.startsWith('attachments'));
        if (attachKey && errors[attachKey]) {
            return errors[attachKey];
        }

        return null;
    }, [referenceError, errors]);

    const poseErrors = useMemo(() => {
        if (!errors) return {};
        const map: Record<string, string> = {};
        Object.entries(errors).forEach(([k, v]) => {
            if (k.startsWith('pose_references.')) {
                const poseName = k.replace('pose_references.', '').split('.')[0];
                map[poseName] = v.includes('failed to upload')
                    ? 'Upload failed (max 25MB)'
                    : v;
            }
        });
        return map;
    }, [errors]);

    useEffect(() => {
        if (flash?.success) {
            setSuccessMessage(flash.success);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [flash?.success]);

    const saveDraft = useCallback(() => {
        writeOrderDraft(DRAFT_KEY, {
            mode,
            selectedTwinId,
            selectedTwinIndex,
            attrValues,
            studioBackground,
            selectedPoses,
            name,
            email,
            company,
            phone,
            cloudLink,
            instructions,
        });
    }, [
        mode,
        selectedTwinId,
        selectedTwinIndex,
        attrValues,
        studioBackground,
        selectedPoses,
        name,
        email,
        company,
        phone,
        cloudLink,
        instructions,
    ]);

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
                    setPoseFiles(validPoseFiles);
                }
            }
            if (saved?.customModelFile instanceof File) {
                setCustomModelFile(saved.customModelFile);
                setCustomModelPreview(URL.createObjectURL(saved.customModelFile));
            }
            filesHydratedRef.current = true;
        });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!filesHydratedRef.current) return;
        writeOrderDraftFiles(FILES_DRAFT_KEY, { poseFiles, customModelFile });
    }, [poseFiles, customModelFile]);

    const customModelInputRef = useRef<HTMLInputElement | null>(null);
    const submitCardRef = useRef<HTMLDivElement | null>(null);
    const poseSectionRef = useRef<HTMLDivElement | null>(null);
    const step1Ref = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!embedded && isVerifiedClient(clientUser) && consumeAuthReturn()) {
            requestAnimationFrame(() => {
                submitCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }
    }, [embedded, clientUser?.email_verified_at]);

    const handleSelectTwin = (twin: AiFashionModel | null) => {
        if (!twin) {
            setSelectedTwinId(null);
            setSelectedTwinIndex(null);
            return;
        }
        setSelectedTwinId(twin.id ?? null);
        setSelectedTwinIndex(twin.index);
    };

    const togglePose = (pose: string) => {
        setReferenceError(null);
        setSelectedPoses((prev) => {
            if (prev.includes(pose)) {
                setPoseFiles((currentFiles) => {
                    if (!(pose in currentFiles)) return currentFiles;
                    const next = { ...currentFiles };
                    delete next[pose];
                    return next;
                });
                return prev.filter((p) => p !== pose);
            }
            return [...prev, pose];
        });
    };

    const handleSetSelectedPoses = (nextPoses: string[]) => {
        setSelectedPoses(nextPoses);
    };

    const handleSetPoseFiles = (pose: string, files: File[]) => {
        setReferenceError(null);
        setPoseFiles((prev) => {
            const next = { ...prev };
            if (files.length === 0) {
                delete next[pose];
            } else {
                next[pose] = files;
            }
            return next;
        });
        if (files.length > 0) {
            setSelectedPoses((prev) => (prev.includes(pose) ? prev : [...prev, pose]));
        }
    };

    const handleReassignPoseFile = (fromPose: string, toPose: string) => {
        if (fromPose === toPose) return;
        setPoseFiles((prev) => {
            const next = { ...prev };
            const movedFile = next[fromPose];
            const existingTarget = next[toPose];
            if (!movedFile) return prev;
            next[toPose] = movedFile;
            if (existingTarget) {
                next[fromPose] = existingTarget;
            } else {
                delete next[fromPose];
            }
            return next;
        });
    };

    const handleBulkAddFiles = (files: File[]) => {
        if (files.length === 0) return;
        setReferenceError(null);
        const slots = Array.from(new Set([...DEFAULT_POSES, ...selectedPoses]));
        const addedPoses: string[] = [];

        setPoseFiles((prev) => {
            const next = { ...prev };
            let fileIdx = 0;
            for (const pose of slots) {
                if (fileIdx >= files.length) break;
                if (!next[pose] || next[pose].length === 0) {
                    next[pose] = [files[fileIdx++]];
                    addedPoses.push(pose);
                }
            }
            let slotIdx = 0;
            while (fileIdx < files.length && slotIdx < slots.length) {
                const targetPose = slots[slotIdx++];
                next[targetPose] = [...(next[targetPose] ?? []), files[fileIdx++]];
                addedPoses.push(targetPose);
            }
            return next;
        });

        if (addedPoses.length > 0) {
            setSelectedPoses((prev) => Array.from(new Set([...prev, ...addedPoses])));
        }
    };

    const setUnitChoice = (slug: string, unit: string) => {
        setAttrValues((prev) => ({
            ...prev,
            [slug]: {
                ...(typeof prev[slug] === 'object' && prev[slug] !== null ? prev[slug] : {}),
                unit,
                value: prev[slug]?.value ?? '',
            },
        }));
    };

    const setUnitValue = (slug: string, value: string) => {
        setAttrValues((prev) => ({
            ...prev,
            [slug]: {
                ...(typeof prev[slug] === 'object' && prev[slug] !== null ? prev[slug] : {}),
                value,
            },
        }));
    };

    const setSelectOption = (slug: string, selected: string) => {
        setAttrValues((prev) => ({
            ...prev,
            [slug]: {
                selected,
                customValue: prev[slug]?.customValue ?? '',
            },
        }));
    };

    const setSelectCustomValue = (slug: string, customValue: string) => {
        setAttrValues((prev) => ({
            ...prev,
            [slug]: {
                ...(typeof prev[slug] === 'object' && prev[slug] !== null ? prev[slug] : {}),
                customValue,
            },
        }));
    };

    const setMultiFieldValue = (slug: string, fieldName: string, val: string) => {
        setAttrValues((prev) => ({
            ...prev,
            [slug]: {
                ...(typeof prev[slug] === 'object' && prev[slug] !== null ? prev[slug] : {}),
                [fieldName]: val,
            },
        }));
    };

    const [isFaceDragging, setIsFaceDragging] = useState(false);

    const handleCustomModelSelected = (picked: File | null) => {
        setReferenceError(null);
        setFacePhotoError(null);
        setCustomModelFile(picked);
        setCustomModelPreview(picked ? URL.createObjectURL(picked) : null);
    };

    const handleCustomModelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0] ?? null;
        handleCustomModelSelected(picked);
    };

    const handleRemoveCustomModel = () => {
        setCustomModelFile(null);
        setCustomModelPreview(null);
        if (customModelInputRef.current) {
            customModelInputRef.current.value = '';
        }
    };

    const uploadedPoseEntries = useMemo(
        () =>
            selectedPoses
                .filter((pose) => (poseFiles[pose]?.length ?? 0) > 0)
                .map((pose) => [pose, poseFiles[pose]] as const),
        [selectedPoses, poseFiles]
    );

    // Show Model Traits & Measurements ONLY when "Use My Model" is selected in custom mode
    const showTraitsStep = mode === 'custom' && !showStudioModels;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // 1. When "Use My Model" is active, model face photo in Step 01 is strictly REQUIRED
        if (mode === 'custom' && !showStudioModels) {
            if (!customModelFile) {
                setFacePhotoError('Face & likeness photo is required. Please upload your model\'s photo in Step 01.');
                step1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
        }

        // 2. When "Use Our Model" is active in custom mode, a studio model must be selected
        if (mode === 'custom' && showStudioModels && !activeTwin) {
            setReferenceError('Please select a studio model to proceed.');
            step1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // 3. Ensure at least one deliverable pose is selected
        if (selectedPoses.length === 0) {
            setReferenceError('Please upload a reference photo or select at least one pose.');
            poseSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // 4. When "Use My Model" is active, every selected pose requires at least one reference photo
        if (mode === 'custom' && !showStudioModels) {
            const missingRefPoses = selectedPoses.filter((p) => (poseFiles[p]?.length ?? 0) === 0);
            if (missingRefPoses.length > 0) {
                setReferenceError(
                    `Please upload a reference photo for: ${missingRefPoses.join(', ')}`
                );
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
        setReferenceError(null);
        setFacePhotoError(null);

        const formattedAttributes: Record<string, any> = {};
        if (showTraitsStep) {
            twinAttributes.forEach((attr) => {
                const raw = attrValues[attr.slug];
                if (!raw) return;
                if (attr.inputType === 'unit_input') {
                    if (raw.unit || raw.value) {
                        formattedAttributes[attr.name] = `${raw.value || ''} ${raw.unit || ''}`.trim();
                    }
                } else if (attr.inputType === 'select') {
                    if (raw.selected === attr.customLabel && raw.customValue) {
                        formattedAttributes[attr.name] = `${raw.selected}: ${raw.customValue}`;
                    } else if (raw.selected) {
                        formattedAttributes[attr.name] = raw.selected;
                    }
                } else if (attr.inputType === 'multi_input') {
                    formattedAttributes[attr.name] = raw;
                }
            });
        }

        if (mode === 'custom') {
            formattedAttributes['Background'] = studioBackground.label;
        }

        const poseReferencesPayload: Record<string, File[]> = {};
        uploadedPoseEntries.forEach(([pose, files]) => {
            poseReferencesPayload[pose] = files;
        });

        const attachmentsPayload: File[] = [];

        router.post(
            '/ai-fashion-models/order',
            {
                mode,
                ai_fashion_model_id: showStudioModels || mode !== 'custom' ? (activeTwin?.id ?? null) : null,
                reference_twin_name:
                    showStudioModels && activeTwin
                        ? activeTwin.name
                        : customModelFile
                          ? 'Client Uploaded Model'
                          : 'Use My Model',
                name,
                email,
                company,
                phone,
                attributes: formattedAttributes,
                selected_poses: selectedPoses,
                custom_model_file: customModelFile,
                pose_references: poseReferencesPayload,
                cloud_link: cloudLink,
                instructions,
                attachments: attachmentsPayload,
                submission_page_url: typeof window !== 'undefined' ? window.location.href : '',
            },
            {
                forceFormData: true,
                preserveScroll: embedded,
                onSuccess: () => {
                    setAttrValues({});
                    setSelectedPoses([]);
                    setPoseFiles({});
                    setCloudLink('');
                    setInstructions('');
                    setCustomModelFile(null);
                    setCustomModelPreview(null);
                    if (customModelInputRef.current) {
                        customModelInputRef.current.value = '';
                    }
                    setStudioBackground(DEFAULT_STUDIO_BACKGROUND);
                    clearOrderDraft(DRAFT_KEY);
                    clearOrderDraftFiles(FILES_DRAFT_KEY);
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    if (successMessage) {
        return (
            <OrderSuccessCard
                title="AI fashion model Order Submitted"
                message={successMessage}
                onReset={() => setSuccessMessage(null)}
                resetLabel="Submit Another AI fashion model Order"
                inPortal={embedded}
            />
        );
    }

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left Column: Configurator Steps */}
            <div className="space-y-3 lg:col-span-8">
                {/* STEP 1: Select Reference Model or Preset Model */}
                <section ref={step1Ref} className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 01
                            </span>
                            <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                                {mode === 'custom'
                                    ? 'Choose Model Starting Point'
                                    : 'Select AI fashion model Model'}
                            </h2>
                        </div>

                        {mode === 'custom' ? (
                            <div className="inline-flex rounded-full border border-ink/15 bg-surface-2 p-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowStudioModels(false);
                                        handleSelectTwin(null);
                                    }}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all ${
                                        !showStudioModels
                                            ? 'bg-ink text-white shadow-xs'
                                            : 'text-subtle hover:text-ink'
                                    }`}
                                >
                                    <UserPlus size={13} />
                                    Use My Model
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowStudioModels(true);
                                        setIsPickingStudioModel(!activeTwin);
                                    }}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all ${
                                        showStudioModels
                                            ? 'bg-ink text-white shadow-xs'
                                            : 'text-subtle hover:text-ink'
                                    }`}
                                >
                                    <UserCheck size={13} />
                                    Use Our Model
                                </button>
                            </div>
                        ) : (
                            activeTwin && (
                                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                                    {activeTwin.name.split(' — ')[0]}
                                </span>
                            )
                        )}
                    </div>

                    {mode === 'custom' && !showStudioModels && (
                        <div
                            onDragOver={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsFaceDragging(true);
                            }}
                            onDragLeave={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsFaceDragging(false);
                            }}
                            onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsFaceDragging(false);
                                const file = e.dataTransfer.files?.[0];
                                if (file) {
                                    handleCustomModelSelected(file);
                                }
                            }}
                            className={`mt-2.5 flex flex-col gap-2.5 rounded-xl border p-2.5 sm:flex-row sm:items-center sm:justify-between transition-all ${
                                isFaceDragging
                                    ? 'border-primary ring-2 ring-primary/25 bg-primary/[0.06] scale-[1.01]'
                                    : resolvedFacePhotoError
                                      ? 'border-danger/60 bg-danger/[0.04] ring-2 ring-danger/25'
                                      : 'border-ink/10 bg-surface-2/40'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                {/* Compact Thumbnail Upload Card */}
                                <div
                                    className={`group relative h-14 w-12 shrink-0 overflow-hidden rounded-xl border transition-all ${
                                        isFaceDragging
                                            ? 'border-2 border-primary bg-primary/20 scale-105 shadow-md'
                                            : resolvedFacePhotoError
                                              ? 'border-2 border-danger bg-danger/10'
                                              : customModelFile
                                                ? 'border-primary/50 bg-primary/[0.04] shadow-xs'
                                                : 'border-2 border-dashed border-ink/20 bg-surface hover:border-primary/50'
                                    }`}
                                >
                                    <input
                                        ref={customModelInputRef}
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                                        onChange={handleCustomModelChange}
                                        className="hidden"
                                    />

                                    {customModelFile && customModelPreview ? (
                                        <>
                                            <img
                                                src={customModelPreview}
                                                alt="Model face reference"
                                                className="h-full w-full object-cover"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                                                <button
                                                    type="button"
                                                    onClick={() => customModelInputRef.current?.click()}
                                                    title="Replace photo"
                                                    className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/95 text-ink shadow hover:bg-white"
                                                >
                                                    <ImagePlus size={12} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveCustomModel}
                                                    title="Remove photo"
                                                    className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-danger text-white shadow hover:bg-danger/90"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                            <span className="absolute bottom-1 right-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground shadow-xs">
                                                <Check size={9} strokeWidth={3} />
                                            </span>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => customModelInputRef.current?.click()}
                                            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 p-1 text-center transition-colors hover:bg-primary/5"
                                        >
                                            <div
                                                className={`grid h-7 w-7 place-items-center rounded-lg transition-transform group-hover:scale-105 ${
                                                    resolvedFacePhotoError
                                                        ? 'bg-danger/20 text-danger'
                                                        : 'bg-primary/10 text-primary'
                                                }`}
                                            >
                                                <ImagePlus size={14} />
                                            </div>
                                            <span
                                                className={`text-[10px] font-bold leading-tight ${
                                                    resolvedFacePhotoError ? 'text-danger' : 'text-ink'
                                                }`}
                                            >
                                                {isFaceDragging ? 'Drop' : 'Face Photo'}
                                            </span>
                                        </button>
                                    )}
                                </div>

                                {/* Information Text */}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="truncate text-xs font-bold text-ink">
                                            {customModelFile ? customModelFile.name : 'Model Face & Likeness Photo'}
                                        </span>
                                        {customModelFile && (
                                            <span className="text-2xs font-medium text-subtle">
                                                ({(customModelFile.size / (1024 * 1024)).toFixed(1)} MB)
                                            </span>
                                        )}
                                        <span className="text-xs font-bold text-danger">*</span>
                                        {customModelFile ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-2xs font-bold text-emerald-700">
                                                <Check size={10} strokeWidth={3} />
                                                Face Identity Ready
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-danger/10 px-2 py-0.5 text-2xs font-bold text-danger">
                                                Required
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-2xs text-subtle leading-normal">
                                        {customModelFile
                                            ? 'Facial likeness will be replicated across all selected poses — default traits match this photo unless customized below.'
                                            : 'Upload a clear portrait or headshot for facial likeness (Max 25MB • JPG, PNG, WEBP).'}
                                    </p>
                                    {resolvedFacePhotoError && (
                                        <p className="mt-1 flex items-center gap-1 text-2xs font-bold text-danger">
                                            <AlertCircle size={12} className="shrink-0" />
                                            <span>{resolvedFacePhotoError}</span>
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Quick Action buttons */}
                            {customModelFile ? (
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => customModelInputRef.current?.click()}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-ink/15 bg-surface px-2.5 py-1.5 text-xs font-bold text-ink transition-colors hover:border-primary/40 hover:text-primary"
                                    >
                                        <ImagePlus size={12} />
                                        <span>Replace</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleRemoveCustomModel}
                                        title="Remove face photo"
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-danger/25 bg-danger/5 px-2.5 py-1.5 text-xs font-bold text-danger transition-colors hover:bg-danger hover:text-white"
                                    >
                                        <Trash2 size={12} />
                                        <span>Remove</span>
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => customModelInputRef.current?.click()}
                                    className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                                        resolvedFacePhotoError
                                            ? 'border-danger bg-danger text-white shadow-xs hover:bg-danger/90'
                                            : 'border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground'
                                    }`}
                                >
                                    <ImagePlus size={13} />
                                    <span>Upload Face Photo *</span>
                                </button>
                            )}
                        </div>
                    )}

                    {(mode !== 'custom' || showStudioModels) && (
                        isPickingStudioModel || !activeTwin ? (
                            <div className="mt-4">
                                <div className="mb-2.5 flex items-center justify-between text-2xs text-subtle">
                                    <span>Select a Studio Model (hover any model to preview all poses)</span>
                                    {activeTwin && (
                                        <button
                                            type="button"
                                            onClick={() => setIsPickingStudioModel(false)}
                                            className="cursor-pointer font-bold text-primary hover:underline"
                                        >
                                            Back to {activeTwin.name.split(' — ')[0]}
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                                    {twins.map((twin, idx) => {
                                        const [shortName] = twin.name.split(' — ');
                                        const isSelected =
                                            (activeTwin?.id && activeTwin.id === twin.id) ||
                                            activeTwin?.lookNumber === twin.lookNumber;
                                        const isDisabled = mode !== 'custom' && twin.isCopyrightSold;

                                        const colPos = idx % 6;
                                        const hoverAlign =
                                            colPos <= 1
                                                ? 'left-0 translate-x-0'
                                                : colPos >= 4
                                                  ? 'right-0 left-auto translate-x-0'
                                                  : 'left-1/2 -translate-x-1/2';

                                        return (
                                            <div
                                                key={twin.id ?? twin.lookNumber}
                                                className="group/twin relative"
                                            >
                                                <button
                                                    type="button"
                                                    disabled={isDisabled}
                                                    onClick={() => {
                                                        handleSelectTwin(twin);
                                                        setIsPickingStudioModel(false);
                                                    }}
                                                    className={`flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                                        isSelected
                                                            ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                                            : isDisabled
                                                              ? 'cursor-not-allowed border-ink/10 opacity-45'
                                                              : 'border-ink/10 bg-surface hover:border-ink/35'
                                                    }`}
                                                >
                                                    <div
                                                        className="relative aspect-[4/5] w-full overflow-hidden"
                                                        style={{ background: TWIN_STAGE_BACKGROUND }}
                                                    >
                                                        <TwinSpriteCrop
                                                            twin={twin}
                                                            className="h-full w-full object-contain transition-transform duration-300 group-hover/twin:scale-105"
                                                        />
                                                        {twin.isCopyrightSold && (
                                                            <span className="absolute left-1.5 top-1.5 rounded-full bg-danger px-1.5 py-0.5 text-2xs font-bold uppercase text-white">
                                                                Sold
                                                            </span>
                                                        )}
                                                        {isSelected && (
                                                            <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                                <Check size={11} strokeWidth={3} />
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="px-2 py-1.5">
                                                        <p className="truncate text-2xs font-bold text-ink">{shortName}</p>
                                                        <p className="truncate text-2xs text-subtle">{twin.archetype}</p>
                                                    </div>
                                                </button>

                                                {/* Hover Popover showing ALL poses of this Studio Model */}
                                                {twin.poses && twin.poses.length > 0 && (
                                                    <div
                                                        className={`pointer-events-none absolute bottom-full z-50 mb-2 w-72 opacity-0 transition-all duration-150 group-hover/twin:opacity-100 ${hoverAlign}`}
                                                    >
                                                        <div className="rounded-2xl border border-line bg-surface p-2.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                                                            <div className="mb-1.5 flex items-center justify-between px-0.5">
                                                                <span className="text-xs font-bold text-ink">
                                                                    {shortName}
                                                                </span>
                                                                <span className="text-[10px] font-semibold text-primary">
                                                                    {twin.poses.length} Poses Available
                                                                </span>
                                                            </div>
                                                            <div className="grid grid-cols-3 gap-1.5">
                                                                {twin.poses.map((pose) => (
                                                                    <div
                                                                        key={pose.id}
                                                                        className="overflow-hidden rounded-lg border border-line/70"
                                                                        style={{ background: pose.backdrop }}
                                                                    >
                                                                        <div className="aspect-[3/4] w-full overflow-hidden">
                                                                            <TwinSpriteCrop
                                                                                twin={twin}
                                                                                pose={pose}
                                                                                className="h-full w-full object-contain"
                                                                            />
                                                                        </div>
                                                                        <p className="truncate bg-surface/90 px-1 py-0.5 text-center text-[9px] font-bold text-ink">
                                                                            {getShortPoseName(pose.id)}
                                                                        </p>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            /* Selected Studio Model + All Its Poses (Other Models Hidden) */
                            <div className="mt-4 space-y-3 rounded-xl border border-primary/25 bg-primary/[0.03] p-3.5">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="h-16 w-12 shrink-0 overflow-hidden rounded-xl border border-ink/10"
                                            style={{ background: TWIN_STAGE_BACKGROUND }}
                                        >
                                            <TwinSpriteCrop
                                                twin={activeTwin}
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-ink">
                                                    {activeTwin.name.split(' — ')[0]}
                                                </span>
                                                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-2xs font-bold text-primary">
                                                    <Check size={10} strokeWidth={3} />
                                                    Selected Model
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-2xs text-subtle">
                                                Look {activeTwin.lookNumber} • {activeTwin.archetype} • {activeTwin.poses.length} Studio Poses
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setIsPickingStudioModel(true)}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3 py-1.5 text-xs font-bold text-ink shadow-2xs transition-colors hover:border-primary/40 hover:text-primary"
                                    >
                                        <ArrowLeftRight size={13} />
                                        <span>Change Model</span>
                                    </button>
                                </div>

                                <div>
                                    <p className="mb-1.5 text-2xs font-bold uppercase tracking-wider text-subtle">
                                        {activeTwin.name.split(' — ')[0]}&apos;s Poses — Click to select ({activeTwin.poses.length} angles)
                                    </p>
                                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                                        {activeTwin.poses.map((pose) => {
                                            const poseShort = getShortPoseName(pose.id);
                                            const isPoseActive = selectedPoses.includes(poseShort);
                                            return (
                                                <button
                                                    key={pose.id}
                                                    type="button"
                                                    onClick={() => {
                                                        if (mode === 'custom') {
                                                            togglePose(poseShort);
                                                        }
                                                    }}
                                                    className={`overflow-hidden rounded-xl border text-left transition-all ${
                                                        mode === 'custom' ? 'cursor-pointer' : ''
                                                    } ${
                                                        isPoseActive
                                                            ? 'border-primary/70 ring-1 ring-primary/30 shadow-xs'
                                                            : 'border-ink/10 opacity-80 hover:border-ink/30 hover:opacity-100'
                                                    }`}
                                                >
                                                    <div
                                                        className="relative h-24 w-full overflow-hidden"
                                                        style={{ background: pose.backdrop }}
                                                    >
                                                        <TwinSpriteCrop
                                                            twin={activeTwin}
                                                            pose={pose}
                                                            className="h-full w-full object-contain"
                                                        />
                                                        {isPoseActive && (
                                                            <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                                <Check size={9} strokeWidth={3} />
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="bg-surface px-2 py-1">
                                                        <p className="truncate text-2xs font-bold text-ink">
                                                            {poseShort}
                                                        </p>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )
                    )}

                    {errors?.ai_fashion_model_id && (
                        <p className="mt-3 text-xs font-semibold text-danger">{errors.ai_fashion_model_id}</p>
                    )}
                </section>

                {/* STEP 2: Camera Poses (6 Core + Other Dropdown) & Required Reference Pose Thumbnails */}
                <AiFashionModelPoseReferenceSection
                    stepLabel="Step 02"
                    selectedPoses={selectedPoses}
                    onTogglePose={togglePose}
                    onSetSelectedPoses={handleSetSelectedPoses}
                    poseFiles={poseFiles}
                    poseErrors={poseErrors}
                    onSetPoseFiles={handleSetPoseFiles}
                    onReassignPoseFile={handleReassignPoseFile}
                    onBulkAddFiles={handleBulkAddFiles}
                    isReferenceRequired={mode === 'custom' && !showStudioModels}
                    referenceError={resolvedReferenceError}
                    cloudLink={cloudLink}
                    onCloudLinkChange={setCloudLink}
                    instructions={instructions}
                    onInstructionsChange={setInstructions}
                    sectionRef={poseSectionRef}
                    demoTwin={activeTwin || twins[0]}
                />

                {/* STEP 3 (ONLY WHEN "Use My Model" IS SELECTED): Model Traits & Measurements */}
                {showTraitsStep && (
                    <section className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/10 pb-2">
                            <div>
                                <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                    Step 03
                                </span>
                                <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                                    Model Traits &amp; Build
                                </h2>
                            </div>
                            <span className="text-2xs text-subtle">
                                Core characteristics for your custom twin
                            </span>
                        </div>

                        {/* Core 3 Traits (Height, Body Structure, Skin Tone) */}
                        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            {coreAttributes.map((attr) => {
                                const currentVal = attrValues[attr.slug] ?? {};
                                const activeUnit = currentVal.unit || attr.options[0] || 'ft';
                                const customOption = attr.customLabel || 'Custom';

                                return (
                                    <div key={attr.slug}>
                                        <label className="block text-xs font-bold text-ink">
                                            {attr.name}
                                            {attr.isRequired && (
                                                <span className="ml-1 text-primary">*</span>
                                            )}
                                        </label>

                                        {attr.inputType === 'unit_input' && (
                                            <div className="mt-1 flex items-center gap-1.5">
                                                <input
                                                    type="text"
                                                    value={currentVal.value ?? ''}
                                                    onChange={(e) => {
                                                        if (!currentVal.unit) {
                                                            setUnitChoice(attr.slug, activeUnit);
                                                        }
                                                        setUnitValue(attr.slug, e.target.value);
                                                    }}
                                                    placeholder={
                                                        activeUnit === 'ft'
                                                            ? "e.g. 5' 9\""
                                                            : 'e.g. 69 in'
                                                    }
                                                    className="h-9 min-w-0 flex-1 rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:bg-surface focus:outline-none"
                                                />
                                                <div className="inline-flex h-9 shrink-0 items-center rounded-xl border border-ink/15 bg-surface-2 p-0.5">
                                                    {attr.options.map((unitOption) => (
                                                        <button
                                                            key={unitOption}
                                                            type="button"
                                                            onClick={() =>
                                                                setUnitChoice(attr.slug, unitOption)
                                                            }
                                                            className={`h-full cursor-pointer rounded-lg px-2 text-2xs font-bold uppercase transition-all ${
                                                                activeUnit === unitOption
                                                                    ? 'bg-ink text-white'
                                                                    : 'text-subtle hover:text-ink'
                                                            }`}
                                                        >
                                                            {unitOption}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {attr.inputType === 'select' && (
                                            <div className="mt-1 space-y-1.5">
                                                <select
                                                    value={currentVal.selected ?? ''}
                                                    onChange={(e) =>
                                                        setSelectOption(attr.slug, e.target.value)
                                                    }
                                                    className="h-9 w-full cursor-pointer rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs font-medium text-ink focus:border-primary focus:bg-surface focus:outline-none"
                                                >
                                                    <option value="">
                                                        Select {attr.name.toLowerCase()}...
                                                    </option>
                                                    {attr.options.map((optionLabel) => (
                                                        <option key={optionLabel} value={optionLabel}>
                                                            {optionLabel}
                                                        </option>
                                                    ))}
                                                    {attr.allowCustom && (
                                                        <option value={customOption}>
                                                            {customOption}
                                                        </option>
                                                    )}
                                                </select>

                                                {attr.allowCustom &&
                                                    currentVal.selected === customOption && (
                                                        <input
                                                            type="text"
                                                            value={currentVal.customValue ?? ''}
                                                            onChange={(e) =>
                                                                setSelectCustomValue(
                                                                    attr.slug,
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder={
                                                                attr.placeholder ||
                                                                `Enter custom ${attr.name.toLowerCase()}...`
                                                            }
                                                            className="h-8.5 w-full rounded-xl border border-primary/40 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:bg-surface focus:outline-none"
                                                        />
                                                    )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Studio Background Color & Gradient Selector */}
                        <StudioBackgroundSelector
                            value={studioBackground}
                            onChange={setStudioBackground}
                        />

                        {/* Advanced Fine-Tuning Accordion */}
                        {advancedAttributes.length > 0 && (
                            <div className="mt-3.5 border-t border-ink/10 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAdvancedSpecs((prev) => !prev)}
                                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-1.5 text-left text-xs font-bold text-subtle transition-colors hover:bg-surface-2 hover:text-ink"
                                >
                                    <span className="flex items-center gap-2">
                                        <SlidersHorizontal size={13} className="text-primary" />
                                        <span>Fine-Tuning: Facial Features &amp; Measurements</span>
                                        <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-2xs font-normal text-subtle">
                                            Optional
                                        </span>
                                    </span>
                                    <ChevronDown
                                        size={13}
                                        className={`text-subtle transition-transform duration-200 ${
                                            showAdvancedSpecs ? 'rotate-180' : ''
                                        }`}
                                    />
                                </button>

                                {showAdvancedSpecs && (
                                    <div className="mt-2.5 space-y-3 rounded-xl border border-ink/10 bg-surface-2/40 p-3">
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                            {advancedAttributes
                                                .filter((attr) => attr.inputType !== 'multi_input')
                                                .map((attr) => {
                                                    const currentVal = attrValues[attr.slug] ?? {};
                                                    const customOption = attr.customLabel || 'Custom';

                                                    return (
                                                        <div key={attr.slug}>
                                                            <label className="block text-2xs font-bold text-ink">
                                                                {attr.name}
                                                            </label>
                                                            <div className="mt-1 space-y-1.5">
                                                                <select
                                                                    value={currentVal.selected ?? ''}
                                                                    onChange={(e) =>
                                                                        setSelectOption(
                                                                            attr.slug,
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="h-8.5 w-full cursor-pointer rounded-xl border border-ink/15 bg-surface px-2.5 text-xs font-medium text-ink focus:border-primary focus:outline-none"
                                                                >
                                                                    <option value="">
                                                                        Select {attr.name.toLowerCase()}...
                                                                    </option>
                                                                    {attr.options.map((optionLabel) => (
                                                                        <option
                                                                            key={optionLabel}
                                                                            value={optionLabel}
                                                                        >
                                                                            {optionLabel}
                                                                        </option>
                                                                    ))}
                                                                    {attr.allowCustom && (
                                                                        <option value={customOption}>
                                                                            {customOption}
                                                                        </option>
                                                                    )}
                                                                </select>

                                                                {attr.allowCustom &&
                                                                    currentVal.selected ===
                                                                        customOption && (
                                                                        <input
                                                                            type="text"
                                                                            value={
                                                                                currentVal.customValue ?? ''
                                                                            }
                                                                            onChange={(e) =>
                                                                                setSelectCustomValue(
                                                                                    attr.slug,
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            placeholder={
                                                                                attr.placeholder ||
                                                                                `Enter custom ${attr.name.toLowerCase()}...`
                                                                            }
                                                                            className="h-8 w-full rounded-xl border border-primary/40 bg-surface px-2.5 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:outline-none"
                                                                        />
                                                                    )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                        </div>

                                        {advancedAttributes
                                            .filter((attr) => attr.inputType === 'multi_input')
                                            .map((attr) => {
                                                const currentVal = attrValues[attr.slug] ?? {};
                                                return (
                                                    <div
                                                        key={attr.slug}
                                                        className="border-t border-ink/10 pt-2.5"
                                                    >
                                                        <label className="block text-2xs font-bold text-ink">
                                                            {attr.name}
                                                        </label>
                                                        <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                                                            {attr.options.map((fieldLabel) => (
                                                                <div key={fieldLabel}>
                                                                    <label className="block text-2xs font-semibold uppercase tracking-wider text-subtle">
                                                                        {fieldLabel}
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={
                                                                            currentVal[fieldLabel] ?? ''
                                                                        }
                                                                        onChange={(e) =>
                                                                            setMultiFieldValue(
                                                                                attr.slug,
                                                                                fieldLabel,
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        placeholder={
                                                                            attr.placeholder || 'in / cm'
                                                                        }
                                                                        className="mt-0.5 h-8 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink placeholder:text-subtle/50 focus:border-primary focus:outline-none"
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}

                {/* STEP 3 (WHEN "Use Our Model" IS SELECTED IN CUSTOM MODE): Studio Background */}
                {mode === 'custom' && !showTraitsStep && (
                    <section className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4">
                        <div className="mb-1">
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 03
                            </span>
                        </div>
                        <StudioBackgroundSelector
                            value={studioBackground}
                            onChange={setStudioBackground}
                        />
                    </section>
                )}
            </div>

            {/* Right Column: Sticky Order Summary & Client Details */}
            <div className="lg:col-span-4">
                <div
                    ref={submitCardRef}
                    className={`sticky space-y-2.5 rounded-2xl border border-ink/10 bg-surface-2 p-3.5 shadow-xs sm:p-4 ${
                        embedded ? 'top-16' : 'top-24'
                    }`}
                >
                    <div>
                        <p className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                            Order Summary
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-ink">
                            {mode === 'custom' && 'Custom Brand AI fashion model'}
                            {mode === 'preset' && '6-Pose Preset License'}
                            {mode === 'lifetime' && 'Lifetime Exclusive Copyright'}
                        </h3>
                        <p className="mt-0.5 text-2xs text-subtle">
                            {mode === 'custom' &&
                                'Submit your pose references and specifications to generate your custom AI fashion model.'}
                            {mode === 'preset' &&
                                'Ready-to-shoot 6-pose AI fashion model pack for commercial catalog & lookbook usage.'}
                            {mode === 'lifetime' &&
                                'Full exclusive copyright buyout. Model is immediately retired and marked Sold Out for all other brands.'}
                        </p>
                    </div>

                    {activeTwin ? (
                        <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-surface p-2.5">
                            <div
                                className="h-14 w-11 shrink-0 overflow-hidden rounded-lg"
                                style={{ background: TWIN_STAGE_BACKGROUND }}
                            >
                                <TwinSpriteCrop
                                    twin={activeTwin}
                                    className="h-full w-full object-contain"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-subtle">
                                    {mode === 'custom' ? 'Reference Model' : 'Licensed Twin'}
                                </p>
                                <p className="truncate text-xs font-bold text-ink">{activeTwin.name}</p>
                                <p className="text-2xs text-subtle">
                                    Look {activeTwin.lookNumber} • {activeTwin.archetype}
                                </p>
                            </div>
                        </div>
                    ) : customModelPreview && customModelFile ? (
                        <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-surface p-2.5">
                            <img
                                src={customModelPreview}
                                alt="Your uploaded model"
                                className="h-12 w-10 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-subtle">
                                    Your Uploaded Model
                                </p>
                                <p className="truncate text-xs font-bold text-ink">{customModelFile.name}</p>
                                <p className="text-2xs text-subtle">Custom AI fashion model</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-surface p-2.5">
                            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                                <UserPlus size={16} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-ink">Use My Model</p>
                                <p className="text-2xs text-subtle">Built to your uploaded references &amp; traits</p>
                            </div>
                        </div>
                    )}

                    {/* Deliverable Shots & Pose-Wise Credit Cost Summary */}
                    {mode === 'custom' && (
                        <div className="space-y-2 rounded-xl border border-ink/10 bg-surface p-3 text-xs">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-subtle">Deliverable Shots</span>
                                <span className="font-bold tabular-nums text-ink">
                                    {selectedPoses.length} {selectedPoses.length === 1 ? 'Pose' : 'Poses'} Selected
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-2xs">
                                <span className="text-subtle">
                                    {uploadedPoseEntries.length > 0
                                        ? `${getPoseShotCount(selectedPoses, poseFiles)} total shot${getPoseShotCount(selectedPoses, poseFiles) === 1 ? '' : 's'} queued`
                                        : 'Studio catalog angles'}
                                </span>
                                <span className="font-semibold text-subtle tabular-nums">
                                    {CREDITS_PER_POSE} Cr / shot
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-2xs">
                                <span className="text-subtle">Background</span>
                                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                                    <span
                                        className="h-3 w-3 shrink-0 rounded-full border border-ink/20"
                                        style={{ background: studioBackground.css }}
                                    />
                                    <span className="max-w-[140px] truncate">{studioBackground.label}</span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between border-t border-ink/10 pt-2">
                                <span className="inline-flex items-center gap-1 font-bold text-ink">
                                    <Coins size={13} className="text-primary" />
                                    Pose Credit Cost
                                </span>
                                <span className="font-display text-sm font-bold text-primary tabular-nums">
                                    {getPoseCreditCost(selectedPoses, poseFiles)} Credits
                                </span>
                            </div>
                            {clientUser && (
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between text-2xs text-subtle">
                                        <span>Your Wallet Balance</span>
                                        <span className="font-bold text-ink tabular-nums">
                                            {(clientUser.credits_balance ?? 0).toLocaleString()} Credits
                                        </span>
                                    </div>
                                    {getPoseCreditCost(selectedPoses, poseFiles) > (clientUser.credits_balance ?? 0) && (
                                        <div className="flex items-center justify-between rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px]">
                                            <span className="font-semibold text-amber-900">
                                                Balance after order:{' '}
                                                {((clientUser.credits_balance ?? 0) - getPoseCreditCost(selectedPoses, poseFiles)).toLocaleString()}{' '}
                                                Credits
                                            </span>
                                            {onBuyCredits && (
                                                <button
                                                    type="button"
                                                    onClick={onBuyCredits}
                                                    className="cursor-pointer font-bold text-primary hover:underline"
                                                >
                                                    + Top up
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {mode !== 'custom' && (
                        <div className="flex items-baseline justify-between rounded-xl border border-ink/10 bg-surface px-3.5 py-2.5">
                            <span className="text-xs font-semibold text-subtle">License Total</span>
                            <span className="font-display text-lg font-bold tracking-[-0.02em] text-ink tabular-nums">
                                {mode === 'preset'
                                    ? (activeTwin?.presetPrice ?? '$149')
                                    : (activeTwin?.lifetimePrice ?? '$490')}
                            </span>
                        </div>
                    )}

                    {/* Contact Details */}
                    {clientUser ? (
                        <div className="border-t border-ink/10 pt-3">
                            <div className="flex items-center justify-between">
                                <span className="text-2xs font-bold uppercase tracking-wider text-subtle">
                                    Client Account
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowEditContact((v) => !v)}
                                    className="cursor-pointer text-2xs font-semibold text-primary hover:underline"
                                >
                                    {showEditContact ? 'Hide' : 'Edit details'}
                                </button>
                            </div>
                            {!showEditContact ? (
                                <div className="mt-1.5 rounded-xl border border-ink/10 bg-surface p-2.5 text-xs">
                                    <p className="font-bold text-ink">{name || clientUser.name}</p>
                                    <p className="text-2xs text-subtle">{email || clientUser.email}</p>
                                    {(company || phone) && (
                                        <p className="mt-0.5 text-2xs text-subtle">
                                            {[company, phone].filter(Boolean).join(' • ')}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="mt-2 space-y-2.5">
                                    <div>
                                        <label className="block text-xs font-bold text-ink">
                                            Your Name <span className="text-primary">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Alex Rivera"
                                            className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-ink">
                                            Work Email <span className="text-primary">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="alex@brand.com"
                                            className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-2xs font-bold text-ink">Brand</label>
                                            <input
                                                type="text"
                                                value={company}
                                                onChange={(e) => setCompany(e.target.value)}
                                                placeholder="Atelier"
                                                className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-2xs font-bold text-ink">Phone</label>
                                            <input
                                                type="tel"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                placeholder="+1 555..."
                                                className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2.5 border-t border-ink/10 pt-3">
                            <div>
                                <label className="block text-xs font-bold text-ink">
                                    Your Name <span className="text-primary">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Alex Rivera"
                                    className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
                                />
                                {errors?.name && (
                                    <p className="mt-1 text-xs text-danger">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-ink">
                                    Work Email <span className="text-primary">*</span>
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="alex@brand.com"
                                    className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
                                />
                                {errors?.email && (
                                    <p className="mt-1 text-xs text-danger">{errors.email}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-2xs font-bold text-ink">Brand / Company</label>
                                    <input
                                        type="text"
                                        value={company}
                                        onChange={(e) => setCompany(e.target.value)}
                                        placeholder="Atelier Studio"
                                        className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-2xs font-bold text-ink">Phone / WhatsApp</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+1 (555) 000-0000"
                                        className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {!embedded && (
                        <OrderAuthNotice
                            user={auth?.user}
                            fallbackPath="/ai-fashion-models/order"
                            onBeforeNavigate={saveDraft}
                        />
                    )}

                    {(errors?.credits || errors?.selected_poses) && (
                        <div className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-2xs font-medium text-danger">
                            {errors.credits || errors.selected_poses}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary py-3 px-5 text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground shadow-[0_12px_28px_-10px_var(--color-primary)] transition-all hover:brightness-110 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 size={15} className="animate-spin" />
                                <span>Submitting Order...</span>
                            </>
                        ) : (
                            <>
                                <span>
                                    {!clientUser
                                        ? 'Sign in & Submit Order'
                                        : mode === 'custom'
                                          ? getPoseCreditCost(selectedPoses, poseFiles) > 0
                                              ? `Confirm Order (${getPoseCreditCost(selectedPoses, poseFiles)} Credits)`
                                              : 'Confirm Order'
                                          : mode === 'preset'
                                            ? `Order Pose Preset (${activeTwin?.presetPrice ?? '$149'})`
                                            : `Order Lifetime Copyright (${activeTwin?.lifetimePrice ?? '$490'})`}
                                </span>
                                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
}
