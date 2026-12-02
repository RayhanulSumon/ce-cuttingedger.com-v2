import type React from 'react';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';

export interface PoseCategory {
    name: string;
    icon: 'catalog' | 'editorial' | 'detail';
    poses: string[];
}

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

export interface AiFashionModelPoseReferenceSectionProps {
    stepLabel: string;
    selectedPoses: string[];
    onTogglePose: (pose: string) => void;
    onSetSelectedPoses?: (poses: string[]) => void;
    poseFiles?: Record<string, File[]>;
    poseErrors?: Record<string, string>;
    onSetPoseFiles?: (pose: string, files: File[]) => void;
    onReassignPoseFile?: (fromPose: string, toPose: string) => void;
    onBulkAddFiles?: (files: File[]) => void;
    isReferenceRequired?: boolean;
    referenceError?: string | null;
    cloudLink: string;
    onCloudLinkChange: (value: string) => void;
    instructions: string;
    onInstructionsChange: (value: string) => void;
    sectionRef?: React.RefObject<HTMLDivElement | null>;
    demoTwin?: AiFashionModel | null;
}

export interface PoseCardProps {
    pose: string;
    isSelected: boolean;
    isExtraPose: boolean;
    isReferenceRequired: boolean;
    demoTwin?: AiFashionModel | null;
    files?: File[];
    errorMessage?: string | null;
    index: number;
    totalCount: number;
    onToggle: () => void;
    onSelectFiles: (files: File[]) => void;
    onOpenPreview: () => void;
}
