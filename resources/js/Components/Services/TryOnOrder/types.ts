import type { ReusableClientAsset } from '@/Components/Services/AssetGalleryPickerModal';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import type { Look } from '@/Components/Landing/TryOn/looks';

export type BuiltModelAsset = ReusableClientAsset;

export type ModelSource = 'our_model' | 'custom_model';
export type StudioFilter = 'all' | 'looks' | 'twins';
export type GalleryTarget =
    | { type: 'model' }
    | { type: 'tile'; key: string; label: string }
    | null;

export interface TryOnClientUser {
    name: string;
    email: string;
    company?: string | null;
    phone?: string | null;
    email_verified_at?: string | null;
    role?: string | null;
    credits_balance?: number;
}

export interface TryOnPageProps {
    auth?: {
        user?: TryOnClientUser | null;
    };
    flash?: { success?: string; error?: string };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export interface TryOnOrderDraft {
    modelSource: ModelSource;
    selectedLookId: number | null;
    selectedLookName: string;
    instructions: string;
    cloudLink: string;
    name: string;
    email: string;
    company: string;
    phone: string;
}

export interface TryOnOrderConfiguratorProps {
    tryOnLooks?: Look[];
    aiFashionModels?: AiFashionModel[];
    myBuiltModels?: BuiltModelAsset[];
    initialLook?: string;
    initialModelImage?: string;
    onBuyCredits?: () => void;
    /** True when rendered inside the Client Portal layout instead of the public frontend page. */
    embedded?: boolean;
}
