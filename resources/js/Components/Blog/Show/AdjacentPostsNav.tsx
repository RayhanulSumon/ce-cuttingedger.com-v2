import React from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AdjacentBlog } from './types';

interface AdjacentPostsNavProps {
    previousBlog: AdjacentBlog | null;
    nextBlog: AdjacentBlog | null;
}

export function AdjacentPostsNav({ previousBlog, nextBlog }: AdjacentPostsNavProps) {
    if (!previousBlog && !nextBlog) {
        return null;
    }

    return (
        <section className="bg-surface border-y border-ink/10 py-7 sm:py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {previousBlog ? (
                        <Link
                            href={`/blog/${previousBlog.slug}`}
                            prefetch
                            className="group flex items-center gap-4 text-left"
                        >
                            <ChevronLeft className="w-5 h-5 text-subtle group-hover:text-primary-ink group-hover:-translate-x-0.5 transition-all shrink-0" />
                            {previousBlog.cover_image ? (
                                <img
                                    src={previousBlog.cover_image}
                                    alt={previousBlog.title}
                                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-ink/15 shrink-0"
                                />
                            ) : (
                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-page border border-ink/15 shrink-0" />
                            )}
                            <div className="min-w-0">
                                <span className="block text-xs font-medium text-subtle">
                                    Previous Post:
                                </span>
                                <span className="mt-0.5 block text-sm sm:text-base font-display font-bold text-ink group-hover:text-primary-ink transition-colors line-clamp-2">
                                    {previousBlog.title}
                                </span>
                            </div>
                        </Link>
                    ) : (
                        <div className="hidden md:block" />
                    )}

                    {nextBlog && (
                        <Link
                            href={`/blog/${nextBlog.slug}`}
                            prefetch
                            className="group flex items-center justify-end gap-4 text-right md:col-start-2"
                        >
                            <div className="min-w-0">
                                <span className="block text-xs font-medium text-subtle">
                                    Next Post:
                                </span>
                                <span className="mt-0.5 block text-sm sm:text-base font-display font-bold text-ink group-hover:text-primary-ink transition-colors line-clamp-2">
                                    {nextBlog.title}
                                </span>
                            </div>
                            {nextBlog.cover_image ? (
                                <img
                                    src={nextBlog.cover_image}
                                    alt={nextBlog.title}
                                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-ink/15 shrink-0"
                                />
                            ) : (
                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-page border border-ink/15 shrink-0" />
                            )}
                            <ChevronRight className="w-5 h-5 text-subtle group-hover:text-primary-ink group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}
