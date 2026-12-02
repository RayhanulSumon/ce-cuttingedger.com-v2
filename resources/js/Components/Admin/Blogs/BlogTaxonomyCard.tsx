import React from "react";
import { BlogCategory, TeamMember } from "@/types/models";
import { Input } from "@/Components/ui/input";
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
import { CornerDownRight, FolderKanban, Tag, User } from "lucide-react";
import { BlogFormErrors } from "./types";

interface BlogTaxonomyCardProps {
    authors: TeamMember[];
    categories: BlogCategory[];
    activeSubcategories: BlogCategory[];
    authorId: string | number;
    primaryCategoryId: string | number;
    subcategoryId: string | number;
    selectedAuthor?: TeamMember;
    selectedCategory?: BlogCategory;
    selectedSubcategory?: BlogCategory;
    tags: string;
    tagPills: string[];
    errors: BlogFormErrors;
    onAuthorChange: (authorId: string | number) => void;
    onPrimaryCategoryChange: (val: string) => void;
    onSubcategoryChange: (val: string) => void;
    onTagsChange: (tags: string) => void;
}

export function BlogTaxonomyCard({
    authors,
    categories,
    activeSubcategories,
    authorId,
    primaryCategoryId,
    subcategoryId,
    selectedAuthor,
    selectedCategory,
    selectedSubcategory,
    tags,
    tagPills,
    errors,
    onAuthorChange,
    onPrimaryCategoryChange,
    onSubcategoryChange,
    onTagsChange,
}: BlogTaxonomyCardProps) {
    return (
        <div className="rounded-xl border border-line bg-surface p-6 space-y-5 shadow-xl">
            <div className="pb-3 border-b border-line">
                <span className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                    <Tag className="w-4 h-4 text-primary" />
                    CATEGORY &amp; AUTHOR
                </span>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs text-ink-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-subtle" />
                    <span>Author / Creator *</span>
                </label>
                <Select
                    value={authorId ? String(authorId) : ""}
                    onValueChange={(val) => onAuthorChange(Number(val) || val)}
                >
                    <SelectTrigger className="h-11 bg-surface border-line hover:border-line-strong focus:border-ring text-ink">
                        <SelectValue placeholder="Select Author">
                            {selectedAuthor ? (
                                <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                                    {selectedAuthor.avatar ? (
                                        <img
                                            src={selectedAuthor.avatar}
                                            alt={selectedAuthor.name}
                                            className="w-5 h-5 rounded-full object-cover border border-line shrink-0"
                                        />
                                    ) : (
                                        <span className="w-5 h-5 rounded-full bg-primary-soft text-primary-ink border border-primary/30 flex items-center justify-center text-2xs font-bold shrink-0">
                                            {selectedAuthor.name.charAt(0)}
                                        </span>
                                    )}
                                    <span className="font-medium text-ink truncate text-sm">
                                        {selectedAuthor.name}
                                    </span>
                                    <span className="text-2xs text-subtle bg-surface-2 border border-line px-1.5 py-0.5 rounded truncate max-w-[140px] shrink-0 hidden sm:inline-block">
                                        {selectedAuthor.role}
                                    </span>
                                </div>
                            ) : (
                                <span className="text-subtle">
                                    Select Author
                                </span>
                            )}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-line text-ink shadow-2xl min-w-[290px] max-w-[440px]">
                        <SelectGroup>
                            <SelectLabel>
                                EDITORIAL CREW &amp; CONTRIBUTORS
                            </SelectLabel>
                            {authors.map((a) => (
                                <SelectItem
                                    key={a.id}
                                    value={String(a.id)}
                                    className="py-2.5 px-3 cursor-pointer focus:bg-primary-soft focus:text-ink data-[highlighted]:bg-primary-soft"
                                >
                                    <div className="flex items-center gap-3 w-full pr-4">
                                        {a.avatar ? (
                                            <img
                                                src={a.avatar}
                                                alt={a.name}
                                                className="w-7 h-7 rounded-full object-cover border border-line shrink-0"
                                            />
                                        ) : (
                                            <div className="w-7 h-7 rounded-full bg-primary-soft text-primary-ink border border-primary/30 flex items-center justify-center text-xs font-bold shrink-0">
                                                {a.name.charAt(0)}
                                            </div>
                                        )}
                                        <div className="flex flex-col min-w-0 text-left">
                                            <span className="font-medium text-ink text-sm truncate">
                                                {a.name}
                                            </span>
                                            <span className="text-2xs text-subtle truncate">
                                                {a.role}
                                            </span>
                                        </div>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                {errors.author_id && (
                    <p className="text-danger text-xs">{errors.author_id}</p>
                )}
            </div>

            <div className="space-y-1.5">
                <label className="text-xs text-ink-2 flex items-center gap-1.5">
                    <FolderKanban className="w-3.5 h-3.5 text-subtle" />
                    <span>Primary Category *</span>
                </label>
                <Select
                    value={primaryCategoryId ? String(primaryCategoryId) : ""}
                    onValueChange={onPrimaryCategoryChange}
                >
                    <SelectTrigger className="h-11 bg-surface border-line hover:border-line-strong focus:border-ring text-ink">
                        <SelectValue placeholder="Select Category">
                            {selectedCategory ? (
                                <div className="flex items-center gap-2 min-w-0 flex-1 text-left">
                                    <FolderKanban className="w-4 h-4 text-primary-ink shrink-0" />
                                    <span className="font-medium text-ink truncate text-sm">
                                        {selectedCategory.name}
                                    </span>
                                </div>
                            ) : (
                                <span className="text-subtle">
                                    Select Category
                                </span>
                            )}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-line text-ink shadow-2xl min-w-[270px]">
                        <SelectGroup>
                            <SelectLabel>CONTENT CATEGORIES</SelectLabel>
                            {categories.map((c) => (
                                <SelectItem
                                    key={c.id}
                                    value={String(c.id)}
                                    className="py-2.5 px-3 cursor-pointer focus:bg-primary-soft focus:text-ink data-[highlighted]:bg-primary-soft"
                                >
                                    <div className="flex items-center justify-between w-full pr-4 gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <FolderKanban className="w-4 h-4 text-primary-ink shrink-0 opacity-80" />
                                            <span className="font-medium text-ink text-sm truncate">
                                                {c.name}
                                            </span>
                                        </div>
                                        {c.subcategories &&
                                            c.subcategories.length > 0 && (
                                                <span className="text-2xs text-primary-ink bg-primary-soft border border-primary/20 px-1.5 py-0.5 rounded shrink-0">
                                                    {c.subcategories.length} sub
                                                </span>
                                            )}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                {errors.blog_category_id && (
                    <p className="text-danger text-xs">
                        {errors.blog_category_id}
                    </p>
                )}
            </div>

            <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                    <label className="text-xs text-ink-2 flex items-center gap-1.5">
                        <CornerDownRight className="w-3.5 h-3.5 text-subtle" />
                        <span>Subcategory (Optional)</span>
                    </label>
                    {activeSubcategories.length > 0 && (
                        <span className="text-2xs text-primary-ink">
                            {activeSubcategories.length} available
                        </span>
                    )}
                </div>
                <Select
                    value={subcategoryId ? String(subcategoryId) : "none"}
                    onValueChange={onSubcategoryChange}
                    disabled={activeSubcategories.length === 0}
                >
                    <SelectTrigger className="h-11 bg-surface border-line hover:border-line-strong focus:border-ring text-ink disabled:opacity-50">
                        <SelectValue placeholder="Select Subcategory">
                            <div className="flex items-center gap-2 min-w-0 flex-1 text-left">
                                <CornerDownRight className="w-3.5 h-3.5 text-subtle shrink-0" />
                                <span className="text-sm truncate text-ink">
                                    {selectedSubcategory
                                        ? selectedSubcategory.name
                                        : activeSubcategories.length === 0
                                            ? "No subcategories available"
                                            : "None (Direct in Primary Category)"}
                                </span>
                            </div>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-line text-ink shadow-2xl min-w-[270px]">
                        <SelectGroup>
                            <SelectLabel>SUBCATEGORY CLASSIFICATION</SelectLabel>
                            <SelectItem
                                value="none"
                                className="py-2.5 px-3 cursor-pointer focus:bg-surface-2 text-subtle italic"
                            >
                                None (Direct in Primary Category)
                            </SelectItem>
                            {activeSubcategories.map((sub) => (
                                <SelectItem
                                    key={sub.id}
                                    value={String(sub.id)}
                                    className="py-2.5 px-3 cursor-pointer focus:bg-primary-soft focus:text-ink data-[highlighted]:bg-primary-soft"
                                >
                                    <div className="flex items-center gap-2.5 pr-4">
                                        <CornerDownRight className="w-3.5 h-3.5 text-primary-ink shrink-0" />
                                        <span className="text-sm font-medium text-ink">
                                            {sub.name}
                                        </span>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <label className="text-xs text-ink-2">
                    Tags (Comma-separated)
                </label>
                <Input
                    placeholder="Motion, Spatial, UI/UX, Engineering"
                    value={tags}
                    onChange={(e) => onTagsChange(e.target.value)}
                    className="bg-surface border-line focus:border-ring text-sm"
                />
                {tagPills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {tagPills.map((tag, idx) => (
                            <Badge
                                key={idx}
                                className="bg-surface-2 border border-line text-ink-2 text-2xs px-2 py-0.5 h-5"
                            >
                                #{tag}
                            </Badge>
                        ))}
                    </div>
                )}
                {errors.tags && (
                    <p className="text-danger text-xs">{errors.tags}</p>
                )}
            </div>
        </div>
    );
}
