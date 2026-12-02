import React from 'react';
import { Link } from '@inertiajs/react';
import { Blog } from '@/types/models';

interface RelatedPostsSectionProps {
    relatedBlogs: Blog[];
}

export function RelatedPostsSection({ relatedBlogs }: RelatedPostsSectionProps) {
    if (relatedBlogs.length === 0) {
        return null;
    }

    return (
        <section id="related-posts" className="bg-page py-14 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-ink tracking-tight mb-7">
                    Related Posts:
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
                    {relatedBlogs.slice(0, 3).map((related) => (
                        <Link
                            key={related.id || related.slug}
                            href={`/blog/${related.slug}`}
                            prefetch
                            className="group block space-y-3.5"
                        >
                            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-surface border border-ink/10 shadow-sm">
                                <img
                                    src={related.cover_image}
                                    alt={related.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                                />
                            </div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-ink group-hover:text-primary-ink transition-colors leading-snug line-clamp-2">
                                {related.title}
                            </h3>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
