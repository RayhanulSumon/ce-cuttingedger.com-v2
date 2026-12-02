import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { EASE_OUT_EXPO } from '@/Components/Landing/shared';
import { Blog } from '@/types/models';
import { formatPublishDate, heroContentVariants, heroImageVariants } from './constants';

interface FeaturedBlogHeroProps {
    featuredList: Blog[];
}

export function FeaturedBlogHero({ featuredList }: FeaturedBlogHeroProps) {
    const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);
    const [slideDirection, setSlideDirection] = useState(1);
    const [heroPaused, setHeroPaused] = useState(false);

    useEffect(() => {
        setActiveFeaturedIndex(0);
    }, [featuredList.length]);

    useEffect(() => {
        if (featuredList.length <= 1 || heroPaused) {
            return;
        }
        const timer = window.setInterval(() => {
            setSlideDirection(1);
            setActiveFeaturedIndex((prev) => (prev + 1) % featuredList.length);
        }, 6000);
        return () => window.clearInterval(timer);
    }, [featuredList.length, heroPaused]);

    const safeFeaturedIndex =
        featuredList.length > 0 ? activeFeaturedIndex % featuredList.length : 0;
    const heroBlog = featuredList[safeFeaturedIndex] || null;

    const prevFeatured = () => {
        if (featuredList.length <= 1) {
            return;
        }
        setSlideDirection(-1);
        setActiveFeaturedIndex(
            (prev) => (prev - 1 + featuredList.length) % featuredList.length,
        );
    };

    const nextFeatured = () => {
        if (featuredList.length <= 1) {
            return;
        }
        setSlideDirection(1);
        setActiveFeaturedIndex((prev) => (prev + 1) % featuredList.length);
    };

    return (
        <section
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            className="relative min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex items-end overflow-hidden bg-secondary pt-28 pb-10 sm:pb-14"
        >
            <AnimatePresence initial={false} custom={slideDirection}>
                {heroBlog?.cover_image ? (
                    <motion.img
                        key={`hero-img-${heroBlog.id || heroBlog.slug}`}
                        src={heroBlog.cover_image}
                        alt={heroBlog.title}
                        custom={slideDirection}
                        variants={heroImageVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                ) : (
                    <motion.div
                        key="hero-fallback-bg"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-primary/30"
                    />
                )}
            </AnimatePresence>

            {/* Dark readability overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent pointer-events-none" />

            {featuredList.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={prevFeatured}
                        aria-label="Previous featured post"
                        className="hidden sm:flex absolute left-6 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-white/25 bg-black/40 hover:bg-primary hover:border-primary text-primary-foreground items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={nextFeatured}
                        aria-label="Next featured post"
                        className="hidden sm:flex absolute right-6 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-white/25 bg-black/40 hover:bg-primary hover:border-primary text-primary-foreground items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </>
            )}

            <div className="max-w-7xl mx-auto w-full px-5 sm:px-16 lg:px-20 2xl:px-8 relative z-10">
                {heroBlog ? (
                    <AnimatePresence initial={false} custom={slideDirection} mode="wait">
                        <motion.div
                            key={`hero-content-${heroBlog.id || heroBlog.slug}`}
                            custom={slideDirection}
                            variants={heroContentVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                            className="max-w-3xl"
                        >
                            <div className="mb-4 flex flex-wrap items-center gap-2.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-2xs font-bold uppercase tracking-[0.2em] text-primary-foreground shadow-[0_8px_24px_color-mix(in_srgb,var(--color-primary)_40%,transparent)]">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Featured Post</span>
                                </span>
                            </div>

                            <h1 className="max-w-2xl text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white leading-[1.12] tracking-tight">
                                <Link
                                    href={`/blog/${heroBlog.slug}`}
                                    prefetch
                                    className="hover:text-primary transition-colors"
                                >
                                    {heroBlog.title}
                                </Link>
                            </h1>

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-y-4 sm:divide-x sm:divide-white/25 pt-6 text-white">
                                <div className="pr-4 sm:pr-6">
                                    <span className="block text-2xs font-medium text-white/65">
                                        Published On
                                    </span>
                                    <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-white">
                                        {formatPublishDate(heroBlog.published_at)}
                                    </span>
                                </div>

                                <div className="pr-4 sm:px-6">
                                    <span className="block text-2xs font-medium text-white/65">
                                        Category
                                    </span>
                                    <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-white">
                                        {heroBlog.category?.parent?.name || heroBlog.category?.name || 'Editorial'}
                                    </span>
                                </div>

                                <div className="pr-4 sm:px-6">
                                    <span className="block text-2xs font-medium text-white/65">
                                        Author
                                    </span>
                                    <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-white">
                                        {heroBlog.author?.name || 'CE Production'}
                                    </span>
                                </div>

                                <div className="sm:pl-6">
                                    <span className="block text-2xs font-medium text-white/65">
                                        {heroBlog.reading_time || 5} Min Read
                                    </span>
                                    <Link
                                        href={`/blog/${heroBlog.slug}`}
                                        prefetch
                                        className="mt-0.5 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-white hover:text-primary transition-colors"
                                    >
                                        <span>Read Full Article</span>
                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>

                            {featuredList.length > 1 && (
                                <div className="mt-6 flex items-center gap-2 sm:hidden">
                                    <button
                                        type="button"
                                        onClick={prevFeatured}
                                        aria-label="Previous featured post"
                                        className="w-10 h-10 rounded-full border border-white/25 bg-black/40 hover:bg-primary hover:border-primary text-primary-foreground flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextFeatured}
                                        aria-label="Next featured post"
                                        className="w-10 h-10 rounded-full border border-white/25 bg-black/40 hover:bg-primary hover:border-primary text-primary-foreground flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                ) : (
                    <div className="max-w-2xl">
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white leading-[1.12] tracking-tight">
                            CuttingEdger Journal &amp; Technical Insights
                        </h1>
                        <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
                            Essays, visual production workflows, and engineering insights from
                            our studio team.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
