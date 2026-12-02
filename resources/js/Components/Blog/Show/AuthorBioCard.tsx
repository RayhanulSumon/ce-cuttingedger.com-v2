import React from 'react';
import { Link } from '@inertiajs/react';
import { Blog } from '@/types/models';

interface AuthorBioCardProps {
    author?: Blog['author'];
}

export function AuthorBioCard({ author }: AuthorBioCardProps) {
    return (
        <section
            id="author-bio"
            className="rounded-2xl bg-surface border border-ink/10 p-6 sm:p-7 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-5"
        >
            {author?.avatar ? (
                <img
                    src={author.avatar}
                    alt={author.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-ink/15 shrink-0"
                />
            ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary-ink font-display font-bold text-xl shrink-0">
                    {(author?.name || 'C').charAt(0)}
                </div>
            )}

            <div className="text-center sm:text-left space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
                    {author?.slug ? (
                        <Link
                            href={`/team/${author.slug}`}
                            prefetch
                            className="text-base sm:text-lg font-display font-bold text-ink hover:text-primary-ink transition-colors"
                        >
                            {author.name}
                        </Link>
                    ) : (
                        <h3 className="text-base sm:text-lg font-display font-bold text-ink">
                            {author?.name || 'CE Production'}
                        </h3>
                    )}
                    {author?.role && (
                        <span className="text-xs font-medium text-primary-ink">
                            {author.role}
                        </span>
                    )}
                </div>

                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    {author?.bio ||
                        'Visual production specialists and creative engineers at CuttingEdger sharing insights on 2D retouching, 3D CGI, and high-volume e-commerce workflows.'}
                </p>
            </div>
        </section>
    );
}
