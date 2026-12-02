import React, { useState } from "react";
import { router } from "@inertiajs/react";
import { RedirectFilters, RedirectsTab } from "./types";

/** Filter, tab, and pagination navigation state for the admin redirects index. */
export function useRedirectFilters(filters: RedirectFilters) {
    const [searchQuery, setSearchQuery] = useState(filters.search || "");
    const [activeTab, setActiveTab] = useState<RedirectsTab>("rules");

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route("admin.redirects.index"),
            { search: searchQuery },
            { preserveState: true, replace: true }
        );
    };

    const goToPageUrl = (url: string | null) => {
        if (url) {
            router.get(url);
        }
    };

    return {
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,
        handleSearch,
        goToPageUrl,
    };
}
