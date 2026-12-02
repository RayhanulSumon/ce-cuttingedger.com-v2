import type {
    AiFashionModel,
    AiFashionModelAttributeItem,
    TwinPosePreset,
} from '@/Components/Landing/AiFashionModels/twins';
import type { StudioImageValidationResult } from '@/lib/studioImageValidation';

export type { AiFashionModel, AiFashionModelAttributeItem, TwinPosePreset };

export interface AdminAiFashionModelItem extends AiFashionModel {
    isFeaturedOnHome?: boolean;
    isActive?: boolean;
    sortOrder?: number;
    hasSourceZip?: boolean;
    sourceZipName?: string | null;
    sourceZipSize?: number | null;
}

export interface AiFashionModelsPageProps {
    twins: AdminAiFashionModelItem[];
    attributes: AiFashionModelAttributeItem[];
    defaultPoses: TwinPosePreset[];
}

export type ActiveSectionTab = 'models' | 'attributes';
export type ModelFilter = 'all' | 'homepage' | 'available' | 'sold_out' | 'upcoming';
export type TwinModalTab = 'basic' | 'poses';
export type AttributeInputType = 'unit_input' | 'select' | 'multi_input';

export interface ModelFilterCounts {
    homepage: number;
    available: number;
    soldOut: number;
    upcoming: number;
}

export interface TwinFormValues {
    isUpcomingModel: boolean;
    name: string;
    lookNumber: number;
    archetype: string;
    description: string;
    presetPrice: string;
    customOrderPrice: string;
    lifetimePrice: string;
    downloadCount: number;
    listedAt: string;
    sortOrder: number;
    isFeaturedOnHome: boolean;
    isActive: boolean;
    isCopyrightSold: boolean;
}

export interface TwinFormMediaState {
    modelImageFile: File | null;
    modelImagePreviewUrl: string;
    modelImageMeta: StudioImageValidationResult | null;
    sourceZipFile: File | null;
    removeSourceZip: boolean;
    poses: TwinPosePreset[];
    poseFiles: Record<number, File | null>;
    poseMeta: Record<number, StudioImageValidationResult>;
}

export interface AttributeFormValues {
    name: string;
    inputType: AttributeInputType;
    optionsText: string;
    allowCustom: boolean;
    customLabel: string;
    placeholder: string;
    isRequired: boolean;
    isActive: boolean;
    sortOrder: number;
}
