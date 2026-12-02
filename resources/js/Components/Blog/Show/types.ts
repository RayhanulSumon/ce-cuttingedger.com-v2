import { Blog } from '@/types/models';

export type AdjacentBlog = Pick<Blog, 'id' | 'title' | 'slug' | 'cover_image' | 'published_at'>;

export interface BlogShowProps {
    blog: Blog;
    relatedBlogs: Blog[];
    previousBlog?: AdjacentBlog | null;
    nextBlog?: AdjacentBlog | null;
}

export interface TocItem {
    id: string;
    label: string;
    level: number;
}

export interface ServiceSlide {
    id: string | number;
    tag: string;
    title: string;
    subtitle: string;
    href: string;
    image: string;
}

export interface SocialLinkItem {
    name: string;
    url: string;
}
