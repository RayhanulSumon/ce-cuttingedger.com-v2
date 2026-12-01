import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertCircle,
    Check,
    ChevronDown,
    Coins,
    Eye,
    FileUp,
    Focus,
    Folder,
    ImagePlus,
    Plus,
    ShoppingBag,
    Sparkles,
    Trash2,
    X,
} from 'lucide-react';
import { TwinSpriteCrop } from '@/Components/Landing/DigitalTwins/TwinSpriteCrop';
import { getShortPoseName } from '@/Components/Landing/DigitalTwins/TwinPoseStage';
import { DigitalTwinModel } from '@/Components/Landing/DigitalTwins/twins';

export const DEFAULT_POSES = ['Front', 'Side', 'Close-Up', 'Back', 'Detail'] as const;

export const CREDITS_PER_POSE = 5;

export function getPoseCreditCost(poses: readonly string[]): number {
    return poses.length * CREDITS_PER_POSE;
}

export const ADDITIONAL_POSES = [
    '3/4 Angle',
    'Hands on Hips',
    'Full Profile',
    'Waist-Up',
    'Lower Body',
    'Editorial Lean',
    'Seated',
    'Over-the-Shoulder',
    'Back 3/4',
    'Studio Portrait',
    'Dynamic Motion',
] as const;

export const ALL_POSES: readonly string[] = [...DEFAULT_POSES, ...ADDITIONAL_POSES];

export interface PoseCategory {
    name: string;
    icon: 'catalog' | 'editorial' | 'detail';
    poses: string[];
}

export const POSE_CATEGORIES: PoseCategory[] = [
    {
        name: 'E-Commerce Catalog',
        icon: 'catalog',
        poses: ['3/4 Angle', 'Hands on Hips', 'Full Profile', 'Waist-Up', 'Lower Body'],
    },
    {
        name: 'Editorial & Lookbook',
        icon: 'editorial',
        poses: ['Editorial Lean', 'Seated', 'Over-the-Shoulder', 'Back 3/4'],
    },
    {
        name: 'Detail & Beauty',
        icon: 'detail',
        poses: ['Studio Portrait', 'Dynamic Motion'],
    },
];

export interface PoseMeta {
    shortName: string;
    title: string;
    subtitle: string;
    angleBadge: string;
    description: string;
    lens: string;
    bestFor: string;
    imagePath: string;
}

export const POSE_METADATA: Record<string, PoseMeta> = {
    Front: {
        shortName: 'Front',
        title: 'Front View (0°)',
        subtitle: 'Hero Full-Body',
        angleBadge: '0° Frontal',
        description: 'Direct eye-level frontal perspective. Symmetrical posture capturing full silhouette, length, and garment fit. Essential primary hero shot for e-commerce listings.',
        lens: '85mm f/2.0 Studio Prime',
        bestFor: 'E-commerce hero & catalog lead image',
        imagePath: '/images/poses/front.jpg',
    },
    Side: {
        shortName: 'Side',
        title: 'Side Profile (45°)',
        subtitle: '3/4 Semi-Turn',
        angleBadge: '45° Profile',
        description: 'Three-quarter angled posture. Displays side seam drape, sleeve shape, shoulder contour, and garment depth without obscuring front design.',
        lens: '70mm f/2.8 Soft Key',
        bestFor: 'Catalog secondary shot & jacket profiles',
        imagePath: '/images/poses/side.jpg',
    },
    'Close-Up': {
        shortName: 'Close-Up',
        title: 'Close-Up Portrait',
        subtitle: 'Bust & Neckline',
        angleBadge: 'Portrait Crop',
        description: 'Head-to-chest portrait crop. Highlights facial likeness, makeup styling, collar lapels, necklace accents, and neckline tailoring.',
        lens: '105mm f/2.8 Macro Portrait',
        bestFor: 'Beauty campaigns, eyewear & accessories',
        imagePath: '/images/poses/close-up.jpg',
    },
    Back: {
        shortName: 'Back',
        title: 'Back View (180°)',
        subtitle: 'Rear Silhouette',
        angleBadge: '180° Rear View',
        description: 'Direct rear camera perspective. Showcases back design elements, hood drape, yoke seams, rear pockets, and hemlines.',
        lens: '85mm f/2.0 Studio Strobe',
        bestFor: 'Rear apparel details & back graphics',
        imagePath: '/images/poses/back.jpg',
    },
    Detail: {
        shortName: 'Detail',
        title: 'Garment Detail',
        subtitle: 'Mid-Torso Macro',
        angleBadge: 'Macro Detail',
        description: 'Close-up mid-body crop. Showcases luxury fabric weave texture, zipper hardware, button stitching, and tailoring craftsmanship.',
        lens: '90mm f/4.0 Studio Strobe',
        bestFor: 'Fabric luxury zoom & craftsmanship',
        imagePath: '/images/poses/detail.jpg',
    },
    '3/4 Angle': {
        shortName: '3/4 Angle',
        title: 'Three-Quarter Angle',
        subtitle: '45° Off-Axis',
        angleBadge: '45° Semi-Turn',
        description: 'Turned posture popular for streetwear and outerwear to display sleeve graphics, side panels, and outer pockets.',
        lens: '70mm f/2.8 Prime',
        bestFor: 'Outerwear & streetwear lookbooks',
        imagePath: '/images/poses/side.jpg',
    },
    'Hands on Hips': {
        shortName: 'Hands on Hips',
        title: 'Confident Power Stance',
        subtitle: 'Power Stance',
        angleBadge: 'Power Stance',
        description: 'Authoritative front stance with hands placed at waistline, drawing focus to waistbands, cuffs, and belt details.',
        lens: '85mm f/2.0 Studio',
        bestFor: 'Activewear & contemporary suits',
        imagePath: '/images/poses/front.jpg',
    },
    'Full Profile': {
        shortName: 'Full Profile',
        title: '90° Pure Profile',
        subtitle: '90° True Side',
        angleBadge: '90° Profile',
        description: 'Exact 90-degree side profile shot. Cleanly showcases trouser fit, shoe profiles, side seams, and silhouette projection.',
        lens: '105mm f/2.8 Studio',
        bestFor: 'Tailored trousers & footwear silhouette',
        imagePath: '/images/poses/side.jpg',
    },
    'Waist-Up': {
        shortName: 'Waist-Up',
        title: 'Waist-Up Catalog Crop',
        subtitle: 'Tops & Shirts',
        angleBadge: 'Waist-Up Crop',
        description: 'Framing from head to waist. Designed for shirts, knitwear, blazers, and jewelry where upper-body fit is the focus.',
        lens: '85mm f/2.4 Studio',
        bestFor: 'Tops, shirts, blazers & knitwear',
        imagePath: '/images/poses/front.jpg',
    },
    'Lower Body': {
        shortName: 'Lower Body',
        title: 'Lower Body & Footwear',
        subtitle: 'Trousers & Shoes',
        angleBadge: 'Waist-to-Toe',
        description: 'Framing from waist down to footwear. Showcases denim washes, trouser drape, skirt hems, and footwear styling.',
        lens: '70mm f/2.8 Studio',
        bestFor: 'Denim, trousers, skirts & footwear',
        imagePath: '/images/poses/side.jpg',
    },
    'Editorial Lean': {
        shortName: 'Editorial Lean',
        title: 'Relaxed Studio Lean',
        subtitle: 'Relaxed Stance',
        angleBadge: 'Editorial Lean',
        description: 'Casual pose with weight shifted to back foot, evoking contemporary high-end luxury catalog styling.',
        lens: '70mm f/2.0 Soft',
        bestFor: 'Minimalist luxury collections',
        imagePath: '/images/poses/side.jpg',
    },
    Seated: {
        shortName: 'Seated',
        title: 'Relaxed Studio Seated',
        subtitle: 'Studio Chair',
        angleBadge: 'Studio Seated',
        description: 'Editorial seated posture showing how garments crease, stretch, and sit in relaxed everyday wear.',
        lens: '85mm f/2.4 Key Light',
        bestFor: 'Casual tailoring & loungewear',
        imagePath: '/images/poses/side.jpg',
    },
    'Over-the-Shoulder': {
        shortName: 'Over-the-Shoulder',
        title: 'Rear Turned Glance',
        subtitle: 'Glance Back',
        angleBadge: 'Over-Shoulder',
        description: 'Model facing away from camera while looking back over the shoulder. Ideal for back interest with facial identity.',
        lens: '85mm f/1.8 Soft Portrait',
        bestFor: 'Backless apparel, hoods & necklines',
        imagePath: '/images/poses/back.jpg',
    },
    'Back 3/4': {
        shortName: 'Back 3/4',
        title: 'Back Three-Quarter',
        subtitle: 'Rear 45° Angle',
        angleBadge: 'Rear 3/4',
        description: 'Turned three-quarter rear perspective showing shoulder blades, side seam curvature, and rear pockets together.',
        lens: '85mm f/2.8 Strobe',
        bestFor: 'Hoodies, jackets & backpacks',
        imagePath: '/images/poses/back.jpg',
    },
    'Studio Portrait': {
        shortName: 'Studio Portrait',
        title: 'Beauty Headshot',
        subtitle: 'Head & Shoulders',
        angleBadge: 'Beauty Headshot',
        description: 'Tight studio beauty lighting focusing strictly on facial likeness, ear jewelry, collars, and makeup tone.',
        lens: '135mm f/2.0 Bokeh',
        bestFor: 'Beauty, sunglasses & high jewelry',
        imagePath: '/images/poses/close-up.jpg',
    },
    'Dynamic Motion': {
        shortName: 'Dynamic Motion',
        title: 'Expressive Motion Turn',
        subtitle: 'Action Spin',
        angleBadge: 'Dynamic Motion',
        description: 'Spirited turn or twist designed to show fabric volume, pleated skirts, and loose outerwear flairs.',
        lens: '50mm f/1.4 High Speed',
        bestFor: 'Dresses, scarves & athletic wear',
        imagePath: '/images/poses/front.jpg',
    },
};

interface DigitalTwinPoseReferenceSectionProps {
    stepLabel: string;
    selectedPoses: string[];
    onTogglePose: (pose: string) => void;
    onSetSelectedPoses?: (poses: string[]) => void;
    poseFiles?: Record<string, File>;
    poseErrors?: Record<string, string>;
    onSetPoseFile?: (pose: string, file: File | null) => void;
    onReassignPoseFile?: (fromPose: string, toPose: string) => void;
    onBulkAddFiles?: (files: File[]) => void;
    isReferenceRequired?: boolean;
    referenceError?: string | null;
    cloudLink: string;
    onCloudLinkChange: (value: string) => void;
    instructions: string;
    onInstructionsChange: (value: string) => void;
    sectionRef?: React.RefObject<HTMLDivElement | null>;
    demoTwin?: any;
}

interface PoseCardProps {
    pose: string;
    isSelected: boolean;
    isExtraPose: boolean;
    isReferenceRequired: boolean;
    demoTwin?: DigitalTwinModel | null;
    file?: File;
    errorMessage?: string | null;
    index: number;
    totalCount: number;
    onToggle: () => void;
    onSelectFile: (file: File | null) => void;
}

function PoseDemoPopover({
    meta,
    popoverPosition,
    arrowPosition,
}: {
    meta: PoseMeta;
    popoverPosition: string;
    arrowPosition: string;
}) {
    return (
        <div
            className={`pointer-events-none absolute bottom-full z-50 mb-2.5 w-60 opacity-0 transition-all duration-150 group-hover/demo:opacity-100 ${popoverPosition}`}
        >
            <div className="rounded-2xl border border-line bg-surface p-2.5 text-left text-ink shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                <div className="relative h-40 w-full overflow-hidden rounded-xl border border-line/60 bg-surface-2">
                    <img
                        src={meta.imagePath}
                        alt={meta.title}
                        className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2 text-white">
                        <span className="rounded bg-primary/95 px-1.5 py-0.5 text-[8.5px] font-bold text-white">
                            {meta.angleBadge}
                        </span>
                    </div>
                </div>
                <div className="mt-2 px-0.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                            {meta.title}
                        </span>
                        <span className="text-[9px] font-medium text-subtle">{meta.lens}</span>
                    </div>
                    <p className="mt-1 text-2xs leading-relaxed text-subtle">
                        {meta.description}
                    </p>
                </div>
                <div
                    className={`absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-line bg-surface ${arrowPosition}`}
                />
            </div>
        </div>
    );
}

function PoseCard({
    pose,
    isSelected,
    isExtraPose,
    isReferenceRequired,
    demoTwin,
    file,
    errorMessage,
    index,
    totalCount,
    onToggle,
    onSelectFile,
}: PoseCardProps) {
    const meta = POSE_METADATA[pose] ?? POSE_METADATA['Front'];
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const matchedStudioPose = useMemo(() => {
        if (isReferenceRequired || !isSelected || !demoTwin?.poses) {
            return null;
        }
        return demoTwin.poses.find((p) => getShortPoseName(p.id) === pose) ?? null;
    }, [isReferenceRequired, isSelected, demoTwin, pose]);

    const previewUrl = useMemo(() => {
        if (!file || !file.type.startsWith('image/')) {
            return null;
        }
        return URL.createObjectURL(file);
    }, [file]);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const isFirst = index === 0;
    const isLast = index >= totalCount - 2;

    const popoverPosition = isFirst
        ? 'left-0 translate-x-0'
        : isLast
          ? 'right-0 left-auto translate-x-0'
          : 'left-1/2 -translate-x-1/2';

    const arrowPosition = isFirst
        ? 'left-8 -translate-x-1/2'
        : isLast
          ? 'right-8 translate-x-1/2'
          : 'left-1/2 -translate-x-1/2';

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(true);
            }}
            onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
            }}
            onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) {
                    onSelectFile(dropped);
                }
            }}
            className={`relative flex flex-col rounded-xl border p-1.5 transition-all duration-150 ${
                errorMessage
                    ? 'border-danger bg-danger/[0.04]'
                    : isDragging
                      ? 'border-primary bg-primary/10 ring-2 ring-primary/25'
                      : isSelected
                        ? 'border-primary/60 bg-primary/[0.03] ring-1 ring-primary/20 shadow-xs'
                        : 'border-ink/12 bg-surface opacity-85 hover:border-ink/25 hover:opacity-100'
            }`}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                onChange={(e) => {
                    const selected = e.target.files?.[0] ?? null;
                    if (selected) {
                        onSelectFile(selected);
                    }
                    e.currentTarget.value = '';
                }}
                className="hidden"
            />

            {/* Top Row: Clickable Checkbox + Pose Name (toggles selection & credit billing) */}
            <div className="flex items-center justify-between gap-1 px-0.5">
                <button
                    type="button"
                    onClick={onToggle}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
                    title={isSelected ? `Deselect ${pose}` : `Select ${pose} (+${CREDITS_PER_POSE} Cr)`}
                >
                    <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-colors ${
                            isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-ink/25 bg-surface'
                        }`}
                    >
                        {isSelected && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span className="truncate text-xs font-bold text-ink">{pose}</span>
                </button>

                {isExtraPose && (
                    <button
                        type="button"
                        onClick={onToggle}
                        aria-label={`Remove ${pose}`}
                        title={`Remove ${pose}`}
                        className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full text-subtle transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                        <X size={12} />
                    </button>
                )}
            </div>

            {/* Clean 3:4 Reference Upload Surface */}
            <div
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inputRef.current?.click();
                    }
                }}
                title={
                    file
                        ? `Reference: ${file.name} (Click to replace)`
                        : `Upload reference photo for ${pose} (auto-selects pose)`
                }
                className={`group/upload relative mt-1.5 h-28 w-full cursor-pointer overflow-hidden rounded-lg transition-colors sm:h-32 ${
                    file
                        ? 'bg-surface-2'
                        : 'bg-surface-2/60 hover:bg-primary/[0.06]'
                }`}
            >
                {previewUrl ? (
                    <>
                        <img
                            src={previewUrl}
                            alt={`${pose} reference`}
                            className="h-full w-full object-cover object-top"
                        />
                        <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/45 opacity-0 transition-opacity group-hover/upload:opacity-100">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    inputRef.current?.click();
                                }}
                                aria-label={`Replace ${pose} photo`}
                                title="Replace photo"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white text-ink shadow transition-transform hover:scale-105"
                            >
                                <ImagePlus size={13} />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectFile(null);
                                }}
                                aria-label={`Remove ${pose} photo`}
                                title="Remove photo"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-danger text-white shadow transition-transform hover:scale-105"
                            >
                                <Trash2 size={13} />
                            </button>
                        </div>
                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-ink/80 px-1.5 py-0.5 text-[8.5px] font-bold text-white backdrop-blur-xs shadow-xs">
                            Custom Ref
                        </span>
                    </>
                ) : file ? (
                    <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                        <Check size={16} className="text-emerald-600" />
                        <span className="mt-1 line-clamp-2 text-[10px] font-semibold text-ink">
                            {file.name}
                        </span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelectFile(null);
                            }}
                            className="mt-1 text-[9px] font-bold text-danger hover:underline"
                        >
                            Remove
                        </button>
                    </div>
                ) : matchedStudioPose && demoTwin ? (
                    <div
                        className="relative h-full w-full"
                        style={{ background: matchedStudioPose.backdrop }}
                    >
                        <TwinSpriteCrop
                            twin={demoTwin}
                            pose={matchedStudioPose}
                            className="h-full w-full object-contain"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover/upload:opacity-100">
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-ink shadow">
                                <ImagePlus size={11} />
                                Custom Ref
                            </span>
                        </div>
                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-primary/90 px-1.5 py-0.5 text-[8.5px] font-bold text-white shadow-xs">
                            Studio Pose
                        </span>
                    </div>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                        <ImagePlus
                            size={16}
                            className="text-subtle transition-transform group-hover/upload:scale-110 group-hover/upload:text-primary"
                        />
                        <span className="mt-1.5 text-[11px] font-semibold text-ink">
                            {isDragging
                                ? 'Drop photo'
                                : isReferenceRequired
                                  ? isSelected
                                    ? 'Upload Ref *'
                                    : 'Add Ref Photo'
                                  : isSelected
                                    ? 'Studio Pose'
                                    : 'Add Ref Photo'}
                        </span>
                        <span
                            className={`text-[10px] ${
                                isReferenceRequired && isSelected
                                    ? 'font-semibold text-danger'
                                    : 'text-subtle'
                            }`}
                        >
                            {isReferenceRequired
                                ? isSelected
                                    ? 'Required'
                                    : 'Upload to select'
                                : isSelected
                                  ? '+ Add Ref (Opt)'
                                  : 'Optional'}
                        </span>
                    </div>
                )}
            </div>

            {/* Minimal Footer: Hover Demo + Credit Cost */}
            <div className="mt-1.5 flex items-center justify-between px-0.5">
                <div className="group/demo relative inline-flex items-center">
                    <span className="inline-flex cursor-help items-center gap-1 text-[10px] font-medium text-subtle transition-colors hover:text-primary">
                        <Eye size={11} />
                        <span>Demo</span>
                    </span>

                    <PoseDemoPopover
                        meta={meta}
                        popoverPosition={popoverPosition}
                        arrowPosition={arrowPosition}
                    />
                </div>

                <span
                    className={`text-[10px] font-bold tabular-nums ${
                        isSelected ? 'text-primary' : 'text-subtle'
                    }`}
                >
                    {CREDITS_PER_POSE} Cr
                </span>
            </div>

            {errorMessage && (
                <p className="mt-1 text-[10px] font-semibold leading-tight text-danger">
                    {errorMessage}
                </p>
            )}
        </div>
    );
}

/**
 * Streamlined Deliverable Shots & Reference Upload Section.
 * Only poses explicitly selected OR given a reference photo are marked selected and billed in credits.
 * "+ Add Angle" dropdown automatically opens upward or downward based on available viewport space.
 */
export function DigitalTwinPoseReferenceSection({
    stepLabel,
    selectedPoses,
    onTogglePose,
    poseFiles = {},
    poseErrors = {},
    onSetPoseFile,
    onBulkAddFiles,
    isReferenceRequired = false,
    referenceError,
    cloudLink,
    onCloudLinkChange,
    instructions,
    onInstructionsChange,
    sectionRef,
    demoTwin,
}: DigitalTwinPoseReferenceSectionProps) {
    const [notesOpen, setNotesOpen] = useState(Boolean(cloudLink || instructions));
    const [addMenuOpen, setAddMenuOpen] = useState(false);
    const [menuPlacement, setMenuPlacement] = useState<{
        vertical: 'up' | 'down';
        horizontal: 'left' | 'right';
    }>({ vertical: 'up', horizontal: 'right' });

    const bulkInputRef = useRef<HTMLInputElement | null>(null);
    const addButtonRef = useRef<HTMLButtonElement | null>(null);

    const visiblePoses = useMemo(() => {
        const extraSelected = selectedPoses.filter(
            (p) => !(DEFAULT_POSES as readonly string[]).includes(p)
        );
        return [...DEFAULT_POSES, ...extraSelected];
    }, [selectedPoses]);

    const availablePoses = useMemo(() => {
        return ALL_POSES.filter((p) => !visiblePoses.includes(p));
    }, [visiblePoses]);

    const totalCredits = getPoseCreditCost(selectedPoses);
    const uploadedCount = useMemo(
        () => selectedPoses.filter((p) => Boolean(poseFiles[p])).length,
        [selectedPoses, poseFiles]
    );

    const handleToggleAddMenu = () => {
        if (!addMenuOpen && addButtonRef.current) {
            const rect = addButtonRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            const vertical = spaceBelow < 340 && spaceAbove > 280 ? 'up' : 'down';
            const horizontal = rect.right > window.innerWidth - 140 ? 'right' : 'left';
            setMenuPlacement({ vertical, horizontal });
        }
        setAddMenuOpen((prev) => !prev);
    };

    return (
        <section
            ref={sectionRef}
            className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4"
        >
            {/* Clean Uncluttered Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-ink/10 pb-2.5">
                <div className="min-w-0 flex-1">
                    <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        {stepLabel}
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                        Deliverable Shots &amp; Pose References
                    </h2>
                    <p className="mt-0.5 text-xs text-subtle">
                        {isReferenceRequired
                            ? `Upload a reference photo for each pose you want generated (${CREDITS_PER_POSE} credits per pose).`
                            : `Select poses or upload reference photos (${CREDITS_PER_POSE} credits per selected pose). Only selected poses are counted.`}
                    </p>
                </div>

                {onBulkAddFiles && (
                    <div>
                        <input
                            ref={bulkInputRef}
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                            onChange={(e) => {
                                const files = Array.from(e.target.files ?? []);
                                if (files.length > 0) {
                                    onBulkAddFiles(files);
                                }
                                e.currentTarget.value = '';
                            }}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => bulkInputRef.current?.click()}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/15 bg-surface px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:border-primary/40 hover:text-primary"
                        >
                            <FileUp size={13} />
                            <span>Upload Several</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Poses Grid */}
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {visiblePoses.map((pose, index) => (
                    <PoseCard
                        key={pose}
                        pose={pose}
                        isSelected={selectedPoses.includes(pose)}
                        isExtraPose={!(DEFAULT_POSES as readonly string[]).includes(pose)}
                        isReferenceRequired={isReferenceRequired}
                        demoTwin={demoTwin}
                        file={poseFiles[pose]}
                        errorMessage={poseErrors[pose]}
                        index={index}
                        totalCount={visiblePoses.length + (availablePoses.length > 0 ? 1 : 0)}
                        onToggle={() => onTogglePose(pose)}
                        onSelectFile={(file) => onSetPoseFile?.(pose, file)}
                    />
                ))}

                {/* "+ Add Angle" Card with Viewport-Aware Dropdown */}
                {availablePoses.length > 0 && (
                    <div className="relative">
                        <button
                            ref={addButtonRef}
                            type="button"
                            onClick={handleToggleAddMenu}
                            className="group flex h-full min-h-[140px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 bg-surface-2/30 p-2.5 text-center transition-colors hover:border-primary/50 hover:bg-primary/[0.04]"
                        >
                            <div className="grid h-7 w-7 place-items-center rounded-full bg-surface text-subtle transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                                <Plus size={15} />
                            </div>
                            <span className="mt-1.5 text-xs font-bold text-ink group-hover:text-primary">
                                Add Angle
                            </span>
                            <span className="mt-0.5 text-[10px] text-subtle">
                                {availablePoses.length} available
                            </span>
                        </button>

                        {addMenuOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setAddMenuOpen(false)}
                                />
                                <div
                                    className={`absolute z-50 w-72 max-w-[90vw] rounded-2xl border border-line bg-surface p-2.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-md ${
                                        menuPlacement.vertical === 'up'
                                            ? 'bottom-full mb-2'
                                            : 'top-full mt-2'
                                    } ${
                                        menuPlacement.horizontal === 'right'
                                            ? 'right-0'
                                            : 'left-0'
                                    }`}
                                >
                                    <div className="flex items-center justify-between border-b border-line/60 px-1 pb-2 text-2xs font-bold uppercase tracking-wider text-subtle">
                                        <span>Add Camera Angle</span>
                                        <span className="text-primary">+{CREDITS_PER_POSE} Cr / pose</span>
                                    </div>

                                    <div className="mt-2 max-h-72 space-y-3 overflow-y-auto pr-1">
                                        {POSE_CATEGORIES.map((cat) => {
                                            const catAvailable = cat.poses.filter((p) =>
                                                availablePoses.includes(p)
                                            );
                                            if (catAvailable.length === 0) return null;

                                            return (
                                                <div key={cat.name}>
                                                    <div className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-subtle">
                                                        {cat.icon === 'catalog' && (
                                                            <ShoppingBag size={11} className="text-primary" />
                                                        )}
                                                        {cat.icon === 'editorial' && (
                                                            <Sparkles size={11} className="text-primary" />
                                                        )}
                                                        {cat.icon === 'detail' && (
                                                            <Focus size={11} className="text-primary" />
                                                        )}
                                                        <span>{cat.name}</span>
                                                    </div>
                                                    <div className="mt-1 space-y-0.5">
                                                        {catAvailable.map((extraPose) => {
                                                            const m =
                                                                POSE_METADATA[extraPose] ??
                                                                POSE_METADATA['Front'];
                                                            return (
                                                                <button
                                                                    key={extraPose}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        onTogglePose(extraPose);
                                                                        setAddMenuOpen(false);
                                                                    }}
                                                                    className="group flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-surface-2"
                                                                >
                                                                    <div className="min-w-0 pr-2">
                                                                        <div className="truncate text-xs font-bold text-ink transition-colors group-hover:text-primary">
                                                                            {extraPose}
                                                                        </div>
                                                                        <div className="truncate text-[10px] text-subtle">
                                                                            {m.subtitle}
                                                                        </div>
                                                                    </div>
                                                                    <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 text-[9px] font-semibold text-subtle group-hover:bg-primary/10 group-hover:text-primary">
                                                                        +{CREDITS_PER_POSE} Cr
                                                                    </span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Clean Single-Line Pose & Credit Summary Bar */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 bg-surface-2/50 px-3 py-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-subtle">
                    <span className="font-bold text-ink tabular-nums">
                        {selectedPoses.length} {selectedPoses.length === 1 ? 'Pose' : 'Poses'} Selected
                    </span>
                    <span>•</span>
                    <span>
                        {selectedPoses.length === 0
                            ? 'Click any pose checkbox or upload a reference photo to select'
                            : uploadedCount > 0
                              ? `${uploadedCount} custom reference${uploadedCount === 1 ? '' : 's'} attached`
                              : 'Hover Demo on any card to preview studio angle'}
                    </span>
                </div>

                <div className="flex items-center gap-1.5 font-bold text-ink tabular-nums">
                    <Coins size={13} className="text-primary" />
                    <span className="font-normal text-subtle">
                        {selectedPoses.length} × {CREDITS_PER_POSE} Cr =
                    </span>
                    <span className="text-primary">{totalCredits} Credits</span>
                </div>
            </div>

            {referenceError && (
                <div
                    role="alert"
                    className="mt-3 flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs text-danger"
                >
                    <AlertCircle size={15} className="mt-0.5 shrink-0 text-danger" />
                    <div className="flex-1">
                        <p className="font-bold">Pose Selection Notice</p>
                        <p className="mt-0.5 text-2xs leading-relaxed text-danger/90">
                            {referenceError}
                        </p>
                    </div>
                </div>
            )}

            {/* Optional Reference Moodboard, Folder Link, & Brand Instructions */}
            <div className="mt-2.5 border-t border-ink/10 pt-2">
                <button
                    type="button"
                    onClick={() => setNotesOpen((open) => !open)}
                    aria-expanded={notesOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 py-1 text-left text-xs font-bold text-ink transition-colors hover:text-primary"
                >
                    <div className="flex items-center gap-1.5">
                        <Folder size={13} className="text-primary" />
                        <span>Have a moodboard or styling notes?</span>
                        <span className="text-2xs font-normal text-subtle">(Optional)</span>
                    </div>
                    <ChevronDown
                        size={14}
                        className={`text-subtle transition-transform duration-200 ${notesOpen ? 'rotate-180' : ''}`}
                    />
                </button>

                {notesOpen && (
                    <div className="mt-2.5 space-y-3 rounded-xl border border-ink/10 bg-surface-2/40 p-3">
                        <div>
                            <label
                                htmlFor="twin-cloud-link"
                                className="flex items-center gap-1.5 text-xs font-bold text-ink"
                            >
                                <Folder size={12} className="text-primary" />
                                Cloud moodboard or folder link
                            </label>
                            <input
                                id="twin-cloud-link"
                                type="url"
                                value={cloudLink}
                                onChange={(e) => onCloudLinkChange(e.target.value)}
                                placeholder="Google Drive, Dropbox, or Pinterest moodboard URL..."
                                className="mt-1 h-9 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink placeholder:text-subtle/60 transition-all duration-150 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="twin-notes" className="block text-xs font-bold text-ink">
                                Styling &amp; lighting instructions
                            </label>
                            <textarea
                                id="twin-notes"
                                rows={2}
                                value={instructions}
                                onChange={(e) => onInstructionsChange(e.target.value)}
                                placeholder="Describe specific brand lighting, background mood, makeup nuances, or garment draping preferences..."
                                className="mt-1 max-h-36 w-full resize-y rounded-xl border border-ink/15 bg-surface px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-subtle/60 transition-all duration-150 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
