import { router } from "@inertiajs/react";

/** Mutations and export actions for admin redirect rules and 404 logs. */
export function useRedirectActions() {
    const toggleRule = (id: number) => {
        router.post(route("admin.redirects.toggle", id));
    };

    const deleteRule = (id: number, source: string) => {
        if (
            confirm(
                `Delete redirect for "${source}"? This will stop routing traffic for this path immediately.`
            )
        ) {
            router.delete(route("admin.redirects.destroy", id));
        }
    };

    const clear404s = () => {
        if (confirm("Clear all recorded 404 error logs? This cannot be undone.")) {
            router.delete(route("admin.redirects.clear-404s"));
        }
    };

    const exportCsv = () => {
        window.open(route("admin.redirects.export"), "_blank");
    };

    return {
        toggleRule,
        deleteRule,
        clear404s,
        exportCsv,
    };
}
