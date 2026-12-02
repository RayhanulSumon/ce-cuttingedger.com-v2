import { Look, LookPiece } from '@/Components/Landing/TryOn/looks';
import { StudioImageValidationResult } from '@/lib/studioImageValidation';

export interface Pin {
    left: number;
    top: number;
}

export interface AdminTryOnLookItem extends Look {
    isFeaturedOnHome?: boolean;
    isActive?: boolean;
    sortOrder?: number;
}

export interface TryOnLooksPageProps {
    looks: AdminTryOnLookItem[];
}

export type LookModalTab = 'info' | 'pins';

export interface SaveTryOnLookPayload {
    model_name: string;
    sort_order: number;
    is_featured_on_home: boolean;
    is_active: boolean;
    model_image: File | null;
    pieces: LookPiece[];
    piece_images: Record<string, File>;
    pins: Pin[];
}

export interface TryOnLookFormErrors {
    [key: string]: string;
}

export interface ActivePieceState {
    piece: LookPiece | undefined;
    pin: Pin;
    file: File | null;
    previewUrl: string;
    meta: StudioImageValidationResult | null;
    error?: string;
}
