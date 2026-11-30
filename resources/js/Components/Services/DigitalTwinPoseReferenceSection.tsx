import React, { useMemo, useRef, useState } from 'react';
import {
    AlertCircle,
    Camera,
    Check,
    ChevronDown,
    Compass,
    Focus,
    Folder,
    Info,
    MoveRight,
    Plus,
    RotateCw,
    Scan,
    Sparkles,
    User,
    X,
} from 'lucide-react';

export const DEFAULT_POSES = ['Front', 'Side', 'Close-Up', 'Back', 'Detail', 'Stride'] as const;

export const ADDITIONAL_POSES = [
    '3/4 Angle',
    'Walking',
    'Seated',
    'Over-the-Shoulder',
    'Full Profile',
    'Hands on Hips',
    'Studio Portrait',
    'Back 3/4',
    'Editorial Lean',
    'Dynamic Motion',
] as const;

export const ALL_POSES: readonly string[] = [...DEFAULT_POSES, ...ADDITIONAL_POSES];

export interface PoseMeta {
    shortName: string;
    title: string;
    subtitle: string;
    angleBadge: string;
    description: string;
    lens: string;
    bestFor: string;
    imagePath?: string;
}

export const POSE_METADATA: Record<string, PoseMeta> = {
    Front: {
        shortName: 'Front',
        title: 'Full-Length Front View',
        subtitle: 'Head-to-toe 0°',
        angleBadge: '0° Front View',
        description: 'Full-body front-facing camera. Symmetrical posture capturing complete garment fit, drape, and silhouette. The essential e-commerce hero image.',
        lens: '85mm f/2.0 Studio Prime',
        bestFor: 'E-commerce hero & catalog lead image',
        imagePath: '/images/poses/front.jpg',
    },
    Side: {
        shortName: 'Side',
        title: 'Three-Quarter Profile',
        subtitle: '45° Semi-Profile',
        angleBadge: '45° Semi-Turn',
        description: 'Three-quarter angled posture. Displays side seam drape, sleeve shape, shoulder contour, and outerwear depth.',
        lens: '70mm f/2.8 Soft Key',
        bestFor: 'Catalog secondary shot & jacket profiles',
        imagePath: '/images/poses/side.jpg',
    },
    'Close-Up': {
        shortName: 'Close-Up',
        title: 'Portrait & Collar Drape',
        subtitle: 'Bust & Neckline',
        angleBadge: 'Portrait / Bust',
        description: 'Head-to-chest bust crop. Highlights facial identity, makeup styling, collar lapels, and jewelry accents.',
        lens: '105mm f/2.8 Macro Portrait',
        bestFor: 'Beauty campaigns, eyewear & accessories',
        imagePath: '/images/poses/close-up.jpg',
    },
    Back: {
        shortName: 'Back',
        title: 'Full Rear View',
        subtitle: '180° Back View',
        angleBadge: '180° Rear View',
        description: 'Direct rear camera perspective. Showcases back design elements, hood drape, yoke seams, rear pockets, and hemlines.',
        lens: '85mm f/2.0 Studio Strobe',
        bestFor: 'Rear apparel details & back graphics',
        imagePath: '/images/poses/back.jpg',
    },
    Detail: {
        shortName: 'Detail',
        title: 'Waist & Fabric Macro',
        subtitle: 'Mid-Torso Crop',
        angleBadge: 'Mid-Torso Crop',
        description: 'Close-up mid-body crop. Showcases luxury fabric weave texture, zipper hardware, button stitching, and tailoring craftsmanship.',
        lens: '90mm f/4.0 Studio Strobe',
        bestFor: 'Fabric luxury zoom & craftsmanship',
        imagePath: '/images/poses/detail.jpg',
    },
    Stride: {
        shortName: 'Stride',
        title: 'Dynamic Runway Stride',
        subtitle: 'Walking Motion',
        angleBadge: 'Editorial Motion',
        description: 'Dynamic walking stride. Captures realistic kinetic fabric flow, natural trouser break, and contemporary lookbook energy.',
        lens: '50mm f/1.8 Editorial Wide',
        bestFor: 'Editorial lookbooks & dynamic ads',
        imagePath: '/images/poses/stride.jpg',
    },
    '3/4 Angle': {
        shortName: '3/4 Angle',
        title: 'Three-Quarter Angle',
        subtitle: '45° Off-Axis',
        angleBadge: '45° Semi-Turn',
        description: 'Turned posture popular for streetwear and outerwear to display sleeve graphics and outer pockets.',
        lens: '70mm f/2.8 Prime',
        bestFor: 'Outerwear & streetwear lookbooks',
        imagePath: '/images/poses/side.jpg',
    },
    Walking: {
        shortName: 'Walking',
        title: 'Casual Street Walk',
        subtitle: 'Walking Gait',
        angleBadge: 'Editorial Motion',
        description: 'Casual lifestyle walking gait with natural arm swing and flowing outerwear drape.',
        lens: '50mm f/1.8 Natural',
        bestFor: 'Lifestyle and street style campaigns',
        imagePath: '/images/poses/stride.jpg',
    },
    Seated: {
        shortName: 'Seated',
        title: 'Relaxed Studio Seated',
        subtitle: 'Studio Chair',
        angleBadge: '45° Semi-Turn',
        description: 'Editorial seated posture showing how garments crease, stretch, and sit in relaxed everyday wear.',
        lens: '85mm f/2.4 Key Light',
        bestFor: 'Casual tailoring & loungewear',
        imagePath: '/images/poses/side.jpg',
    },
    'Over-the-Shoulder': {
        shortName: 'Over-the-Shoulder',
        title: 'Rear Turned Glance',
        subtitle: 'Glance Back',
        angleBadge: '180° Rear View',
        description: 'Dramatic backward glance over the shoulder highlighting rear neckline, hair styling, and jawline.',
        lens: '105mm f/2.0 Prime',
        bestFor: 'Fashion campaign editorials',
        imagePath: '/images/poses/back.jpg',
    },
    'Full Profile': {
        shortName: 'Full Profile',
        title: '90° Pure Profile',
        subtitle: 'True Side',
        angleBadge: '45° Semi-Turn',
        description: 'Strict 90-degree lateral profile showing exact front-to-back proportion and side silhouette line.',
        lens: '85mm f/2.8 Studio',
        bestFor: 'Tailored trousers & footwear silhouette',
        imagePath: '/images/poses/side.jpg',
    },
    'Hands on Hips': {
        shortName: 'Hands on Hips',
        title: 'Confident Power Stance',
        subtitle: 'Power Stance',
        angleBadge: '0° Front View',
        description: 'Authoritative front stance with hands placed at waistline, drawing focus to waistbands and cuffs.',
        lens: '85mm f/2.0 Studio',
        bestFor: 'Activewear & contemporary suits',
        imagePath: '/images/poses/front.jpg',
    },
    'Studio Portrait': {
        shortName: 'Studio Portrait',
        title: 'High-Fashion Headshot',
        subtitle: 'Face Crop',
        angleBadge: 'Portrait / Bust',
        description: 'Flattering high-definition portrait framing the model face with clean studio fill light.',
        lens: '105mm f/2.8 Macro',
        bestFor: 'Cosmetics, jewelry & close identity',
        imagePath: '/images/poses/close-up.jpg',
    },
    'Back 3/4': {
        shortName: 'Back 3/4',
        title: 'Rear Three-Quarter Turn',
        subtitle: '135° Rear Turn',
        angleBadge: '180° Rear View',
        description: 'Three-quarter turn from the rear showing both the back construction and side profile contour.',
        lens: '85mm f/2.2 Key',
        bestFor: 'Hoodies, jackets & backpacks',
        imagePath: '/images/poses/back.jpg',
    },
    'Editorial Lean': {
        shortName: 'Editorial Lean',
        title: 'Relaxed Studio Lean',
        subtitle: 'Relaxed Stance',
        angleBadge: '45° Semi-Turn',
        description: 'Casual pose with weight shifted to back foot, evoking contemporary high-end catalog style.',
        lens: '70mm f/2.0 Soft',
        bestFor: 'Minimalist luxury collections',
        imagePath: '/images/poses/side.jpg',
    },
    'Dynamic Motion': {
        shortName: 'Dynamic Motion',
        title: 'Expressive Motion Turn',
        subtitle: 'Action Spin',
        angleBadge: 'Editorial Motion',
        description: 'Spirited turn or twist designed to show fabric volume, pleated skirts, and loose outerwear flairs.',
        lens: '50mm f/1.4 High Speed',
        bestFor: 'Dresses, scarves & athletic wear',
        imagePath: '/images/poses/stride.jpg',
    },
};

function PoseIcon({ pose }: { pose: string }) {
    switch (pose) {
        case 'Front':
            return <User size={15} />;
        case 'Side':
        case '3/4 Angle':
            return <Compass size={15} />;
        case 'Close-Up':
        case 'Studio Portrait':
            return <Focus size={15} />;
        case 'Back':
        case 'Back 3/4':
            return <RotateCw size={15} />;
        case 'Detail':
            return <Scan size={15} />;
        case 'Stride':
        case 'Walking':
        case 'Dynamic Motion':
            return <MoveRight size={15} />;
        default:
            return <Camera size={15} />;
    }
}

interface DigitalTwinPoseReferenceSectionProps {
    stepLabel: string;
    selectedPoses: string[];
    onTogglePose: (pose: string) => void;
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
    onToggle: () => void;
}

function PoseCard({ pose, isSelected, onToggle }: PoseCardProps) {
    const meta = POSE_METADATA[pose] ?? {
        shortName: pose,
        title: `${pose} Angle`,
        subtitle: 'Studio Angle',
        angleBadge: '0° Front View',
        description: `Studio render of your model in ${pose.toLowerCase()} camera perspective.`,
        lens: '85mm Studio',
        bestFor: 'E-commerce & lookbook catalog',
        imagePath: '/images/poses/front.jpg',
    };

    return (
        <div
            onClick={onToggle}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggle();
                }
            }}
            className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-2.5 sm:p-3 text-left transition-all duration-150 select-none ${
                isSelected
                    ? 'border-primary bg-primary/[0.04] ring-2 ring-primary/20 shadow-xs'
                    : 'border-ink/10 bg-surface opacity-75 hover:opacity-100 hover:border-ink/30'
            }`}
        >
            {/* Top row: Angle badge + selection checkbox */}
            <div className="flex items-center justify-between gap-1">
                <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[8.5px] font-bold text-subtle">
                    {meta.angleBadge}
                </span>
                <div
                    className={`grid h-5 w-5 place-items-center rounded-full transition-all ${
                        isSelected
                            ? 'bg-primary text-primary-foreground shadow-xs'
                            : 'border-2 border-ink/20 bg-surface'
                    }`}
                >
                    {isSelected && <Check size={11} strokeWidth={3} />}
                </div>
            </div>

            {/* Middle: Icon + Pose Name & Subtitle */}
            <div className="my-2 flex items-center gap-2">
                <div
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${
                        isSelected ? 'bg-primary/10 text-primary' : 'bg-surface-2 text-muted'
                    }`}
                >
                    <PoseIcon pose={pose} />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink">{pose}</p>
                    <p className="truncate text-[10px] text-subtle">{meta.subtitle}</p>
                </div>
            </div>

            {/* Bottom status row */}
            <div className="flex items-center justify-between border-t border-ink/5 pt-1.5 text-[9.5px]">
                <span
                    className={`font-bold ${
                        isSelected ? 'text-emerald-600' : 'text-subtle'
                    }`}
                >
                    {isSelected ? '✓ Included' : '+ Select'}
                </span>
                <span className="inline-flex items-center gap-0.5 text-subtle group-hover:text-primary transition-colors font-medium">
                    <Info size={10} />
                    <span>Hover preview</span>
                </span>
            </div>

            {/* FLOATING HOVER PREVIEW CARD (HOVER ONLY - NOT SHOWN BY DEFAULT) */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 pointer-events-none opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50">
                <div className="rounded-2xl border border-line bg-surface p-2.5 shadow-2xl backdrop-blur-md text-ink text-left ring-1 ring-black/10">
                    {/* Real Demo Reference Photo */}
                    {meta.imagePath && (
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface-2 border border-line/60">
                            <img
                                src={meta.imagePath}
                                alt={meta.title}
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 text-white">
                                <span className="rounded bg-primary/95 px-1.5 py-0.5 text-[8.5px] font-bold text-white shadow-xs">
                                    {meta.angleBadge}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Camera Angle & Details */}
                    <div className="mt-2 px-1">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] text-primary font-bold uppercase tracking-wider">
                                {meta.title}
                            </span>
                            <span className="text-[9px] text-subtle font-medium">{meta.lens}</span>
                        </div>
                        <p className="mt-1 text-2xs leading-relaxed text-subtle">
                            {meta.description}
                        </p>
                        <div className="mt-2 border-t border-line/60 pt-1.5 flex items-center justify-between text-[10px]">
                            <span className="text-subtle">Best for:</span>
                            <span className="font-semibold text-ink truncate max-w-[150px]">{meta.bestFor}</span>
                        </div>
                    </div>

                    {/* Tooltip Arrow */}
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-b border-r border-line bg-surface" />
                </div>
            </div>
        </div>
    );
}

/**
 * Deliverable Poses & Angles Selector for Digital Twin orders.
 * Minimalist, compact pose cards by default with zero inaccurate demo images on page load.
 * Authentic high-resolution studio fashion demo photos show on HOVER ONLY.
 */
export function DigitalTwinPoseReferenceSection({
    stepLabel,
    selectedPoses,
    onTogglePose,
    referenceError,
    cloudLink,
    onCloudLinkChange,
    instructions,
    onInstructionsChange,
    sectionRef,
}: DigitalTwinPoseReferenceSectionProps) {
    const [addPoseOpen, setAddPoseOpen] = useState(false);
    const [notesOpen, setNotesOpen] = useState(Boolean(cloudLink || instructions));
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    const availablePoses = useMemo(
        () => ALL_POSES.filter((pose) => !selectedPoses.includes(pose)),
        [selectedPoses]
    );

    const handleSelectCoreFour = () => {
        const coreFour = ['Front', 'Side', 'Back', 'Stride'];
        coreFour.forEach((p) => {
            if (!selectedPoses.includes(p)) onTogglePose(p);
        });
        selectedPoses.forEach((p) => {
            if (!coreFour.includes(p)) onTogglePose(p);
        });
    };

    const handleSelectAll = () => {
        DEFAULT_POSES.forEach((p) => {
            if (!selectedPoses.includes(p)) onTogglePose(p);
        });
    };

    return (
        <section
            ref={sectionRef}
            className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-xs sm:p-5"
        >
            {/* Header: Title, Subtitle, & Quick Actions */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-3">
                <div>
                    <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        {stepLabel}
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                        Select Deliverable Shots &amp; Camera Angles
                    </h2>
                    <p className="mt-0.5 text-2xs text-subtle leading-relaxed">
                        Click each card to select or deselect poses. Hover over any card to view the exact camera angle &amp; output demo photo.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Active Selected Counter Badge */}
                    <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-2xs font-bold text-emerald-950 tabular-nums">
                            {selectedPoses.length} {selectedPoses.length === 1 ? 'Shot' : 'Shots'} Selected
                        </span>
                    </div>

                    {/* Quick Selection Helpers */}
                    <button
                        type="button"
                        onClick={handleSelectCoreFour}
                        className="cursor-pointer rounded-lg border border-ink/15 bg-surface px-2.5 py-1 text-2xs font-bold text-ink hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all"
                    >
                        Standard 4
                    </button>
                    <button
                        type="button"
                        onClick={handleSelectAll}
                        className="cursor-pointer rounded-lg border border-ink/15 bg-surface px-2.5 py-1 text-2xs font-bold text-ink hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all"
                    >
                        All 6 Poses
                    </button>
                </div>
            </div>

            {/* Poses Grid: Compact clean cards by default */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {selectedPoses.map((pose) => (
                    <PoseCard
                        key={pose}
                        pose={pose}
                        isSelected={true}
                        onToggle={() => onTogglePose(pose)}
                    />
                ))}

                {/* Add Another Pose Dropdown */}
                {availablePoses.length > 0 && (
                    <div ref={dropdownRef} className="relative">
                        <button
                            type="button"
                            onClick={() => setAddPoseOpen((open) => !open)}
                            className="flex h-full min-h-[92px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ink/20 bg-surface-2/40 p-2 text-center transition-all duration-150 hover:border-primary/50 hover:bg-primary/5"
                        >
                            <div className="grid h-7 w-7 place-items-center rounded-lg bg-surface border border-line text-muted">
                                <Plus size={14} />
                            </div>
                            <span className="text-xs font-bold text-ink">Add angle</span>
                            <span className="text-[10px] text-subtle">
                                {availablePoses.length} more
                            </span>
                        </button>

                        {addPoseOpen && (
                            <div className="absolute left-0 top-full z-40 mt-1 max-h-56 w-52 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-xl">
                                <p className="px-2.5 py-1 text-2xs font-bold uppercase tracking-wider text-subtle">
                                    Additional Angles
                                </p>
                                <div className="space-y-0.5">
                                    {availablePoses.map((pose) => (
                                        <button
                                            key={pose}
                                            type="button"
                                            onClick={() => {
                                                onTogglePose(pose);
                                                setAddPoseOpen(false);
                                            }}
                                            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-bold text-ink transition-colors hover:bg-surface-2"
                                        >
                                            <span>{pose}</span>
                                            <span className="text-[10px] text-subtle font-normal">
                                                {POSE_METADATA[pose]?.angleBadge ?? 'Angle'}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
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
            <div className="mt-4 border-t border-ink/10 pt-2.5">
                <button
                    type="button"
                    onClick={() => setNotesOpen((open) => !open)}
                    aria-expanded={notesOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 py-1 text-left text-xs font-bold text-ink hover:text-primary transition-colors"
                >
                    <div className="flex items-center gap-1.5">
                        <Folder size={13} className="text-primary" />
                        <span>Have a moodboard or styling notes?</span>
                        <span className="font-normal text-subtle text-2xs">(Optional)</span>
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
