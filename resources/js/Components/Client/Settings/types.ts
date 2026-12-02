export const ACCEPTED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

export interface ClientSettingsUser {
    name?: string | null;
    email?: string | null;
    company?: string | null;
    phone?: string | null;
    avatar?: string | null;
}

export interface ClientSettingsSectionProps {
    user?: ClientSettingsUser | null;
    availableCredits: number;
    activePlanName?: string | null;
}
