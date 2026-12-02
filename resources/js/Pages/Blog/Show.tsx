import React from 'react';
import { SeoHead } from '@/Components/Common/SeoHead';
import { AdjacentPostsNav } from '@/Components/Blog/Show/AdjacentPostsNav';
import { ArticleContent } from '@/Components/Blog/Show/ArticleContent';
import { AuthorBioCard } from '@/Components/Blog/Show/AuthorBioCard';
import { BlogShowHero } from '@/Components/Blog/Show/BlogShowHero';
import { BlogSidebar } from '@/Components/Blog/Show/BlogSidebar';
import { RelatedPostsSection } from '@/Components/Blog/Show/RelatedPostsSection';
import { ShareBar } from '@/Components/Blog/Show/ShareBar';
import { BlogShowProps } from '@/Components/Blog/Show/types';
import { useBlogShow } from '@/Components/Blog/Show/useBlogShow';

export default function Show({
    blog,
    relatedBlogs = [],
    previousBlog = null,
    nextBlog = null,
}: BlogShowProps) {
    const {
        readingProgress,
        formattedPublishDate,
        tocItems,
        serviceSlides,
        socials,
        articleJsonLd,
    } = useBlogShow(blog, relatedBlogs.length);

    return (
        <>
            <SeoHead
                title={blog.meta_title || blog.title}
                description={blog.meta_description || blog.excerpt}
                keywords={blog.meta_keywords}
                robots={blog.robots || 'index, follow'}
                canonicalUrl={blog.canonical_url || `https://cuttingedger.com/blog/${blog.slug}`}
                image={blog.og_image || blog.cover_image}
                type="article"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Blog', url: '/blog' },
                    { name: blog.title, url: `/blog/${blog.slug}` },
                ]}
                jsonLd={articleJsonLd}
            />

            <BlogShowHero
                blog={blog}
                formattedPublishDate={formattedPublishDate}
                readingProgress={readingProgress}
            />

            <main className="py-12 sm:py-16 bg-page">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                        <div className="lg:col-span-8 space-y-6 min-w-0">
                            <ArticleContent blog={blog} />
                            <AuthorBioCard author={blog.author} />
                            <ShareBar blog={blog} />
                        </div>

                        <BlogSidebar
                            tocItems={tocItems}
                            serviceSlides={serviceSlides}
                            socials={socials}
                        />
                    </div>
                </div>
            </main>

            <AdjacentPostsNav previousBlog={previousBlog} nextBlog={nextBlog} />
            <RelatedPostsSection relatedBlogs={relatedBlogs} />
        </>
    );
}
