import React, { useEffect, useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import { Tag } from 'lucide-react';
import { SeoHead } from '@/Components/Common/SeoHead';
import { BlogPagination } from '@/Components/Blog/Index/BlogPagination';
import { BlogPostCard } from '@/Components/Blog/Index/BlogPostCard';
import { CategoryFilterBar } from '@/Components/Blog/Index/CategoryFilterBar';
import { PER_PAGE } from '@/Components/Blog/Index/constants';
import { FeaturedBlogHero } from '@/Components/Blog/Index/FeaturedBlogHero';
import { BlogIndexProps } from '@/Components/Blog/Index/types';

export default function Index({
    blogs = [],
    featuredBlog = null,
    featuredBlogs = [],
    categories = [],
    activeCategory = 'all',
    activeSubcategory = 'all',
}: BlogIndexProps) {
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeCategory, activeSubcategory, blogs.length]);

    const featuredList = useMemo(() => {
        if (featuredBlogs && featuredBlogs.length > 0) {
            return featuredBlogs;
        }
        const flagged = blogs.filter((b) => b.is_featured);
        if (flagged.length > 0) {
            return flagged;
        }
        if (featuredBlog) {
            return [featuredBlog];
        }
        return blogs.slice(0, 1);
    }, [featuredBlogs, featuredBlog, blogs]);

    const handleCategoryFilter = (catSlug: string, subSlug?: string) => {
        setCurrentPage(1);

        const params: Record<string, string> = {};
        if (catSlug !== 'all') {
            params.category = catSlug;
        }
        if (subSlug && subSlug !== 'all') {
            params.subcategory = subSlug;
        }

        router.get('/blog', params, { preserveState: true, preserveScroll: true });
    };

    const totalPages = Math.max(1, Math.ceil(blogs.length / PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedBlogs = useMemo(() => {
        const start = (safePage - 1) * PER_PAGE;
        return blogs.slice(start, start + PER_PAGE);
    }, [blogs, safePage]);

    const goToPage = (page: number) => {
        const clamped = Math.max(1, Math.min(totalPages, page));
        setCurrentPage(clamped);

        if (typeof document !== 'undefined') {
            document
                .getElementById('latest-blogs')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <>
            <SeoHead
                title="Latest Blogs & Technical Insights"
                description="Essays, engineering deep dives, visual production workflows, and creative technology insights from the team at CuttingEdger."
                keywords="retouching, 3d cgi, e-commerce visual production, AI fashion models, virtual try-on, software engineering"
                canonicalUrl="https://cuttingedger.com/blog"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Blog', url: '/blog' },
                ]}
            />

            <FeaturedBlogHero featuredList={featuredList} />

            <CategoryFilterBar
                categories={categories}
                activeCategory={activeCategory}
                activeSubcategory={activeSubcategory}
                onFilter={handleCategoryFilter}
            />

            <section className="py-12 sm:py-16 bg-page relative overflow-x-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,var(--color-ink)_1px,transparent_1px)] [background-size:180px_100%]"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-24 right-4 sm:right-1/4 w-72 h-72 sm:w-[480px] sm:h-[480px] max-w-full rounded-full bg-primary/[0.06] blur-[140px]"
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    {blogs.length === 0 ? (
                        <div className="text-center py-20 border border-dashed border-ink/15 rounded-[28px] p-8 bg-surface">
                            <Tag className="w-8 h-8 text-subtle mx-auto mb-3" />
                            <h3 className="text-lg font-display font-bold text-ink">No blogs found</h3>
                            <p className="text-muted text-sm mt-1">
                                No articles in this category yet. Check back soon or switch categories.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-8 sm:space-y-10">
                                {paginatedBlogs.map((blog, idx) => (
                                    <BlogPostCard
                                        key={blog.id || blog.slug}
                                        blog={blog}
                                        index={idx}
                                    />
                                ))}
                            </div>

                            <BlogPagination
                                currentPage={safePage}
                                totalPages={totalPages}
                                onPageChange={goToPage}
                            />
                        </>
                    )}
                </div>
            </section>
        </>
    );
}
