import React from "react";
import { Globe } from "lucide-react";
import { SeoFieldsData, SeoManager } from "@/Components/Admin/UI/SeoManager";
import { BlogFormData } from "./types";

interface BlogSeoCardProps {
    data: Pick<
        BlogFormData,
        | "title"
        | "excerpt"
        | "slug"
        | "cover_image"
        | "meta_title"
        | "meta_description"
        | "meta_keywords"
        | "canonical_url"
        | "og_image"
        | "robots"
    >;
    onChange: <K extends keyof SeoFieldsData>(
        field: K,
        value: SeoFieldsData[K]
    ) => void;
}

export function BlogSeoCard({ data, onChange }: BlogSeoCardProps) {
    return (
        <div className="rounded-xl border border-line bg-surface p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-line">
                <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-primary-ink" />
                    <span className="text-xs font-bold uppercase tracking-wider text-ink">
                        DYNAMIC SEARCH ENGINE OPTIMIZATION (SEO)
                    </span>
                </div>
                <span className="text-2xs text-subtle">
                    Live Google SERP &amp; OpenGraph Analyzer
                </span>
            </div>

            <SeoManager
                data={{
                    meta_title: data.meta_title,
                    meta_description: data.meta_description,
                    meta_keywords: data.meta_keywords,
                    canonical_url: data.canonical_url,
                    og_image: data.og_image,
                    robots: data.robots,
                }}
                onChange={onChange}
                fallbackTitle={data.title}
                fallbackDescription={data.excerpt}
                fallbackSlug={data.slug}
                fallbackImage={data.cover_image}
            />
        </div>
    );
}
