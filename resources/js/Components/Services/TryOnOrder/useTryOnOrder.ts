import { useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { isClientUser, isVerifiedClient } from '@/Components/Common/OrderAuthNotice';
import {
    consumeAuthReturn,
    currentRedirectUrl,
    markAuthReturn,
    readOrderDraft,
} from '@/lib/orderDraft';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import { LOOKS, type Look } from '@/Components/Landing/TryOn/looks';
import { CREDITS_PER_TRY_ON, DRAFT_KEY } from './constants';
import { useTryOnGarments } from './useTryOnGarments';
import { useTryOnOrderDraft } from './useTryOnOrderDraft';
import type {
    GalleryTarget,
    ModelSource,
    TryOnOrderConfiguratorProps,
    TryOnOrderDraft,
    TryOnPageProps,
} from './types';

export function useTryOnOrder({
    tryOnLooks,
    aiFashionModels = [],
    initialLook = '',
    initialModelImage = '',
    embedded = false,
}: TryOnOrderConfiguratorProps) {
    const { auth, flash, errors } = usePage<TryOnPageProps>().props;
    const clientUser = isClientUser(auth?.user) ? (auth?.user ?? null) : null;
    const looks = tryOnLooks && tryOnLooks.length > 0 ? tryOnLooks : LOOKS;

    const matchedInitialLook = useMemo(() => {
        const needle = initialLook.trim().toLowerCase();
        if (!needle) return looks[0] ?? null;
        return (
            looks.find(
                (l) =>
                    l.slug?.toLowerCase() === needle ||
                    l.modelName.toLowerCase() === needle ||
                    l.modelName.toLowerCase().includes(needle)
            ) ??
            looks[0] ??
            null
        );
    }, [initialLook, looks]);

    const initialDraft = useMemo(() => readOrderDraft<TryOnOrderDraft>(DRAFT_KEY), []);

    const [modelSource, setModelSource] = useState<ModelSource>(
        initialModelImage ? 'custom_model' : (initialDraft?.modelSource ?? 'our_model')
    );
    const [modelImageUrl, setModelImageUrl] = useState<string>(initialModelImage || '');
    const [selectedLookId, setSelectedLookId] = useState<number | null>(
        initialDraft?.selectedLookId !== undefined
            ? initialDraft.selectedLookId
            : (matchedInitialLook?.id ?? null)
    );
    const [selectedLookName, setSelectedLookName] = useState<string>(
        initialDraft?.selectedLookName ?? matchedInitialLook?.modelName ?? looks[0]?.modelName ?? ''
    );
    const [selectedTwinId, setSelectedTwinId] = useState<number | null>(null);
    const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);

    const activeTwin = useMemo(
        () => (selectedTwinId === null ? null : (aiFashionModels.find((t) => t.id === selectedTwinId) ?? null)),
        [selectedTwinId, aiFashionModels]
    );
    const activeLook = useMemo(() => {
        if (selectedTwinId !== null) return null;
        if (selectedLookId !== null) {
            const byId = looks.find((l) => l.id === selectedLookId);
            if (byId) return byId;
        }
        return looks.find((l) => l.modelName === selectedLookName) ?? looks[0] ?? null;
    }, [selectedTwinId, selectedLookId, selectedLookName, looks]);

    const [modelFile, setModelFile] = useState<File | null>(null);
    const [modelPreview, setModelPreview] = useState<string | null>(null);
    const customModelInputRef = useRef<HTMLInputElement | null>(null);
    const submitCardRef = useRef<HTMLDivElement | null>(null);

    const garments = useTryOnGarments();
    const [instructions, setInstructions] = useState(initialDraft?.instructions ?? '');
    const [cloudLink, setCloudLink] = useState(initialDraft?.cloudLink ?? '');
    const [variants, setVariants] = useState<number>(1);
    const totalCredits = variants * CREDITS_PER_TRY_ON;
    const [galleryTarget, setGalleryTarget] = useState<GalleryTarget>(null);
    const [name, setName] = useState(initialDraft?.name || clientUser?.name || '');
    const [email, setEmail] = useState(initialDraft?.email || clientUser?.email || '');
    const [company, setCompany] = useState(initialDraft?.company || clientUser?.company || '');
    const [phone, setPhone] = useState(initialDraft?.phone || clientUser?.phone || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(flash?.success ?? null);

    useEffect(() => {
        if (!embedded && isVerifiedClient(clientUser) && consumeAuthReturn()) {
            requestAnimationFrame(() => {
                submitCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }
    }, [embedded, clientUser?.email_verified_at]);

    useEffect(() => {
        if (flash?.success) {
            setSuccessMessage(flash.success);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [flash?.success]);

    const draftData = useMemo<TryOnOrderDraft>(
        () => ({
            modelSource, selectedLookId, selectedLookName, instructions, cloudLink,
            name, email, company, phone,
        }),
        [modelSource, selectedLookId, selectedLookName, instructions, cloudLink, name, email, company, phone]
    );

    const { saveDraft, clearDraft } = useTryOnOrderDraft({
        draftData,
        modelFile,
        garmentTop: garments.garmentTop,
        garmentBottom: garments.garmentBottom,
        garmentShoes: garments.garmentShoes,
        onHydrateModelFile: (file, previewUrl) => {
            setModelFile(file);
            setModelPreview(previewUrl);
        },
        onHydrateTileFile: garments.handleSetTileFile,
    });

    const handleModelFileChange = (file: File | null) => {
        setModelFile(file);
        setModelPreview(file ? URL.createObjectURL(file) : null);
        if (!file && customModelInputRef.current) {
            customModelInputRef.current.value = '';
        }
    };

    const handleSelectLook = (look: Look) => {
        setSelectedTwinId(null);
        setSelectedLookId(look.id ?? null);
        setSelectedLookName(look.modelName);
        setIsModelPickerOpen(false);
    };

    const handleSelectTwin = (twin: AiFashionModel) => {
        setSelectedTwinId(twin.id ?? null);
        setSelectedLookId(null);
        setSelectedLookName(twin.name);
        setIsModelPickerOpen(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!clientUser) {
            saveDraft();
            markAuthReturn();
            router.visit(`/login?redirect=${encodeURIComponent(currentRedirectUrl('/virtual-try-on/order'))}`);
            return;
        }
        if (!isVerifiedClient(clientUser)) {
            saveDraft();
            markAuthReturn();
            router.visit('/verify-email');
            return;
        }

        setIsSubmitting(true);

        const extraGarments: Record<string, File> = {};
        const extraGarmentUrls: Record<string, string> = {};
        const extraGarmentMeta: Record<string, { label: string; sublabel: string }> = {};
        const garmentUrls: Record<string, string> = {};

        garments.garmentTiles.forEach((tile) => {
            if (!tile.file && !tile.existingUrl) return;
            if (tile.key === 'top' || tile.key === 'bottom' || tile.key === 'footwear') {
                if (!tile.file && tile.existingUrl) {
                    garmentUrls[tile.key === 'footwear' ? 'shoes' : tile.key] = tile.existingUrl;
                }
                return;
            }
            if (tile.file) extraGarments[tile.key] = tile.file;
            else if (tile.existingUrl) extraGarmentUrls[tile.key] = tile.existingUrl;
            extraGarmentMeta[tile.key] = { label: tile.label, sublabel: tile.sublabel };
        });

        router.post(
            '/virtual-try-on/order',
            {
                model_source: modelSource,
                try_on_look_id: modelSource === 'our_model' && !activeTwin ? (activeLook?.id ?? null) : null,
                ai_fashion_model_id: modelSource === 'our_model' ? (activeTwin?.id ?? null) : null,
                selected_look_name:
                    modelSource === 'our_model'
                        ? (activeTwin?.name ?? activeLook?.modelName ?? '')
                        : 'Client Uploaded Model',
                model_file: modelSource === 'custom_model' ? modelFile : null,
                model_image_url: modelSource === 'custom_model' && !modelFile ? modelImageUrl : null,
                garment_top: garments.garmentTop,
                garment_bottom: garments.garmentBottom,
                garment_shoes: garments.garmentShoes,
                garment_urls: garmentUrls,
                garment_sublabels: {
                    top: garments.garmentTiles.find((t) => t.key === 'top')?.sublabel ?? '',
                    bottom: garments.garmentTiles.find((t) => t.key === 'bottom')?.sublabel ?? '',
                    shoes: garments.garmentTiles.find((t) => t.key === 'footwear')?.sublabel ?? '',
                },
                extra_garments: extraGarments,
                extra_garment_urls: extraGarmentUrls,
                extra_garment_meta: extraGarmentMeta,
                variants,
                instructions,
                cloud_link: cloudLink,
                name, email, company, phone,
                submission_page_url: typeof window !== 'undefined' ? window.location.href : '',
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    handleModelFileChange(null);
                    setModelImageUrl('');
                    garments.resetGarmentTiles();
                    setInstructions('');
                    setCloudLink('');
                    setVariants(1);
                    clearDraft();
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    return {
        auth, errors, clientUser, looks,
        modelSource, setModelSource, modelImageUrl, setModelImageUrl,
        activeTwin, activeLook, isModelPickerOpen, setIsModelPickerOpen,
        modelFile, modelPreview, customModelInputRef, submitCardRef,
        ...garments,
        instructions, setInstructions, cloudLink, setCloudLink,
        variants, setVariants, totalCredits, galleryTarget, setGalleryTarget,
        name, setName, email, setEmail, company, setCompany, phone, setPhone,
        isSubmitting, successMessage, setSuccessMessage,
        saveDraft, handleModelFileChange, handleSelectLook, handleSelectTwin, handleSubmit,
    };
}
