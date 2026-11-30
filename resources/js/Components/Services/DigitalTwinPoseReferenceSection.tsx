import React, { useMemo, useRef, useState } from 'react';
import {
    AlertCircle,
    Camera,
    Check,
    ChevronDown,
    Eye,
    Folder,
    Info,
    Plus,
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
    Stride: {
        shortName: 'Stride',
        title: 'Walking Stride',
        subtitle: 'Editorial Motion',
        angleBadge: 'Runway Motion',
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
        description: 'Turned posture popular for streetwear and outerwear to display sleeve graphics, side panels, and outer pockets.',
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
    'Dynamic Motion': {
        shortName: 'Dynamic Motion',
        title: 'Expressive Motion Turn',
        subtitle: 'Action Spin',
        angleBadge: 'Dynamic Motion',
        description: 'Spirited turn or twist designed to show fabric volume, pleated skirts, and loose outerwear flairs.',
        lens: '50mm f/1.4 High Speed',
        bestFor: 'Dresses, scarves & athletic wear',
        imagePath: '/images/poses/stride.jpg',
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
    canRemove: boolean;
    onToggle: () => void;
    onRemove: () => void;
}

function PoseCard({ pose, isSelected, canRemove, onToggle, onRemove }: PoseCardProps) {
    const meta = POSE_METADATA[pose] ?? POSE_METADATA['Front'];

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
                    ? 'border-primary/60 bg-primary/[0.04] ring-1 ring-primary/25 shadow-xs'
                    : 'border-ink/10 bg-surface hover:border-ink/30 hover:bg-surface-2/40'
            }`}
        >
            {/* Top row: Checkbox + Short Full Name (NEVER truncated) + Remove Button */}
            <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                    <div
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-md transition-all ${
                            isSelected
                                ? 'bg-primary text-primary-foreground shadow-xs'
                                : 'border border-ink/25 bg-surface'
                        }`}
                    >
                        {isSelected && <Check size={10} strokeWidth={3} />}
                    </div>
                    {/* The Full Name: Always bold, crisp, never truncated */}
                    <span className="text-xs font-bold text-ink whitespace-nowrap">
                        {pose}
                    </span>
                </div>

                {/* Explicit Remove Button (✕) */}
                {canRemove ? (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove();
                        }}
                        title={`Remove ${pose}`}
                        className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full text-subtle hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer"
                    >
                        <X size={11} strokeWidth={2.5} />
                    </button>
                ) : (
                    <span className="h-4.5 w-4.5 shrink-0" />
                )}
            </div>

            {/* Second row: Angle Badge + Hover Preview Cue */}
            <div className="mt-2 flex items-center justify-between text-2xs">
                <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[8.5px] font-semibold text-subtle">
                    {meta.angleBadge}
                </span>
                <span className="inline-flex items-center gap-0.5 font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity text-[10px]">
                    <Eye size={10} />
                    <span>Demo</span>
                </span>
            </div>

            {/* FLOATING HOVER PREVIEW (DROPS DOWN BELOW - NEVER CUT OFF AT TOP) */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 pointer-events-none opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-150 z-50">
                <div className="rounded-2xl border border-line bg-surface p-2.5 shadow-2xl backdrop-blur-md text-ink text-left ring-1 ring-black/10">
                    {/* Authentic Demo Photo with object-top */}
                    <div className="relative h-44 w-full overflow-hidden rounded-xl bg-surface-2 border border-line/60">
                        <img
                            src={meta.imagePath}
                            alt={meta.title}
                            className="h-full w-full object-cover object-top"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 text-white">
                            <span className="rounded bg-primary/95 px-1.5 py-0.5 text-[8.5px] font-bold text-white shadow-xs">
                                {meta.angleBadge}
                            </span>
                        </div>
                    </div>

                    {/* Camera Angle & Output Details */}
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
                            <span className="font-semibold text-ink truncate max-w-[150px]">
                                {meta.bestFor}
                            </span>
                        </div>
                    </div>

                    {/* Tooltip Arrow pointing UP to the card */}
                    <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-t border-l border-line bg-surface" />
                </div>
            </div>
        </div>
    );
}

/**
 * Clean Pose Selector for Digital Twin orders.
 * Shows selected poses with full names, remove buttons, hover demo previews,
 * and an "+ Add Angle" selector to easily add other poses.
 */
export function DigitalTwinPoseReferenceSection({
    stepLabel,
    selectedPoses,
    onTogglePose,
    onSetSelectedPoses,
    referenceError,
    cloudLink,
    onCloudLinkChange,
    instructions,
    onInstructionsChange,
    sectionRef,
}: DigitalTwinPoseReferenceSectionProps) {
    const [notesOpen, setNotesOpen] = useState(Boolean(cloudLink || instructions));
    const [addMenuOpen, setAddMenuOpen] = useState(false);

    // Compute which poses are currently not selected and available to be added
    const availablePoses = useMemo(() => {
        return ALL_POSES.filter((p) => !selectedPoses.includes(p));
    }, [selectedPoses]);

    const handleSelectCoreFour = () => {
        const coreFour = ['Front', 'Side', 'Back', 'Stride'];
        if (onSetSelectedPoses) {
            onSetSelectedPoses(coreFour);
        } else {
            DEFAULT_POSES.forEach((p) => {
                const shouldBeSelected = coreFour.includes(p);
                const isCurrentlySelected = selectedPoses.includes(p);
                if (shouldBeSelected && !isCurrentlySelected) onTogglePose(p);
                if (!shouldBeSelected && isCurrentlySelected) onTogglePose(p);
            });
        }
    };

    const handleSelectAllSix = () => {
        const allSix = ['Front', 'Side', 'Close-Up', 'Back', 'Detail', 'Stride'];
        if (onSetSelectedPoses) {
            onSetSelectedPoses(allSix);
        } else {
            DEFAULT_POSES.forEach((p) => {
                if (!selectedPoses.includes(p)) onTogglePose(p);
            });
        }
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
                        Select which angles you want our studio to render. Hover over any card to view the exact camera angle demo photo.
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
                        onClick={handleSelectAllSix}
                        className="cursor-pointer rounded-lg border border-ink/15 bg-surface px-2.5 py-1 text-2xs font-bold text-ink hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all"
                    >
                        All 6 Shots
                    </button>
                </div>
            </div>

            {/* Poses Grid: Active cards + "+ Add Angle" selector button */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
                {selectedPoses.map((pose) => (
                    <PoseCard
                        key={pose}
                        pose={pose}
                        isSelected={true}
                        canRemove={selectedPoses.length > 1}
                        onToggle={() => onTogglePose(pose)}
                        onRemove={() => onTogglePose(pose)}
                    />
                ))}

                {/* "+ Add Angle" Button Card with Dropdown */}
                {availablePoses.length > 0 && (
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setAddMenuOpen((prev) => !prev)}
                            className="flex h-full min-h-[66px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 bg-surface/50 p-2 text-center hover:border-primary/50 hover:bg-primary/[0.04] transition-all cursor-pointer group select-none"
                        >
                            <div className="grid h-5 w-5 place-items-center rounded-full bg-surface-2 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                <Plus size={13} className="text-subtle group-hover:text-primary" />
                            </div>
                            <span className="mt-1 text-2xs font-bold text-ink group-hover:text-primary">
                                + Add Angle
                            </span>
                            <span className="text-[9px] text-subtle">
                                {availablePoses.length} more
                            </span>
                        </button>

                        {/* Dropdown Menu listing all unselected poses */}
                        {addMenuOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setAddMenuOpen(false)}
                                />
                                <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 z-50 w-72 max-w-[90vw] rounded-2xl border border-line bg-surface p-2.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                                    <div className="flex items-center justify-between border-b border-line/60 pb-2 px-1 text-2xs font-bold text-subtle uppercase tracking-wider">
                                        <span>Add Camera Angle</span>
                                        <span className="text-primary">{availablePoses.length} available</span>
                                    </div>
                                    <div className="mt-1.5 max-h-60 overflow-y-auto space-y-1 pr-1">
                                        {availablePoses.map((extraPose) => {
                                            const m = POSE_METADATA[extraPose] ?? POSE_METADATA['Front'];
                                            return (
                                                <button
                                                    key={extraPose}
                                                    type="button"
                                                    onClick={() => {
                                                        onTogglePose(extraPose);
                                                        setAddMenuOpen(false);
                                                    }}
                                                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left hover:bg-surface-2 transition-colors group"
                                                >
                                                    <div className="min-w-0 pr-2">
                                                        <div className="text-xs font-bold text-ink group-hover:text-primary transition-colors truncate">
                                                            {extraPose}
                                                        </div>
                                                        <div className="text-[10px] text-subtle truncate">
                                                            {m.subtitle}
                                                        </div>
                                                    </div>
                                                    <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 text-[8.5px] font-semibold text-subtle group-hover:bg-primary/10 group-hover:text-primary">
                                                        {m.angleBadge}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </>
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
