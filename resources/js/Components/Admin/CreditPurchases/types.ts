export type CreditPurchaseBillingType = 'one_time' | 'monthly' | string;
export type CreditPurchaseProvider = 'manual' | 'stripe' | string;
export type CreditPurchasePaymentStatus = 'unpaid' | 'invoice_sent' | 'paid' | 'failed' | 'refunded' | string;
export type CreditPurchaseStatus = 'pending' | 'active' | 'expired' | 'cancelled' | 'refunded' | string;

export interface CreditPurchaseItem {
    id: number;
    reference_number: string;
    user_id: number;
    client_name: string;
    client_email: string;
    client_company?: string | null;
    client_phone?: string | null;
    client_credits_balance: number;
    pricing_plan_id?: number | null;
    plan_name: string;
    billing_type: CreditPurchaseBillingType;
    base_credits: number;
    bonus_credits: number;
    total_credits: number;
    amount_usd: number;
    currency: string;
    effective_rate_per_credit: number;
    validity_days: number;
    features_snapshot: string[];
    payment_provider: CreditPurchaseProvider;
    payment_status: CreditPurchasePaymentStatus;
    status: CreditPurchaseStatus;
    stripe_customer_id?: string | null;
    stripe_checkout_session_id?: string | null;
    stripe_payment_intent_id?: string | null;
    stripe_subscription_id?: string | null;
    stripe_invoice_id?: string | null;
    credits_activated: boolean;
    activated_at_formatted?: string | null;
    expires_at_formatted?: string | null;
    is_expired: boolean;
    approver_name?: string | null;
    client_notes?: string | null;
    admin_notes?: string | null;
    created_at_formatted: string;
}

export interface CreditPurchaseStats {
    total: number;
    pending: number;
    active: number;
    one_time_count: number;
    monthly_count: number;
    manual_count: number;
    stripe_count: number;
    total_credits_issued: number;
    paid_revenue: number;
}

export interface CreditPurchasesPagination {
    data: CreditPurchaseItem[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    from: number;
    to: number;
}

export interface CreditPurchaseFilters {
    currentStatus?: string;
    currentBillingType?: string;
    currentProvider?: string;
    searchTerm?: string;
}

export interface CreditPurchasesPageProps extends CreditPurchaseFilters {
    purchases: CreditPurchasesPagination;
    stats: CreditPurchaseStats;
}

export function canApprovePurchase(purchase: CreditPurchaseItem): boolean {
    return !purchase.credits_activated && purchase.status !== 'cancelled' && purchase.status !== 'refunded';
}
