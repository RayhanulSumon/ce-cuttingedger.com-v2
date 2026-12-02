import { useMemo, useState } from 'react';
import { DEFAULT_POSES } from '../AiFashionModelPoseReferenceSection';

export function usePoseFilesState(initialPoses?: string[]) {
    const [selectedPoses, setSelectedPoses] = useState<string[]>(() =>
        Array.isArray(initialPoses) ? initialPoses : []
    );
    const [poseFiles, setPoseFiles] = useState<Record<string, File[]>>({});
    const [referenceError, setReferenceError] = useState<string | null>(null);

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
            if (!movedFile) return prev;
            const existingTarget = next[toPose];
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

    const uploadedPoseEntries = useMemo(
        () =>
            selectedPoses
                .filter((pose) => (poseFiles[pose]?.length ?? 0) > 0)
                .map((pose) => [pose, poseFiles[pose]] as const),
        [selectedPoses, poseFiles]
    );

    const resetPoses = () => {
        setSelectedPoses([]);
        setPoseFiles({});
    };

    return {
        selectedPoses,
        setSelectedPoses,
        poseFiles,
        setPoseFiles,
        referenceError,
        setReferenceError,
        uploadedPoseEntries,
        togglePose,
        handleSetPoseFiles,
        handleReassignPoseFile,
        handleBulkAddFiles,
        resetPoses,
    };
}
