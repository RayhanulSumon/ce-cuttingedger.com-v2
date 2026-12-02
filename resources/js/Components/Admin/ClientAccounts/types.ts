export interface ClientAccountRecord {
    id: number;
    name: string;
    email: string;
    company?: string | null;
    phone?: string | null;
    avatar?: string | null;
    google_linked?: boolean;
    status: string;
    email_verified?: boolean;
    email_verified_at?: string | null;
    orders_count?: number;
    credits_balance?: number;
    active_plan_name?: string | null;
    credits_expires_at_formatted?: string | null;
    is_credits_expired?: boolean;
    last_login_at?: string;
    created_at?: string;
}

export interface ClientAccountsIndexProps {
    clients: ClientAccountRecord[];
    clientRoleId: number;
}

export interface ClientAccountFormData {
    name: string;
    email: string;
    company: string;
    phone: string;
    role_id: number;
    status: string;
    email_verified: boolean;
    password: string;
}
