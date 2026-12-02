export interface ChatSessionItem {
    id: string;
    lead_name: string;
    lead_email?: string;
    lead_phone?: string;
    company?: string;
    service_interest?: string;
    status: "active" | "idle" | "converted" | "abandoned";
    mode?: "bot" | "operator";
    needs_human?: boolean;
    operator_name?: string;
    ip_address?: string;
    messages_count: number;
    last_active_at?: string;
    last_active_formatted: string;
    created_at: string;
}

export interface TranscriptToolResult {
    type?: string;
    service_name?: string;
    quantity?: number | string;
    total_price?: number | string;
    datetime_formatted?: string;
}

export interface TranscriptMessage {
    id: number;
    sender: "user" | "assistant" | "system" | "operator";
    content: string;
    attachments: string[];
    tool_results?: TranscriptToolResult[];
    created_at_formatted: string;
}

export interface TranscriptSessionMeta {
    id?: string;
    lead_name?: string;
    lead_email?: string;
    ip_address?: string;
    mode?: "bot" | "operator";
    needs_human?: boolean;
    operator_name?: string;
}

export interface TranscriptData {
    session: TranscriptSessionMeta;
    messages: TranscriptMessage[];
}

export interface ChatSessionStats {
    total_sessions: number;
    captured_leads: number;
    converted: number;
    active_recent: number;
    needs_human?: number;
    operator_active?: number;
}

export interface ChatSessionsIndexProps {
    sessions: {
        data: ChatSessionItem[];
        current_page: number;
        last_page: number;
    };
    stats: ChatSessionStats;
    currentStatus?: string;
}

export type BulkDeleteType = "empty" | "all";
