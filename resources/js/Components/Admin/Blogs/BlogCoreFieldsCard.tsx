import React from "react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Textarea } from "@/Components/ui/textarea";
import { Badge } from "@/Components/ui/badge";
import { RichContentEditor } from "@/Components/Admin/UI/RichContentEditor";
import {
    AlertCircle,
    Check,
    Copy,
    FileText,
    Globe,
    Sparkles,
} from "lucide-react";
import { BlogFormData, BlogFormErrors, BlogFormSetData } from "./types";

interface BlogCoreFieldsCardProps {
    isEdit: boolean;
    data: Pick<BlogFormData, "title" | "slug" | "excerpt" | "body">;
    errors: BlogFormErrors;
    setField: BlogFormSetData;
    isUrlCopied: boolean;
    onGenerateSlug: () => void;
    onCopyLiveUrl: () => void;
}

export function BlogCoreFieldsCard({
    isEdit,
    data,
    errors,
    setField,
    isUrlCopied,
    onGenerateSlug,
    onCopyLiveUrl,
}: BlogCoreFieldsCardProps) {
    return (
        <div className="rounded-xl border border-line bg-surface p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-line">
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary-ink" />
                    <span className="text-xs font-bold uppercase tracking-wider text-ink">
                        CORE ARTICLE ATTRIBUTES
                    </span>
                </div>
                <Badge className="bg-surface-2 text-subtle border-line text-2xs">
                    Markdown &amp; HTML Compatible
                </Badge>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs text-ink-2 flex items-center justify-between">
                        <span>Article Headline / Title *</span>
                        <span className="text-subtle text-2xs">Required</span>
                    </label>
                    <Input
                        value={data.title}
                        onChange={(e) => setField("title", e.target.value)}
                        placeholder="e.g. Kinetic Physics: Sculpting Tactile Interfaces"
                        className="bg-surface border-line focus:border-ring text-lg font-medium text-ink placeholder:text-faint h-12"
                        required
                    />
                    {errors.title && (
                        <p className="text-danger text-xs flex items-center gap-1.5 mt-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {errors.title}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-xs text-ink-2">
                            URL Slug{" "}
                            {isEdit
                                ? "*"
                                : "(Optional - auto-generated if left blank)"}
                        </label>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onGenerateSlug}
                            disabled={!data.title}
                            className="h-6 px-2 text-2xs text-primary-ink hover:text-primary-ink hover:bg-primary-soft gap-1 cursor-pointer"
                        >
                            <Sparkles className="w-3 h-3" />
                            <span>Generate from Title</span>
                        </Button>
                    </div>
                    <div className="relative">
                        <Input
                            value={data.slug}
                            onChange={(e) => setField("slug", e.target.value)}
                            placeholder="kinetic-physics-tactile-interfaces"
                            className="bg-surface border-line focus:border-ring text-sm text-ink-2"
                            required={isEdit}
                        />
                    </div>
                    <div className="text-2xs text-subtle flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1 min-w-0">
                            <Globe className="w-3 h-3 shrink-0 text-subtle" />
                            <span>Live URL preview:</span>
                            <span className="text-primary-ink">
                                https://cuttingedger.com/blog/
                                {data.slug || "your-slug"}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={onCopyLiveUrl}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-2 hover:bg-surface-2 border border-line hover:border-line-strong text-ink-2 hover:text-ink transition-all cursor-pointer text-2xs shrink-0"
                            title="Copy live URL to clipboard"
                        >
                            {isUrlCopied ? (
                                <>
                                    <Check className="w-3 h-3 text-success" />
                                    <span className="text-success font-medium">
                                        Copied
                                    </span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3 h-3 text-subtle" />
                                    <span>Copy</span>
                                </>
                            )}
                        </button>
                    </div>
                    {errors.slug && (
                        <p className="text-danger text-xs flex items-center gap-1.5 mt-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {errors.slug}
                        </p>
                    )}
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className="text-xs text-ink-2">
                        Article Summary *
                    </label>
                    <span className="text-2xs text-subtle">
                        {data.excerpt.length} characters (Recommended: 120-160)
                    </span>
                </div>
                <Textarea
                    rows={3}
                    value={data.excerpt}
                    onChange={(e) => setField("excerpt", e.target.value)}
                    placeholder="A brief 1–2 sentence overview of the article. This appears on blog preview cards and search results."
                    className="bg-surface border-line focus:border-ring text-sm text-ink-2 leading-relaxed"
                    required
                />
                {errors.excerpt && (
                    <p className="text-danger text-xs flex items-center gap-1.5 mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.excerpt}
                    </p>
                )}
            </div>

            <div className="space-y-2">
                <label className="text-xs text-ink-2 block">
                    Full Article Body Content *
                </label>
                <div className="rounded-lg overflow-hidden border border-line bg-surface">
                    <RichContentEditor
                        value={data.body}
                        onChange={(val) => setField("body", val)}
                        placeholder="Write your article here using rich markdown or html syntax..."
                    />
                </div>
                {errors.body && (
                    <p className="text-danger text-xs flex items-center gap-1.5 mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.body}
                    </p>
                )}
            </div>
        </div>
    );
}
