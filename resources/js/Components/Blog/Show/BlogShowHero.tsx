import React from 'react';
import { Calendar, User } from 'lucide-react';
import { Blog } from '@/types/models';

interface BlogShowHeroProps {
    blog: Blog;
    formattedPublishDate: string;
    readingProgress: number;
}

export function BlogShowHero({ blog, formattedPublishDate, readingProgress }: BlogShowHeroProps) {
    return (
        <>
            {/* Scroll Reading Progress Bar */}
            <div className="fixed top-0 left-0 right-0 h-[3px] bg-transparent z-[60] pointer-events-none">
                <div
                    className="h-full bg-primary shadow-[0_0_12px_rgba(245,118,26,0.75)] transition-all duration-100 ease-out"
                    style={{ width: `${readingProgress}%` }}
                />
            </div>

            {/* TOP FULL-WIDTH HERO BANNER */}
            <header className="relative min-h-[360px] sm:min-h-[440px] lg:min-h-[480px] flex items-center overflow-hidden bg-secondary pt-28 pb-12 sm:pb-16">
                {blog.cover_image ? (
                    <img
                        src={blog.cover_image}
                        alt={blog.title}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-primary/30" />
                )}

                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/40 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

                <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 relative z-10">
                    <h1 className="max-w-3xl text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white leading-[1.15] tracking-tight">
                        {blog.title}
                    </h1>

                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-medium text-white/90">
                        <span className="inline-flex items-center gap-1.5">
                            <User className="w-4 h-4 text-primary" />
                            <span>by {blog.author?.name || 'CE Production'}</span>
                        </span>
                        <span className="text-white/40">|</span>
                        <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-primary" />
                            <span>{formattedPublishDate}</span>
                        </span>
                    </div>
                </div>
            </header>
        </>
    );
}
