export type OrderStatus = 'pending' | 'in_production' | 'review' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'invoice_sent' | 'free_trial';

export interface OrderItem {
    id: number;
    order_number: string;
    order_type?: string;
    ai_fashion_model_id?: number | null;
    try_on_look_id?: number | null;
    chat_session_id?: string;
    client_name: string;
    client_email: string;
    client_phone?: string;
    company?: string;
    monthly_volume?: string;
    service_name: string;
    service_slug: string;
    complexity: string;
    quantity: number;
    uploaded_count: number;
    unit_price: number;
    discount_percent: number;
    total_price: number;
    currency: string;
    turnaround: string;
    images: string[];
    specifications?: Record<string, any>;
    completed_files: string[];
    cloud_link?: string | null;
    instructions?: string;
    admin_notes?: string;
    status: OrderStatus;
    payment_status: PaymentStatus;
    source: string;
    created_at: string;
    created_at_formatted: string;
}

export interface OrdersPagination {
    data: OrderItem[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    from: number;
    to: number;
}

export interface OrderStats {
    total: number;
    pending: number;
    in_production: number;
    completed: number;
    ai_fashion_model_orders?: number;
    try_on_orders?: number;
    credit_orders?: number;
    total_trials?: number;
    total_revenue: number;
}

export interface OrderFilters {
    currentStatus?: string;
    currentPaymentStatus?: string;
    currentType?: string;
    searchTerm?: string;
}

export interface OrdersPageProps extends OrderFilters {
    orders: OrdersPagination;
    stats: OrderStats;
}
