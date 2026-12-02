import type {
    AiFashionModel,
    AiFashionModelAttributeItem,
} from '@/Components/Landing/AiFashionModels/twins';
import type { StudioBackgroundValue } from '../StudioBackgroundSelector';

export type OrderMode = 'custom' | 'preset' | 'lifetime';

export type AttrValueRecord = Record<string, string | undefined>;
export type AttrValuesMap = Record<string, AttrValueRecord>;

export interface OrderClientUser {
    name: string;
    email: string;
    company?: string | null;
    phone?: string | null;
    email_verified_at?: string | null;
    role?: string | null;
    credits_balance?: number | null;
}

export interface OrderPageProps {
    auth?: {
        user?: OrderClientUser | null;
    };
    flash?: { success?: string; error?: string };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export interface AiFashionModelOrderDraft {
    mode: OrderMode;
    selectedTwinId: number | null;
    selectedTwinIndex: number | null;
    attrValues: AttrValuesMap;
    studioBackground?: StudioBackgroundValue;
    selectedPoses: string[];
    name: string;
    email: string;
    company: string;
    phone: string;
    cloudLink: string;
    instructions: string;
}

export interface AiFashionModelOrderConfiguratorProps {
    aiFashionModels?: AiFashionModel[];
    attributes?: AiFashionModelAttributeItem[];
    initialMode?: OrderMode;
    initialTwinSlug?: string;
    initialReference?: string;
    /** True when rendered inside the Client Portal layout instead of the public frontend page. */
    embedded?: boolean;
    /** Optional controlled mode setter when the parent header renders mode tabs. */
    mode?: OrderMode;
    onModeChange?: (mode: OrderMode) => void;
    /** Optional callback reporting the currently selected twin to a parent header. */
    onActiveTwinChange?: (twin: AiFashionModel | null) => void;
    /** Optional externally selected twin (e.g. chosen from the in-portal Studio Twins modal). */
    externalSelectedTwin?: AiFashionModel | null;
    /** Optional callback to open the Buy Credits modal from Order Summary. */
    onBuyCredits?: () => void;
}
