import { Blog, BlogCategory, TeamMember } from "@/types/models";
import { SeoFieldsData } from "@/Components/Admin/UI/SeoManager";

export type BlogStatus = "draft" | "published" | "archived";

export type BlogFormMode = "create" | "edit";

export interface BlogFormProps {
    mode: BlogFormMode;
    blog?: Blog;
    categories: BlogCategory[];
    authors: TeamMember[];
}

export interface BlogFormData extends SeoFieldsData {
    title: string;
    slug: string;
    blog_category_id: string | number;
    author_id: string | number;
    excerpt: string;
    body: string;
    cover_image: string;
    is_featured: boolean;
    status: BlogStatus;
    tags: string;
}

export type BlogFormErrors = Partial<Record<keyof BlogFormData, string>>;

export type BlogFormSetData = <K extends keyof BlogFormData>(
    key: K,
    value: BlogFormData[K]
) => void;
