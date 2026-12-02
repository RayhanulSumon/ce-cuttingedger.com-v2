export interface RedirectRule {
    id: number;
    source_path: string;
    target_url: string;
    status_code: number;
    hit_count: number;
    is_regex: boolean;
    is_active: boolean;
    notes?: string;
    last_accessed_at?: string;
    created_at: string;
}

export interface NotFoundLog {
    id: number;
    path: string;
    referer?: string;
    user_agent?: string;
    hit_count: number;
    last_seen_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    links: PaginationLink[];
    total: number;
    current_page: number;
    last_page: number;
}

export interface RedirectStats {
    total_redirects: number;
    total_hits: number;
    total_404s: number;
}

export interface RedirectFilters {
    search?: string;
}

export type RedirectsTab = "rules" | "404s";

export interface RedirectsIndexProps {
    redirects: PaginatedData<RedirectRule>;
    notFoundLogs: NotFoundLog[];
    filters: RedirectFilters;
    stats: RedirectStats;
}
