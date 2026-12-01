import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Check,
    Coins,
    Folder,
    ImagePlus,
    Trash2,
    UserCheck,
    UserPlus,
} from 'lucide-react';
import {
    DEFAULT_TRY_ON_TILES,
    GarmentTileItem,
    TryOnGarmentTileGrid,
} from '@/Components/Services/TryOnGarmentTileGrid';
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
import { TwinSpriteCrop } from '@/Components/Landing/DigitalTwins/TwinSpriteCrop';
import { DigitalTwinModel } from '@/Components/Landing/DigitalTwins/twins';
import { LOOKS, Look } from '@/Components/Landing/TryOn/looks';

export const TRY_ON_STAGE_BACKGROUND =
    'linear-gradient(90deg, var(--color-page) 0%, var(--color-surface-2) 55%, var(--color-surface) 100%)';

export interface BuiltModelAsset {
    url: string;
    order_number: string;
    service_name: string;
    label: string;
}

export interface TryOnOrderConfiguratorProps {
    tryOnLooks?: Look[];
    digitalTwins?: DigitalTwinModel[];
    myBuiltModels?: BuiltModelAsset[];
    initialLook?: string;
    initialModelImage?: string;
    onBuyCredits?: () => void;
    /** True when rendered inside the Client Portal layout instead of the public frontend page. */
    embedded?: boolean;
}

const CREDITS_PER_TRY_ON = 5;

/**
 * Shared Virtual Try-On Order Configurator component.
 * Rendered identically on both the public frontend (/virtual-try-on/order)
 * and inside the Client Portal (/portal/capabilities/2d/virtual-try-on).
 */
export function TryOnOrderConfigurator({
    tryOnLooks,
    digitalTwins = [],
    myBuiltModels = [],
    initialLook = '',
    initialModelImage = '',
    onBuyCredits,
    embedded = false,
}: TryOnOrderConfiguratorProps) {
    const { auth, flash, errors } = usePage<{
        auth?: {
            user?: {
                name: string;
                email: string;
                company?: string | null;
                phone?: string | null;
                email_verified_at?: string | null;
                role?: string | null;
                credits_balance?: number;
            } | null;
        };
        flash?: { success?: string; error?: string };
        errors?: Record<string, string>;
    }>().props;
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

    const DRAFT_KEY = 'ce_draft_try_on_order';
    const FILES_DRAFT_KEY = 'ce_draft_try_on_order_files';
    const filesHydratedRef = useRef(false);
    const initialDraft = useMemo(
        () =>
            readOrderDraft<{
                modelSource: 'our_model' | 'custom_model';
                selectedLookId: number | null;
                selectedLookName: string;
                instructions: string;
                cloudLink: string;
                name: string;
                email: string;
                company: string;
                phone: string;
            }>(DRAFT_KEY),
        []
    );

    const [modelSource, setModelSource] = useState<'our_model' | 'custom_model'>(
        initialModelImage ? 'custom_model' : (initialDraft?.modelSource ?? 'our_model')
    );
    const [modelImageUrl, setModelImageUrl] = useState<string>(initialModelImage || '');
    const [selectedLookId, setSelectedLookId] = useState<number | null>(
        initialDraft?.selectedLookId !== undefined ? initialDraft.selectedLookId : (matchedInitialLook?.id ?? null)
    );
    const [selectedLookName, setSelectedLookName] = useState<string>(
        initialDraft?.selectedLookName ?? matchedInitialLook?.modelName ?? looks[0]?.modelName ?? ''
    );
    const [selectedTwinId, setSelectedTwinId] = useState<number | null>(null);
    const [studioFilter, setStudioFilter] = useState<'all' | 'looks' | 'twins'>('all');
    const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);

    const activeTwin = useMemo(() => {
        if (selectedTwinId === null) return null;
        return digitalTwins.find((t) => t.id === selectedTwinId) ?? null;
    }, [selectedTwinId, digitalTwins]);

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

    useEffect(() => {
        if (!embedded && isVerifiedClient(clientUser) && consumeAuthReturn()) {
            requestAnimationFrame(() => {
                submitCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }
    }, [embedded, clientUser?.email_verified_at]);

    const [garmentTiles, setGarmentTiles] = useState<GarmentTileItem[]>(() =>
        DEFAULT_TRY_ON_TILES.map((t) => ({
            key: t.key,
            label: t.label,
            sublabel: '',
            file: null,
            previewUrl: null,
        }))
    );

    const handleSetTileFile = useCallback((key: string, file: File | null) => {
        setGarmentTiles((prev) =>
            prev.map((tile) => {
                if (tile.key !== key) return tile;
                return {
                    ...tile,
                    file,
                    previewUrl: file ? URL.createObjectURL(file) : null,
                };
            })
        );
    }, []);

    const handleSetTileSublabel = useCallback((key: string, sublabel: string) => {
        setGarmentTiles((prev) =>
            prev.map((tile) => (tile.key === key ? { ...tile, sublabel } : tile))
        );
    }, []);

    const handleAddCustomTile = useCallback((label: string) => {
        const key = `custom_${Date.now()}`;
        setGarmentTiles((prev) => [
            ...prev,
            {
                key,
                label,
                sublabel: '',
                file: null,
                previewUrl: null,
                isCustom: true,
            },
        ]);
    }, []);

    const handleRemoveCustomTile = useCallback((key: string) => {
        setGarmentTiles((prev) => prev.filter((tile) => tile.key !== key));
    }, []);

    const garmentTop = garmentTiles.find((t) => t.key === 'top')?.file ?? null;
    const garmentBottom = garmentTiles.find((t) => t.key === 'bottom')?.file ?? null;
    const garmentShoes = garmentTiles.find((t) => t.key === 'footwear')?.file ?? null;
    const filledGarmentTiles = useMemo(
        () => garmentTiles.filter((t) => Boolean(t.file)),
        [garmentTiles]
    );

    const [instructions, setInstructions] = useState(initialDraft?.instructions ?? '');
    const [cloudLink, setCloudLink] = useState(initialDraft?.cloudLink ?? '');
    const [showEditContact, setShowEditContact] = useState(false);
    const [name, setName] = useState(initialDraft?.name || clientUser?.name || '');
    const [email, setEmail] = useState(initialDraft?.email || clientUser?.email || '');
    const [company, setCompany] = useState(initialDraft?.company || clientUser?.company || '');
    const [phone, setPhone] = useState(initialDraft?.phone || clientUser?.phone || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(flash?.success ?? null);

    useEffect(() => {
        if (flash?.success) {
            setSuccessMessage(flash.success);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [flash?.success]);

    const saveDraft = useCallback(() => {
        writeOrderDraft(DRAFT_KEY, {
            modelSource,
            selectedLookId,
            selectedLookName,
            instructions,
            cloudLink,
            name,
            email,
            company,
            phone,
        });
    }, [
        modelSource,
        selectedLookId,
        selectedLookName,
        instructions,
        cloudLink,
        name,
        email,
        company,
        phone,
    ]);

    useEffect(() => {
        saveDraft();
    }, [saveDraft]);

    useEffect(() => {
        let active = true;
        readOrderDraftFiles<{
            modelFile?: File | null;
            garmentTop?: File | null;
            garmentBottom?: File | null;
            garmentShoes?: File | null;
        }>(FILES_DRAFT_KEY).then((saved) => {
            if (!active) return;
            if (saved?.modelFile instanceof File) {
                setModelFile(saved.modelFile);
                setModelPreview(URL.createObjectURL(saved.modelFile));
            }
            if (saved?.garmentTop instanceof File) {
                handleSetTileFile('top', saved.garmentTop);
            }
            if (saved?.garmentBottom instanceof File) {
                handleSetTileFile('bottom', saved.garmentBottom);
            }
            if (saved?.garmentShoes instanceof File) {
                handleSetTileFile('footwear', saved.garmentShoes);
            }
            filesHydratedRef.current = true;
        });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!filesHydratedRef.current) return;
        writeOrderDraftFiles(FILES_DRAFT_KEY, {
            modelFile,
            garmentTop,
            garmentBottom,
            garmentShoes,
        });
    }, [modelFile, garmentTop, garmentBottom, garmentShoes]);

    const handleFileWithPreview = (
        file: File | null,
        setFile: (f: File | null) => void,
        setPreview: (url: string | null) => void
    ) => {
        setFile(file);
        if (!file) {
            setPreview(null);
            return;
        }
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
    };

    const handleSelectLook = (look: Look) => {
        setSelectedTwinId(null);
        setSelectedLookId(look.id ?? null);
        setSelectedLookName(look.modelName);
        setIsModelPickerOpen(false);
    };

    const handleSelectTwin = (twin: DigitalTwinModel) => {
        setSelectedTwinId(twin.id);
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
        const extraGarmentMeta: Record<string, { label: string; sublabel: string }> = {};
        garmentTiles.forEach((tile) => {
            if (!tile.file) return;
            if (tile.key === 'top' || tile.key === 'bottom' || tile.key === 'footwear') {
                return;
            }
            extraGarments[tile.key] = tile.file;
            extraGarmentMeta[tile.key] = {
                label: tile.label,
                sublabel: tile.sublabel,
            };
        });

        router.post(
            '/virtual-try-on/order',
            {
                model_source: modelSource,
                try_on_look_id: modelSource === 'our_model' && !activeTwin ? (activeLook?.id ?? null) : null,
                digital_twin_id: modelSource === 'our_model' ? (activeTwin?.id ?? null) : null,
                selected_look_name:
                    modelSource === 'our_model'
                        ? (activeTwin?.name ?? activeLook?.modelName ?? '')
                        : 'Client Uploaded Model',
                model_file: modelSource === 'custom_model' ? modelFile : null,
                model_image_url: modelSource === 'custom_model' && !modelFile ? modelImageUrl : null,
                garment_top: garmentTop,
                garment_bottom: garmentBottom,
                garment_shoes: garmentShoes,
                garment_sublabels: {
                    top: garmentTiles.find((t) => t.key === 'top')?.sublabel ?? '',
                    bottom: garmentTiles.find((t) => t.key === 'bottom')?.sublabel ?? '',
                    shoes: garmentTiles.find((t) => t.key === 'footwear')?.sublabel ?? '',
                },
                extra_garments: extraGarments,
                extra_garment_meta: extraGarmentMeta,
                instructions,
                cloud_link: cloudLink,
                name,
                email,
                company,
                phone,
                submission_page_url: typeof window !== 'undefined' ? window.location.href : '',
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setModelFile(null);
                    setModelPreview(null);
                    setModelImageUrl('');
                    setGarmentTiles(
                        DEFAULT_TRY_ON_TILES.map((t) => ({
                            key: t.key,
                            label: t.label,
                            sublabel: '',
                            file: null,
                            previewUrl: null,
                        }))
                    );
                    setInstructions('');
                    setCloudLink('');
                    if (customModelInputRef.current) {
                        customModelInputRef.current.value = '';
                    }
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
                title="Virtual Try-On Order Submitted"
                message={successMessage}
                onReset={() => setSuccessMessage(null)}
                resetLabel="Submit Another Try-On Order"
                inPortal={embedded}
            />
        );
    }

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            {/* Left 8 Columns: Step 1 (Model), Step 2 (3 Garment Slots + Notes) */}
            <div className="space-y-6 lg:col-span-8">
                {/* STEP 1: Select Model Source (Our Model vs Your Model) */}
                <section className="rounded-3xl border border-ink/10 bg-surface p-5 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.12)] sm:p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 01
                            </span>
                            <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                                Choose Model Source
                            </h2>
                        </div>

                        <div
                            role="tablist"
                            aria-label="Model Source"
                            className="inline-flex rounded-full border border-ink/15 bg-surface-2 p-1"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={modelSource === 'our_model'}
                                onClick={() => setModelSource('our_model')}
                                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                                    modelSource === 'our_model'
                                        ? 'bg-ink text-white shadow-xs'
                                        : 'text-subtle hover:text-ink'
                                }`}
                            >
                                <UserCheck size={13} />
                                Use Our Model
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={modelSource === 'custom_model'}
                                onClick={() => setModelSource('custom_model')}
                                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                                    modelSource === 'custom_model'
                                        ? 'bg-ink text-white shadow-xs'
                                        : 'text-subtle hover:text-ink'
                                }`}
                            >
                                <UserPlus size={13} />
                                Use My Model
                            </button>
                        </div>
                    </div>

                    {modelSource === 'our_model' ? (
                        !isModelPickerOpen && (activeTwin || activeLook) ? (
                            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/[0.04] p-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div
                                        className="h-14 w-11 shrink-0 overflow-hidden rounded-xl border border-ink/10"
                                        style={{ background: TRY_ON_STAGE_BACKGROUND }}
                                    >
                                        {activeTwin ? (
                                            <TwinSpriteCrop
                                                twin={activeTwin}
                                                className="h-full w-full object-contain"
                                            />
                                        ) : activeLook ? (
                                            <img
                                                src={activeLook.model}
                                                alt={activeLook.modelName}
                                                className="h-full w-full object-contain object-bottom"
                                            />
                                        ) : null}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="truncate text-sm font-bold text-ink">
                                                {activeTwin?.name ?? activeLook?.modelName}
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary-ink">
                                                <Check size={10} /> Selected Model
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-2xs text-subtle">
                                            {activeTwin
                                                ? `Studio Digital Twin · Look ${activeTwin.lookNumber}`
                                                : `Studio Try-On Look · ${looks.length + digitalTwins.length} studio models available`}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsModelPickerOpen(true)}
                                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:border-primary/40 hover:bg-surface-2"
                                >
                                    <ArrowLeftRight size={13} />
                                    Change Model
                                </button>
                            </div>
                        ) : (
                        <div className="mt-4 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                {digitalTwins.length > 0 && (
                                    <div className="inline-flex rounded-xl border border-ink/10 bg-surface-2 p-1 text-2xs font-bold">
                                        {[
                                            {
                                                id: 'all' as const,
                                                label: `All Studio Models (${looks.length + digitalTwins.length})`,
                                            },
                                            {
                                                id: 'looks' as const,
                                                label: `Try-On Looks (${looks.length})`,
                                            },
                                            {
                                                id: 'twins' as const,
                                                label: `Studio Digital Twins (${digitalTwins.length})`,
                                            },
                                        ].map((tab) => (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => setStudioFilter(tab.id)}
                                                className={`cursor-pointer rounded-lg px-2.5 py-1 transition-all ${
                                                    studioFilter === tab.id
                                                        ? 'bg-ink text-white shadow-xs'
                                                        : 'text-subtle hover:text-ink'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {(activeTwin || activeLook) && (
                                    <button
                                        type="button"
                                        onClick={() => setIsModelPickerOpen(false)}
                                        className="cursor-pointer text-xs font-bold text-primary hover:underline"
                                    >
                                        Done
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                                {studioFilter !== 'twins' &&
                                    looks.map((look) => {
                                        const isSelected =
                                            !activeTwin &&
                                            ((activeLook?.id && activeLook.id === look.id) ||
                                                activeLook?.modelName === look.modelName);

                                        return (
                                            <button
                                                key={`look-${look.id ?? look.modelName}`}
                                                type="button"
                                                onClick={() => handleSelectLook(look)}
                                                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                                    isSelected
                                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                                        : 'border-ink/10 bg-surface hover:border-ink/35'
                                                }`}
                                            >
                                                <div
                                                    className="relative aspect-[4/5] w-full overflow-hidden"
                                                    style={{ background: TRY_ON_STAGE_BACKGROUND }}
                                                >
                                                    <img
                                                        src={look.model}
                                                        alt={look.modelName}
                                                        className="h-full w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                    {isSelected && (
                                                        <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                            <Check size={11} strokeWidth={3} />
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="px-2 py-1.5">
                                                    <p className="truncate text-2xs font-bold text-ink">
                                                        {look.modelName}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}

                                {studioFilter !== 'looks' &&
                                    digitalTwins.map((twin) => {
                                        const isSelected = activeTwin?.id === twin.id;

                                        return (
                                            <button
                                                key={`twin-${twin.id}`}
                                                type="button"
                                                onClick={() => handleSelectTwin(twin)}
                                                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                                    isSelected
                                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                                        : 'border-ink/10 bg-surface hover:border-ink/35'
                                                }`}
                                            >
                                                <div
                                                    className="relative aspect-[4/5] w-full overflow-hidden"
                                                    style={{ background: TRY_ON_STAGE_BACKGROUND }}
                                                >
                                                    <TwinSpriteCrop
                                                        twin={twin}
                                                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                    {isSelected && (
                                                        <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                            <Check size={11} strokeWidth={3} />
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="px-2 py-1.5">
                                                    <p className="truncate text-2xs font-bold text-ink">
                                                        {twin.name}
                                                    </p>
                                                    <p className="truncate text-[10px] text-subtle">
                                                        Studio Twin
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                            </div>
                        </div>
                        )
                    ) : (
                        <div className="mt-4">
                            {myBuiltModels.length > 0 && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-2xs font-bold uppercase tracking-wider text-primary">
                                            Your Built Digital Twins ({myBuiltModels.length})
                                        </span>
                                        <span className="text-2xs text-subtle">
                                            Click any completed asset to use as model
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                                        {myBuiltModels.map((asset, idx) => {
                                            const isPicked = !modelFile && modelImageUrl === asset.url;
                                            return (
                                                <button
                                                    key={`${asset.url}-${idx}`}
                                                    type="button"
                                                    onClick={() => {
                                                        handleFileWithPreview(null, setModelFile, setModelPreview);
                                                        setModelImageUrl(asset.url);
                                                    }}
                                                    className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                                        isPicked
                                                            ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                                                            : 'border-ink/10 bg-surface hover:border-ink/35'
                                                    }`}
                                                >
                                                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-2">
                                                        <img
                                                            src={asset.url}
                                                            alt={asset.label}
                                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                        />
                                                        {isPicked && (
                                                            <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                                                                <Check size={11} strokeWidth={3} />
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="px-2 py-1.5">
                                                        <p className="truncate text-[10px] font-bold text-ink">
                                                            {asset.label}
                                                        </p>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            <input
                                ref={customModelInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                                onChange={(e) =>
                                    handleFileWithPreview(
                                        e.target.files?.[0] ?? null,
                                        setModelFile,
                                        setModelPreview
                                    )
                                }
                                className="hidden"
                            />

                            {modelFile && modelPreview ? (
                                <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/[0.04] p-3">
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        <img
                                            src={modelPreview}
                                            alt="Uploaded client model"
                                            className="h-16 w-14 shrink-0 rounded-xl border border-ink/10 object-cover"
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-bold text-ink">
                                                {modelFile.name}
                                            </p>
                                            <p className="mt-0.5 text-2xs text-subtle">
                                                {(modelFile.size / (1024 * 1024)).toFixed(2)} MB • High-res model photo attached
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => customModelInputRef.current?.click()}
                                            className="cursor-pointer rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-2xs font-bold text-ink hover:border-primary hover:text-primary"
                                        >
                                            Replace
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleFileWithPreview(null, setModelFile, setModelPreview);
                                                if (customModelInputRef.current) {
                                                    customModelInputRef.current.value = '';
                                                }
                                            }}
                                            className="cursor-pointer rounded-full p-1.5 text-danger hover:bg-danger-soft"
                                            aria-label="Remove model photo"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ) : modelImageUrl ? (
                                <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/[0.04] p-3">
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        <img
                                            src={modelImageUrl}
                                            alt="Selected Digital Twin asset"
                                            className="h-16 w-14 shrink-0 rounded-xl border border-ink/10 object-cover"
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-bold text-ink">
                                                Digital Twin Studio Asset
                                            </p>
                                            <p className="mt-0.5 text-2xs text-subtle">
                                                Imported directly from your completed Asset Gallery
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => customModelInputRef.current?.click()}
                                            className="cursor-pointer rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-2xs font-bold text-ink hover:border-primary hover:text-primary"
                                        >
                                            Replace
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModelImageUrl('')}
                                            className="cursor-pointer rounded-full p-1.5 text-danger hover:bg-danger-soft"
                                            aria-label="Remove studio asset"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => customModelInputRef.current?.click()}
                                    className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-ink/20 bg-surface-2 px-4 py-3.5 text-left transition-colors hover:border-primary hover:bg-primary/5"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                            <ImagePlus size={18} />
                                        </div>
                                        <div>
                                            <span className="block text-xs font-bold text-ink">
                                                Upload Your Model Photo
                                            </span>
                                            <span className="block text-2xs text-subtle">
                                                High-quality full-body photo (JPG, PNG, WEBP, TIFF, PSD • Max 25MB)
                                            </span>
                                        </div>
                                    </div>
                                    <span className="hidden shrink-0 rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-2xs font-bold text-ink sm:inline-flex">
                                        Choose File
                                    </span>
                                </button>
                            )}

                            {errors?.model_file && (
                                <p className="mt-2 text-xs font-semibold text-danger">
                                    {errors.model_file}
                                </p>
                            )}
                        </div>
                    )}
                </section>

                {/* STEP 2: Labeled Garment & Styling Reference Grid */}
                <section className="rounded-3xl border border-ink/10 bg-surface p-5 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.12)] sm:p-6">
                    <div className="flex flex-wrap items-end justify-between gap-2 border-b border-ink/10 pb-3.5">
                        <div>
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 02
                            </span>
                            <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                                Garments &amp; Styling References
                            </h2>
                            <p className="mt-0.5 text-xs text-subtle">
                                Click any tile to upload a garment or styling reference, and add item labels (e.g. &ldquo;shirt&rdquo;, &ldquo;blazer&rdquo;).
                            </p>
                        </div>
                        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-2xs font-bold text-ink">
                            {filledGarmentTiles.length} attached
                        </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <TryOnGarmentTileGrid
                                modelTile={{
                                    imageUrl:
                                        modelSource === 'our_model'
                                            ? (activeTwin?.spriteUrl ?? activeLook?.model ?? null)
                                            : (modelPreview ?? (modelImageUrl || null)),
                                    twin: modelSource === 'our_model' ? activeTwin : null,
                                    label:
                                        modelSource === 'our_model'
                                            ? (activeTwin?.name ?? activeLook?.modelName ?? 'Studio Model')
                                            : 'Model',
                                    sublabel:
                                        modelSource === 'our_model'
                                            ? activeTwin
                                                ? 'Studio Twin'
                                                : 'Studio Look'
                                            : modelFile
                                              ? 'Uploaded'
                                              : modelImageUrl
                                                ? 'Built Twin'
                                                : undefined,
                                    canRemove: modelSource === 'custom_model' && Boolean(modelFile || modelImageUrl),
                                    onPickModel: () => {
                                        if (modelSource === 'custom_model') {
                                            customModelInputRef.current?.click();
                                        } else {
                                            setIsModelPickerOpen(true);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }
                                    },
                                    onClearModel: () => {
                                        handleFileWithPreview(null, setModelFile, setModelPreview);
                                        setModelImageUrl('');
                                        if (customModelInputRef.current) {
                                            customModelInputRef.current.value = '';
                                        }
                                    },
                                }}
                                tiles={garmentTiles}
                                onSetTileFile={handleSetTileFile}
                                onSetTileSublabel={handleSetTileSublabel}
                                onAddCustomTile={handleAddCustomTile}
                                onRemoveCustomTile={handleRemoveCustomTile}
                                error={errors?.garment_top || errors?.garment_bottom || errors?.garment_shoes}
                            />
                        </div>

                        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-ink/10 bg-surface-2/60 p-4 lg:col-span-5">
                            <div className="space-y-3">
                                <div>
                                    <span className="block text-2xs font-bold uppercase tracking-wider text-primary">
                                        Outfit &amp; Reference Stack
                                    </span>
                                    <p className="mt-0.5 text-2xs text-subtle">
                                        Click any tile on the left to upload, then click its label to name the item.
                                    </p>
                                </div>

                                {filledGarmentTiles.length > 0 ? (
                                    <div className="space-y-1.5">
                                        {filledGarmentTiles.map((tile) => (
                                            <div
                                                key={tile.key}
                                                className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-surface px-2.5 py-1.5 text-xs"
                                            >
                                                <div className="flex min-w-0 items-center gap-2">
                                                    {tile.previewUrl && (
                                                        <img
                                                            src={tile.previewUrl}
                                                            alt={tile.label}
                                                            className="h-7 w-7 shrink-0 rounded-lg object-cover"
                                                        />
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-ink">
                                                            {tile.label}
                                                        </p>
                                                        {tile.sublabel && (
                                                            <p className="truncate text-[11px] text-subtle">
                                                                {tile.sublabel}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSetTileFile(tile.key, null)}
                                                    className="cursor-pointer text-[11px] font-semibold text-danger hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-ink/15 bg-surface/70 px-3 py-4 text-center text-2xs text-subtle">
                                        No garment or reference tiles uploaded yet.
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3 border-t border-ink/10 pt-3">
                                <div>
                                    <label className="flex items-center gap-1.5 text-xs font-bold text-ink">
                                        <Folder size={13} className="text-primary" />
                                        Cloud Folder Link (Optional)
                                    </label>
                                    <input
                                        type="url"
                                        value={cloudLink}
                                        onChange={(e) => setCloudLink(e.target.value)}
                                        placeholder="https://drive.google.com/..."
                                        className="mt-1.5 h-9 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink placeholder:text-subtle/50 focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-ink">
                                        Styling &amp; Fit Notes (Optional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={instructions}
                                        onChange={(e) => {
                                            setInstructions(e.target.value);
                                            e.currentTarget.style.height = 'auto';
                                            e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
                                        }}
                                        placeholder="e.g. Tuck the top into the trousers, relaxed sleeve drape, neutral studio lighting..."
                                        className="mt-1.5 min-h-14 max-h-48 w-full resize-y rounded-xl border border-ink/15 bg-surface px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-subtle/50 focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Right 4 Columns: Sticky Order Summary & Contact Form */}
            <div className="lg:col-span-4">
                <div
                    ref={submitCardRef}
                    className={`sticky space-y-4 rounded-3xl border border-ink/10 bg-surface-2 p-5 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] sm:p-6 ${
                        embedded ? 'top-20' : 'top-28'
                    }`}
                >
                    <div>
                        <p className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                            Order Summary
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-ink">
                            Custom Virtual Try-On Order
                        </h3>
                    </div>

                    {modelSource === 'our_model' && activeTwin ? (
                        <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                            <div
                                className="h-14 w-11 shrink-0 overflow-hidden rounded-xl"
                                style={{ background: TRY_ON_STAGE_BACKGROUND }}
                            >
                                <TwinSpriteCrop
                                    twin={activeTwin}
                                    className="h-full w-full object-contain"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                    Studio Digital Twin
                                </p>
                                <p className="truncate text-xs font-bold text-ink">
                                    {activeTwin.name}
                                </p>
                            </div>
                        </div>
                    ) : modelSource === 'our_model' && activeLook ? (
                        <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                            <div
                                className="h-14 w-11 shrink-0 overflow-hidden rounded-xl"
                                style={{ background: TRY_ON_STAGE_BACKGROUND }}
                            >
                                <img
                                    src={activeLook.model}
                                    alt={activeLook.modelName}
                                    className="h-full w-full object-contain object-bottom"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                    Studio Model
                                </p>
                                <p className="truncate text-xs font-bold text-ink">
                                    {activeLook.modelName}
                                </p>
                            </div>
                        </div>
                    ) : modelPreview && modelFile ? (
                        <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                            <img
                                src={modelPreview}
                                alt="Your uploaded model"
                                className="h-14 w-11 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                    Your Model
                                </p>
                                <p className="truncate text-xs font-bold text-ink">{modelFile.name}</p>
                            </div>
                        </div>
                    ) : modelImageUrl ? (
                        <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                            <img
                                src={modelImageUrl}
                                alt="Selected Digital Twin asset"
                                className="h-14 w-11 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                    Your Built Digital Twin
                                </p>
                                <p className="truncate text-xs font-bold text-ink">
                                    Studio Deliverable Asset
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-3">
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                <UserPlus size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                    Your Model
                                </p>
                                <p className="truncate text-xs font-semibold text-subtle">
                                    Upload your model in Step 01
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-1.5 text-2xs">
                        {filledGarmentTiles.length > 0 ? (
                            filledGarmentTiles.map((tile) => (
                                <span
                                    key={tile.key}
                                    className="inline-flex items-center gap-1 rounded-xl border border-primary/35 bg-primary/[0.06] px-2.5 py-1 font-semibold text-ink"
                                >
                                    <span>{tile.label}</span>
                                    {tile.sublabel && (
                                        <span className="text-subtle">· {tile.sublabel}</span>
                                    )}
                                </span>
                            ))
                        ) : (
                            ['Top', 'Jacket', 'Bottom', 'Footwear'].map((label) => (
                                <span
                                    key={label}
                                    className="rounded-xl border border-ink/10 bg-surface px-2.5 py-1 font-semibold text-subtle"
                                >
                                    {label}
                                </span>
                            ))
                        )}
                    </div>

                    <div className="space-y-2 rounded-2xl border border-ink/10 bg-surface p-3">
                        <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                                <Coins size={13} className="text-primary" />
                                Try-On Credit Cost
                            </span>
                            <span className="font-bold text-primary tabular-nums">
                                {CREDITS_PER_TRY_ON} Credits
                            </span>
                        </div>
                        {clientUser && (
                            <div className="space-y-1 border-t border-ink/10 pt-2">
                                <div className="flex items-center justify-between text-2xs text-subtle">
                                    <span>Your Wallet Balance</span>
                                    <span className="font-bold text-ink tabular-nums">
                                        {(clientUser.credits_balance ?? 0).toLocaleString()} Credits
                                    </span>
                                </div>
                                {CREDITS_PER_TRY_ON > (clientUser.credits_balance ?? 0) && (
                                    <div className="flex items-center justify-between rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px]">
                                        <span className="font-semibold text-amber-900">
                                            Balance after order:{' '}
                                            {((clientUser.credits_balance ?? 0) - CREDITS_PER_TRY_ON).toLocaleString()}{' '}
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
                    <div className="space-y-3 border-t border-ink/10 pt-4">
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
                                className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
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
                                className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                            />
                            {errors?.email && (
                                <p className="mt-1 text-xs text-danger">{errors.email}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="block text-xs font-bold text-ink">Brand / Company</label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                    placeholder="Atelier Studio"
                                    className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-ink">Phone / WhatsApp</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+1 (555) 000-0000"
                                    className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>
                    )}

                    {!embedded && (
                        <OrderAuthNotice
                            user={auth?.user}
                            fallbackPath="/virtual-try-on/order"
                            onBeforeNavigate={saveDraft}
                        />
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full cursor-pointer rounded-full bg-primary py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-primary-foreground shadow-[0_12px_28px_-10px_var(--color-primary)] transition-all hover:brightness-110 disabled:opacity-50"
                    >
                        {isSubmitting
                            ? 'Submitting Order...'
                            : !clientUser
                              ? 'Sign in & Submit Order'
                              : `Confirm Order (${CREDITS_PER_TRY_ON} Credits)`}
                    </button>
                </div>
            </div>
        </form>
    );
}
