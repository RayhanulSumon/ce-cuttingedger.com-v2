import React, { useCallback, useMemo, useState } from "react";
import { useForm } from "@inertiajs/react";
import { route } from "ziggy-js";
import { SeoFieldsData } from "@/Components/Admin/UI/SeoManager";
import {
    BlogFormData,
    BlogFormProps,
    BlogFormSetData,
    BlogStatus,
} from "./types";

function toSlug(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export function useBlogForm({
    mode,
    blog,
    categories = [],
    authors = [],
}: BlogFormProps) {
    const isEdit = mode === "edit";
    const initialTags = blog?.tags
        ? Array.isArray(blog.tags)
            ? blog.tags.join(", ")
            : String(blog.tags)
        : "";
    const initialPrimaryId: string | number =
        blog?.category?.parent_id ??
        blog?.blog_category_id ??
        categories[0]?.id ??
        "";
    const initialSubId: string | number = blog?.category?.parent_id
        ? blog.blog_category_id
        : "";

    const [primaryCategoryId, setPrimaryCategoryId] =
        useState<string | number>(initialPrimaryId);
    const [subcategoryId, setSubcategoryId] =
        useState<string | number>(initialSubId);
    const [isUrlCopied, setIsUrlCopied] = useState(false);

    const { data, setData, post, put, processing, errors, isDirty } =
        useForm<BlogFormData>({
            title: blog?.title || "",
            slug: blog?.slug || "",
            blog_category_id: initialSubId || initialPrimaryId,
            author_id: blog?.author_id || authors[0]?.id || "",
            excerpt: blog?.excerpt || "",
            body: blog?.body || "",
            cover_image: blog?.cover_image || "",
            is_featured: !!blog?.is_featured,
            status: (blog?.status || "published") as BlogStatus,
            tags: initialTags,
            meta_title: blog?.meta_title || "",
            meta_description: blog?.meta_description || "",
            meta_keywords: blog?.meta_keywords || "",
            canonical_url: blog?.canonical_url || "",
            og_image: blog?.og_image || "",
            robots: blog?.robots || "index, follow",
        });

    const setField: BlogFormSetData = useCallback(
        (key, value) => setData((prev) => ({ ...prev, [key]: value })),
        [setData]
    );

    const handleSeoFieldChange = useCallback(
        <K extends keyof SeoFieldsData>(field: K, value: SeoFieldsData[K]) => {
            setData((prev) => ({ ...prev, [field]: value }));
        },
        [setData]
    );

    const handlePrimaryCategoryChange = useCallback(
        (val: string) => {
            const nextPrimaryId = Number(val) || val;
            setPrimaryCategoryId(nextPrimaryId);
            setSubcategoryId("");
            setData("blog_category_id", nextPrimaryId);
        },
        [setData]
    );

    const handleSubcategoryChange = useCallback(
        (val: string) => {
            const nextSubId = val === "none" ? "" : Number(val) || val;
            setSubcategoryId(nextSubId);
            setData("blog_category_id", nextSubId || primaryCategoryId);
        },
        [primaryCategoryId, setData]
    );

    const handleGenerateSlug = useCallback(() => {
        if (!data.title) return;
        setData("slug", toSlug(data.title));
    }, [data.title, setData]);

    const handleCopyLiveUrl = useCallback(() => {
        const fullUrl = `https://cuttingedger.com/blog/${data.slug || "your-slug"}`;
        navigator.clipboard.writeText(fullUrl);
        setIsUrlCopied(true);
        setTimeout(() => setIsUrlCopied(false), 2000);
    }, [data.slug]);

    const handleSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            if (isEdit && blog) {
                put(route("admin.blogs.update", blog.id));
            } else {
                post(route("admin.blogs.store"));
            }
        },
        [isEdit, blog, put, post]
    );

    const activeSubcategories = useMemo(
        () => categories.find((c) => String(c.id) === String(primaryCategoryId))?.subcategories || [],
        [categories, primaryCategoryId]
    );
    const selectedAuthor = useMemo(
        () => authors.find((a) => String(a.id) === String(data.author_id)),
        [authors, data.author_id]
    );
    const selectedCategory = useMemo(
        () => categories.find((c) => String(c.id) === String(primaryCategoryId)),
        [categories, primaryCategoryId]
    );
    const selectedSubcategory = useMemo(
        () => activeSubcategories.find((s) => String(s.id) === String(subcategoryId)),
        [activeSubcategories, subcategoryId]
    );
    const tagPills = useMemo(
        () => data.tags.split(",").map((t) => t.trim()).filter(Boolean),
        [data.tags]
    );

    return {
        isEdit, data, setField, processing, errors, isDirty,
        primaryCategoryId, subcategoryId, activeSubcategories,
        selectedAuthor, selectedCategory, selectedSubcategory, tagPills,
        isUrlCopied, handlePrimaryCategoryChange, handleSubcategoryChange,
        handleGenerateSlug, handleCopyLiveUrl, handleSeoFieldChange, handleSubmit,
    };
}
