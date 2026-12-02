import { Blog, BlogCategory } from '@/types/models';

export interface BlogIndexProps {
    blogs: Blog[];
    featuredBlog?: Blog | null;
    featuredBlogs?: Blog[];
    categories: BlogCategory[];
    activeCategory: string;
    activeSubcategory: string;
}
