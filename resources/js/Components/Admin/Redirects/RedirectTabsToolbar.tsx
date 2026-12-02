import React from "react";
import { Download, Plus, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { RedirectsTab } from "./types";

interface RedirectHeaderActionsProps {
    onExport: () => void;
    onImport: () => void;
    onCreate: () => void;
}

export function RedirectHeaderActions({
    onExport,
    onImport,
    onCreate,
}: RedirectHeaderActionsProps) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Button
                variant="outline"
                onClick={onExport}
                className="min-h-10 sm:min-h-9 border-line bg-surface hover:bg-surface-2 text-xs text-ink-2"
            >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export CSV
            </Button>
            <Button
                variant="outline"
                onClick={onImport}
                className="min-h-10 sm:min-h-9 border-line bg-surface hover:bg-surface-2 text-xs text-ink-2"
            >
                <Upload className="w-3.5 h-3.5 mr-1.5" />
                Import CSV
            </Button>
            <Button
                onClick={onCreate}
                className="min-h-10 sm:min-h-9 bg-primary text-primary-foreground hover:bg-primary-hover font-semibold text-xs shadow-xs"
            >
                <Plus className="w-4 h-4 mr-1.5" />
                New Redirect
            </Button>
        </div>
    );
}

interface RedirectTabsToolbarProps {
    activeTab: RedirectsTab;
    onTabChange: (tab: RedirectsTab) => void;
    totalRedirects: number;
    total404s: number;
    notFoundLogsCount: number;
    searchQuery: string;
    onSearchQueryChange: (value: string) => void;
    onSearchSubmit: (e: React.FormEvent) => void;
    onClear404s: () => void;
}

export function RedirectTabsToolbar({
    activeTab,
    onTabChange,
    totalRedirects,
    total404s,
    notFoundLogsCount,
    searchQuery,
    onSearchQueryChange,
    onSearchSubmit,
    onClear404s,
}: RedirectTabsToolbarProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => onTabChange("rules")}
                    className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                        activeTab === "rules"
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "bg-surface border border-line text-muted hover:text-ink"
                    }`}
                >
                    Active Redirect Rules ({totalRedirects})
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange("404s")}
                    className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                        activeTab === "404s"
                            ? "bg-warning text-white shadow-xs"
                            : "bg-surface border border-line text-muted hover:text-ink"
                    }`}
                >
                    <span>404 Monitoring Log</span>
                    {total404s > 0 && (
                        <span
                            className={`px-1.5 py-0.5 rounded-full text-2xs font-bold ${
                                activeTab === "404s"
                                    ? "bg-surface text-warning"
                                    : "bg-warning-soft text-warning"
                            }`}
                        >
                            {total404s}
                        </span>
                    )}
                </button>
            </div>

            {activeTab === "rules" && (
                <form
                    onSubmit={onSearchSubmit}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto"
                >
                    <div className="relative flex-1 sm:flex-none">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => onSearchQueryChange(e.target.value)}
                            placeholder="Filter by source or target..."
                            className="h-9 sm:h-8 pl-8 text-xs bg-surface border-line w-full sm:w-64 text-ink placeholder:text-faint"
                        />
                    </div>
                    <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        className="min-h-10 sm:min-h-8 text-xs"
                    >
                        Search
                    </Button>
                </form>
            )}

            {activeTab === "404s" && notFoundLogsCount > 0 && (
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={onClear404s}
                    className="min-h-10 sm:min-h-8 text-xs bg-danger-soft hover:bg-danger-soft text-danger border border-danger/25 self-start sm:self-auto"
                >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Clear 404 Logs
                </Button>
            )}
        </div>
    );
}
