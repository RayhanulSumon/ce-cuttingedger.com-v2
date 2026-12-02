import React from "react";
import { Link } from "@inertiajs/react";
import { route } from "ziggy-js";
import { Button } from "@/Components/ui/button";
import { Switch } from "@/Components/ui/switch";
import { Badge } from "@/Components/ui/badge";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { ArrowLeft, ExternalLink, Eye, Layers, Save } from "lucide-react";
import { BlogStatus } from "./types";

interface BlogPublishingCardProps {
    isEdit: boolean;
    blogSlug?: string;
    status: BlogStatus;
    isFeatured: boolean;
    processing: boolean;
    onStatusChange: (status: BlogStatus) => void;
    onFeaturedChange: (checked: boolean) => void;
}

export function BlogPublishingCard({
    isEdit,
    blogSlug,
    status,
    isFeatured,
    processing,
    onStatusChange,
    onFeaturedChange,
}: BlogPublishingCardProps) {
    return (
        <div className="rounded-xl border border-line bg-surface p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-line">
                <span className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                    <Layers className="w-4 h-4 text-primary-ink" />
                    PUBLISHING HUB
                </span>
                <span
                    className={`px-2 py-0.5 text-2xs font-bold uppercase tracking-wider rounded border ${
                        status === "published"
                            ? "border-success/25 bg-success-soft text-success"
                            : status === "draft"
                                ? "border-warning/25 bg-warning-soft text-warning"
                                : "border-line bg-surface-2 text-subtle"
                    }`}
                >
                    {status}
                </span>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs text-ink-2">Publication Stage</label>
                <Select
                    value={status}
                    onValueChange={(val) => onStatusChange(val as BlogStatus)}
                >
                    <SelectTrigger className="h-11 bg-surface border-line hover:border-line-strong focus:border-ring text-ink">
                        <SelectValue>
                            <div className="flex items-center gap-2 text-sm">
                                <span
                                    className={`w-2 h-2 rounded-full ${
                                        status === "published"
                                            ? "bg-success shadow-xs"
                                            : status === "draft"
                                                ? "bg-warning shadow-xs"
                                                : "bg-faint"
                                    }`}
                                />
                                <span className="font-medium text-ink">
                                    {status === "published"
                                        ? "Published (Live to Public)"
                                        : status === "draft"
                                            ? "Draft (Private in Studio)"
                                            : "Archived (Unlisted)"}
                                </span>
                            </div>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-line text-ink shadow-2xl">
                        <SelectGroup>
                            <SelectLabel>PUBLICATION STAGES</SelectLabel>
                            <SelectItem
                                value="published"
                                className="py-2.5 cursor-pointer"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-success shadow-xs shrink-0" />
                                    <div className="flex flex-col text-left">
                                        <span className="font-medium text-ink text-sm">
                                            Published
                                        </span>
                                        <span className="text-2xs text-subtle">
                                            Live &amp; indexable across public
                                            journal
                                        </span>
                                    </div>
                                </div>
                            </SelectItem>
                            <SelectItem
                                value="draft"
                                className="py-2.5 cursor-pointer"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-warning shadow-xs shrink-0" />
                                    <div className="flex flex-col text-left">
                                        <span className="font-medium text-ink text-sm">
                                            Draft
                                        </span>
                                        <span className="text-2xs text-subtle">
                                            Private to workspace editorial team
                                        </span>
                                    </div>
                                </div>
                            </SelectItem>
                            <SelectItem
                                value="archived"
                                className="py-2.5 cursor-pointer"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-faint shrink-0" />
                                    <div className="flex flex-col text-left">
                                        <span className="font-medium text-ink text-sm">
                                            Archived
                                        </span>
                                        <span className="text-2xs text-subtle">
                                            Unlisted and hidden from search
                                            feeds
                                        </span>
                                    </div>
                                </div>
                            </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-line bg-surface-2">
                <div className="space-y-0.5">
                    <label className="text-xs text-ink cursor-pointer flex items-center gap-1.5">
                        <span>Featured Article</span>
                        {isFeatured && (
                            <Badge className="bg-primary text-primary-foreground text-2xs font-bold px-1 py-0 h-4">
                                HERO
                            </Badge>
                        )}
                    </label>
                    <p className="text-2xs text-subtle">
                        Pin to top of public journal
                    </p>
                </div>
                <Switch
                    checked={isFeatured}
                    onCheckedChange={onFeaturedChange}
                />
            </div>

            <div className="pt-2 space-y-2.5">
                <Button
                    type="submit"
                    disabled={processing}
                    className="w-full h-11 bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
                >
                    <Save className="w-4 h-4" />
                    <span>
                        {processing
                            ? isEdit
                                ? "Saving Updates..."
                                : "Publishing..."
                            : isEdit
                                ? "Save Article Changes"
                                : "Publish Article"}
                    </span>
                </Button>

                <Link
                    href={route("admin.blogs.index")}
                    className="block w-full"
                >
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full h-9 border-line bg-surface-2 hover:bg-surface-2 text-ink-2 hover:text-ink text-xs gap-2 cursor-pointer"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Discard &amp; Return to List</span>
                    </Button>
                </Link>

                {isEdit && blogSlug && (
                    <a
                        href={`/blog/${blogSlug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block w-full"
                    >
                        <Button
                            type="button"
                            variant="ghost"
                            className="w-full h-8 text-2xs text-subtle hover:text-ink hover:bg-surface-2 gap-1.5 cursor-pointer"
                        >
                            <Eye className="w-3 h-3 text-primary-ink" />
                            <span>Preview Public Article</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                        </Button>
                    </a>
                )}
            </div>
        </div>
    );
}
