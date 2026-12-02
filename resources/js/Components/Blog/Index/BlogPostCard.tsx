import React from 'react';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Blog } from '@/types/models';
import { blogCardVariants, blogImageVariants, blogTextVariants } from './constants';

interface BlogPostCardProps {
    blog: Blog;
    index: number;
}

export function BlogPostCard({ blog, index }: BlogPostCardProps) {
    const isEven = index % 2 === 0;

    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{
                once: true,
                amount: 0.18,
                margin: '0px 0px -40px 0px',
            }}
        >
            <motion.article
                custom={isEven}
                variants={blogCardVariants}
                className="group rounded-[28px] bg-surface border border-ink/10 p-5 sm:p-7 lg:p-8 shadow-[0_20px_48px_-20px_rgba(15,23,42,0.08)] hover:border-primary/40 transition-colors duration-300"
            >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
                    {/* Cover Image */}
                    <motion.div
                        custom={isEven}
                        variants={blogImageVariants}
                        className={`lg:col-span-6 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}
                    >
                        <Link
                            href={`/blog/${blog.slug}`}
                            prefetch
                            className="block relative aspect-[16/10] rounded-2xl overflow-hidden bg-page border border-ink/10"
                        >
                            <img
                                src={blog.cover_image}
                                alt={blog.title}
                                loading={index < 2 ? 'eager' : 'lazy'}
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                            />
                        </Link>
                    </motion.div>

                    {/* Content Block */}
                    <motion.div
                        custom={isEven}
                        variants={blogTextVariants}
                        className={`lg:col-span-6 ${
                            isEven ? 'lg:order-2' : 'lg:order-1'
                        } space-y-4 sm:space-y-5 lg:px-3`}
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm sm:text-base font-semibold text-primary-ink">
                                {blog.category?.parent?.name || blog.category?.name || 'Editorial'}
                            </span>
                            {blog.category?.parent && (
                                <span className="text-xs font-medium text-subtle">
                                    · {blog.category.name}
                                </span>
                            )}
                        </div>

                        <h3 className="text-2xl sm:text-3xl lg:text-[36px] font-display font-extrabold text-ink leading-[1.16] tracking-tight group-hover:text-primary-ink transition-colors">
                            <Link href={`/blog/${blog.slug}`} prefetch>
                                {blog.title}
                            </Link>
                        </h3>

                        <p className="text-sm sm:text-base text-muted leading-relaxed line-clamp-3">
                            {blog.excerpt}
                        </p>

                        <div className="pt-1">
                            <Link
                                href={`/blog/${blog.slug}`}
                                prefetch
                                className="inline-flex items-center gap-2 rounded-full border border-primary/50 bg-primary/[0.06] hover:bg-primary text-primary-ink hover:text-primary-foreground px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-all duration-300"
                            >
                                <span>Read Blog</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </motion.article>
        </motion.div>
    );
}
