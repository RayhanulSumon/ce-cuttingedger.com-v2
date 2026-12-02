import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Coins, FileUp } from 'lucide-react';
import { AddAngleDropdown } from './AiFashionModelPoseReference/AddAngleDropdown';
import {
    ALL_POSES,
    CREDITS_PER_POSE,
    DEFAULT_POSES,
    getPoseCreditCost,
    getPoseShotCount,
} from './AiFashionModelPoseReference/constants';
import { PoseCard } from './AiFashionModelPoseReference/PoseCard';
import { PoseNotesAccordion } from './AiFashionModelPoseReference/PoseNotesAccordion';
import { PosePreviewModal } from './AiFashionModelPoseReference/PosePreviewModal';
import type { AiFashionModelPoseReferenceSectionProps } from './AiFashionModelPoseReference/types';

export {
    ADDITIONAL_POSES,
    ALL_POSES,
    CREDITS_PER_POSE,
    DEFAULT_POSES,
    POSE_CATEGORIES,
    POSE_METADATA,
    getPoseCreditCost,
    getPoseShotCount,
} from './AiFashionModelPoseReference/constants';
export type {
    AiFashionModelPoseReferenceSectionProps,
    PoseCategory,
    PoseMeta,
} from './AiFashionModelPoseReference/types';

/**
 * Streamlined Deliverable Shots & Reference Upload Section.
 * Only poses explicitly selected OR given a reference photo are marked selected and billed in credits.
 * "+ Add Angle" dropdown automatically opens upward or downward based on available viewport space.
 */
export function AiFashionModelPoseReferenceSection({
    stepLabel,
    selectedPoses,
    onTogglePose,
    poseFiles = {},
    poseErrors = {},
    onSetPoseFiles,
    onBulkAddFiles,
    isReferenceRequired = false,
    referenceError,
    cloudLink,
    onCloudLinkChange,
    instructions,
    onInstructionsChange,
    sectionRef,
    demoTwin,
}: AiFashionModelPoseReferenceSectionProps) {
    const [previewModalPose, setPreviewModalPose] = useState<string | null>(null);
    const bulkInputRef = useRef<HTMLInputElement | null>(null);

    const visiblePoses = useMemo(() => {
        const extraSelected = selectedPoses.filter(
            (p) => !(DEFAULT_POSES as readonly string[]).includes(p)
        );
        return [...DEFAULT_POSES, ...extraSelected];
    }, [selectedPoses]);

    const availablePoses = useMemo(
        () => ALL_POSES.filter((p) => !visiblePoses.includes(p)),
        [visiblePoses]
    );

    const totalShots = getPoseShotCount(selectedPoses, poseFiles);
    const totalCredits = getPoseCreditCost(selectedPoses, poseFiles);
    const uploadedCount = useMemo(
        () => selectedPoses.reduce((sum, p) => sum + (poseFiles[p]?.length ?? 0), 0),
        [selectedPoses, poseFiles]
    );

    const handleRemovePreviewFile = (idx: number) => {
        if (!previewModalPose) return;
        const next = (poseFiles[previewModalPose] ?? []).filter((_, i) => i !== idx);
        onSetPoseFiles?.(previewModalPose, next);
        if (next.length === 0) {
            setPreviewModalPose(null);
        }
    };

    return (
        <section
            ref={sectionRef}
            className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4"
        >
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

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {visiblePoses.map((pose, index) => (
                    <PoseCard
                        key={pose}
                        pose={pose}
                        isSelected={selectedPoses.includes(pose)}
                        isExtraPose={!(DEFAULT_POSES as readonly string[]).includes(pose)}
                        isReferenceRequired={isReferenceRequired}
                        demoTwin={demoTwin}
                        files={poseFiles[pose] ?? []}
                        errorMessage={poseErrors[pose]}
                        index={index}
                        totalCount={visiblePoses.length + (availablePoses.length > 0 ? 1 : 0)}
                        onToggle={() => onTogglePose(pose)}
                        onSelectFiles={(files) => onSetPoseFiles?.(pose, files)}
                        onOpenPreview={() => setPreviewModalPose(pose)}
                    />
                ))}

                <AddAngleDropdown
                    availablePoses={availablePoses}
                    onSelectPose={onTogglePose}
                />
            </div>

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
                        {totalShots} × {CREDITS_PER_POSE} Cr =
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

            <PoseNotesAccordion
                cloudLink={cloudLink}
                onCloudLinkChange={onCloudLinkChange}
                instructions={instructions}
                onInstructionsChange={onInstructionsChange}
            />

            <PosePreviewModal
                pose={previewModalPose}
                files={previewModalPose ? (poseFiles[previewModalPose] ?? []) : []}
                onClose={() => setPreviewModalPose(null)}
                onRemoveIndex={handleRemovePreviewFile}
            />
        </section>
    );
}
