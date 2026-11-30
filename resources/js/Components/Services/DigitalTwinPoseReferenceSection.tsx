import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, ChevronDown, FileUp, Folder, ImagePlus, Plus, Trash2, X } from 'lucide-react';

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

const ALL_POSES: readonly string[] = [...DEFAULT_POSES, ...ADDITIONAL_POSES];

interface DigitalTwinPoseReferenceSectionProps {
    stepLabel: string;
    selectedPoses: string[];
    onTogglePose: (pose: string) => void;
    poseFiles: Record<string, File>;
    poseErrors?: Record<string, string>;
    onSetPoseFile: (pose: string, file: File | null) => void;
    onReassignPoseFile: (fromPose: string, toPose: string) => void;
    onBulkAddFiles: (files: File[]) => void;
    isReferenceRequired: boolean;
    referenceError?: string | null;
    cloudLink: string;
    onCloudLinkChange: (value: string) => void;
    instructions: string;
    onInstructionsChange: (value: string) => void;
    sectionRef?: React.RefObject<HTMLDivElement | null>;
}

interface PoseThumbnailCardProps {
    pose: string;
    file?: File;
    errorMessage?: string | null;
    selectedPoses: string[];
    onSelectFile: (file: File | null) => void;
    onReassignPose: (toPose: string) => void;
    onRemovePose: () => void;
}

function PoseThumbnailCard({
    pose,
    file,
    errorMessage,
    selectedPoses,
    onSelectFile,
    onReassignPose,
    onRemovePose,
}: PoseThumbnailCardProps) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const canRemovePose = selectedPoses.length > 1;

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

    return (
        <div
            className={`group flex flex-col overflow-hidden rounded-xl border transition-all ${
                errorMessage
                    ? 'border-danger bg-danger/[0.04] ring-2 ring-danger/25'
                    : file
                      ? 'border-primary/45 bg-primary/[0.03] shadow-xs'
                      : 'border-ink/15 bg-surface-2/60 hover:border-primary/50'
            }`}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                onChange={(e) => {
                    const picked = e.target.files?.[0] ?? null;
                    if (picked) {
                        onSelectFile(picked);
                    }
                    e.target.value = '';
                }}
                className="hidden"
            />

            <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-2">
                {file && previewUrl ? (
                    <>
                        <img
                            src={previewUrl}
                            alt={`${pose} reference`}
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-1 top-1 flex items-center justify-between gap-1">
                            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
                                <Check size={9} strokeWidth={3} />
                            </span>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => inputRef.current?.click()}
                                    className="cursor-pointer rounded-full bg-ink/80 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs transition-colors hover:bg-ink"
                                >
                                    Replace
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onSelectFile(null)}
                                    aria-label={`Remove ${pose} reference`}
                                    className="grid h-4.5 w-4.5 cursor-pointer place-items-center rounded-full bg-danger/90 text-white transition-colors hover:bg-danger"
                                >
                                    <Trash2 size={10} />
                                </button>
                            </div>
                        </div>
                    </>
                ) : file ? (
                    <div className="flex h-full flex-col items-center justify-center p-1.5 text-center">
                        <FileUp className="h-5 w-5 text-primary" />
                        <span className="mt-1 line-clamp-2 text-[9px] font-semibold text-ink">
                            {file.name}
                        </span>
                        <button
                            type="button"
                            onClick={() => onSelectFile(null)}
                            className="mt-1 cursor-pointer text-[9px] font-bold text-danger hover:underline"
                        >
                            Remove
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 p-1.5 text-center transition-colors hover:bg-primary/5"
                    >
                        <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-105">
                            <ImagePlus size={15} />
                        </div>
                        <span className="text-[10px] font-bold text-ink">Add photo</span>
                    </button>
                )}
            </div>

            <div className="flex items-center gap-1 border-t border-ink/10 bg-surface px-1.5 py-1">
                {file && selectedPoses.length > 1 ? (
                    <select
                        aria-label={`Pose label for ${file.name}`}
                        value={pose}
                        onChange={(e) => onReassignPose(e.target.value)}
                        className="min-w-0 flex-1 cursor-pointer truncate bg-transparent text-[10px] font-bold text-ink focus:outline-none"
                    >
                        {selectedPoses.map((optionPose) => (
                            <option key={optionPose} value={optionPose}>
                                {optionPose}
                            </option>
                        ))}
                    </select>
                ) : (
                    <p className="min-w-0 flex-1 truncate text-[10px] font-bold text-ink">{pose}</p>
                )}
                {canRemovePose && (
                    <button
                        type="button"
                        onClick={onRemovePose}
                        aria-label={`Remove ${pose} pose`}
                        className="grid h-4 w-4 shrink-0 cursor-pointer place-items-center rounded-full text-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                    >
                        <X size={10} />
                    </button>
                )}
            </div>

            {errorMessage && (
                <div className="border-t border-danger/20 bg-danger/10 px-2 py-1 text-center">
                    <p className="line-clamp-2 text-[10px] font-bold text-danger">{errorMessage}</p>
                </div>
            )}
        </div>
    );
}

/**
 * Reference photo uploader for Digital Twin orders. Each tile is one camera pose;
 * poses can be removed from their tile or added back through the "Add pose" tile.
 */
export function DigitalTwinPoseReferenceSection({
    stepLabel,
    selectedPoses,
    onTogglePose,
    poseFiles,
    poseErrors,
    onSetPoseFile,
    onReassignPoseFile,
    onBulkAddFiles,
    isReferenceRequired,
    referenceError,
    cloudLink,
    onCloudLinkChange,
    instructions,
    onInstructionsChange,
    sectionRef,
}: DigitalTwinPoseReferenceSectionProps) {
    const bulkInputRef = useRef<HTMLInputElement | null>(null);
    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const [addPoseOpen, setAddPoseOpen] = useState(false);
    const [notesOpen, setNotesOpen] = useState(Boolean(cloudLink || instructions));

    useEffect(() => {
        if (!addPoseOpen) {
            return;
        }
        const handleOutsideClick = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setAddPoseOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [addPoseOpen]);

    const uploadedCount = useMemo(
        () => selectedPoses.filter((pose) => Boolean(poseFiles[pose])).length,
        [selectedPoses, poseFiles]
    );

    const availablePoses = ALL_POSES.filter((pose) => !selectedPoses.includes(pose));

    return (
        <section
            ref={sectionRef}
            className="rounded-2xl border border-ink/10 bg-surface p-4 shadow-xs sm:p-5"
        >
            <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div>
                    <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        {stepLabel}
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-ink">
                        Reference Photos
                        {isReferenceRequired ? (
                            <span className="ml-1 text-primary">*</span>
                        ) : (
                            <span className="ml-1.5 text-xs font-normal text-subtle">(Optional)</span>
                        )}
                    </h2>
                    <p className="mt-0.5 text-2xs text-subtle">
                        Add at least one photo. More angles give a more accurate model.
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <span
                        className={`rounded-full px-2 py-0.5 text-2xs font-bold ${
                            uploadedCount > 0
                                ? 'bg-primary/10 text-primary'
                                : 'bg-surface-2 text-subtle'
                        }`}
                    >
                        {uploadedCount} / {selectedPoses.length} added
                    </span>
                    <input
                        ref={bulkInputRef}
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.tiff,.psd"
                        onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                                onBulkAddFiles(Array.from(e.target.files));
                            }
                            e.target.value = '';
                        }}
                        className="hidden"
                    />
                    <button
                        type="button"
                        onClick={() => bulkInputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/5 px-2.5 py-1 text-2xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                        <FileUp size={12} />
                        <span>Upload several</span>
                    </button>
                </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {selectedPoses.map((pose) => (
                    <PoseThumbnailCard
                        key={pose}
                        pose={pose}
                        file={poseFiles[pose]}
                        errorMessage={poseErrors?.[pose]}
                        selectedPoses={selectedPoses}
                        onSelectFile={(file) => onSetPoseFile(pose, file)}
                        onReassignPose={(toPose) => onReassignPoseFile(pose, toPose)}
                        onRemovePose={() => onTogglePose(pose)}
                    />
                ))}

                {availablePoses.length > 0 && (
                    <div ref={dropdownRef} className="relative">
                        <button
                            type="button"
                            onClick={() => setAddPoseOpen((open) => !open)}
                            aria-expanded={addPoseOpen}
                            className={`flex aspect-[3/4] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-1.5 text-center transition-colors ${
                                addPoseOpen
                                    ? 'border-primary bg-primary/5 text-primary'
                                    : 'border-ink/20 text-subtle hover:border-primary hover:text-primary'
                            }`}
                        >
                            <Plus size={16} />
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold">
                                Add pose
                                <ChevronDown
                                    size={11}
                                    className={`transition-transform ${addPoseOpen ? 'rotate-180' : ''}`}
                                />
                            </span>
                        </button>

                        {addPoseOpen && (
                            <div className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-xl">
                                <div className="max-h-56 space-y-0.5 overflow-y-auto">
                                    {availablePoses.map((pose) => (
                                        <button
                                            key={pose}
                                            type="button"
                                            onClick={() => {
                                                onTogglePose(pose);
                                                setAddPoseOpen(false);
                                            }}
                                            className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs text-ink transition-colors hover:bg-surface-2"
                                        >
                                            <Plus size={12} className="shrink-0 text-primary" />
                                            <span className="truncate">{pose}</span>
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
                        <p className="font-bold">Pose Reference Upload Issue</p>
                        <p className="mt-0.5 text-2xs leading-relaxed text-danger/90">
                            {referenceError}
                        </p>
                    </div>
                </div>
            )}

            <div className="mt-3.5 border-t border-ink/10 pt-2">
                <button
                    type="button"
                    onClick={() => setNotesOpen((open) => !open)}
                    aria-expanded={notesOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 py-0.5 text-left text-xs font-bold text-ink"
                >
                    <span>
                        Notes &amp; folder link{' '}
                        <span className="font-normal text-subtle">(Optional)</span>
                    </span>
                    <ChevronDown
                        size={14}
                        className={`text-subtle transition-transform ${notesOpen ? 'rotate-180' : ''}`}
                    />
                </button>

                {notesOpen && (
                    <div className="mt-2.5 space-y-3">
                        <div>
                            <label
                                htmlFor="twin-cloud-link"
                                className="flex items-center gap-1.5 text-xs font-bold text-ink"
                            >
                                <Folder size={12} className="text-primary" />
                                Cloud folder link
                            </label>
                            <input
                                id="twin-cloud-link"
                                type="url"
                                value={cloudLink}
                                onChange={(e) => onCloudLinkChange(e.target.value)}
                                placeholder="https://drive.google.com/..."
                                className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:bg-surface focus:outline-none"
                            />
                        </div>

                        <div>
                            <label htmlFor="twin-notes" className="block text-xs font-bold text-ink">
                                Styling &amp; brand notes
                            </label>
                            <textarea
                                id="twin-notes"
                                rows={2}
                                value={instructions}
                                onChange={(e) => onInstructionsChange(e.target.value)}
                                placeholder="Hair texture, makeup, lighting mood, or campaign usage..."
                                className="mt-1 max-h-36 w-full resize-y rounded-xl border border-ink/15 bg-surface-2 px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-subtle/60 focus:border-primary focus:bg-surface focus:outline-none"
                            />
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
