import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Heart, Mail, Share2 } from 'lucide-react';
import { SocialIcon } from '@/Components/Landing/SocialIcon';
import { Blog } from '@/types/models';

interface ShareBarProps {
    blog: Blog;
}

export function ShareBar({ blog }: ShareBarProps) {
    const [copiedLink, setCopiedLink] = useState(false);
    const likeStorageKey = `ce_blog_like_${blog.slug}`;
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(() => 18 + ((blog.id || 1) % 15));

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        const storedLiked = window.localStorage.getItem(likeStorageKey) === '1';
        setLiked(storedLiked);
        const baseCount = 18 + ((blog.id || 1) % 15);
        setLikesCount(storedLiked ? baseCount + 1 : baseCount);
    }, [blog.id, likeStorageKey]);

    const handleToggleLike = () => {
        const nextLiked = !liked;
        setLiked(nextLiked);
        setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(likeStorageKey, nextLiked ? '1' : '0');
        }
    };

    const handleCopyUrl = useCallback(() => {
        if (typeof window !== 'undefined') {
            navigator.clipboard.writeText(window.location.href);
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2200);
        }
    }, []);

    const shareUrl =
        typeof window !== 'undefined'
            ? window.location.href
            : `https://cuttingedger.com/blog/${blog.slug}`;

    const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.title)}&url=${encodeURIComponent(shareUrl)}`;
    const linkedinShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    const pinterestShareUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(blog.cover_image || '')}&description=${encodeURIComponent(blog.title)}`;
    const emailShareUrl = `mailto:?subject=${encodeURIComponent(blog.title)}&body=${encodeURIComponent(shareUrl)}`;

    return (
        <div className="rounded-2xl bg-surface border border-ink/10 px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink">
                <Share2 className="w-4 h-4 text-ink" />
                <span>Share</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={handleToggleLike}
                    aria-pressed={liked}
                    className={`h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        liked
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-ink text-surface hover:bg-primary hover:text-primary-foreground'
                    }`}
                    title="Like this article"
                >
                    <span>{likesCount}</span>
                    <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                </button>

                <a
                    href={facebookShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on Facebook"
                    title="Share on Facebook"
                    className="w-9 h-9 rounded-lg bg-ink text-surface hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
                >
                    <SocialIcon name="facebook" size={14} />
                </a>

                <a
                    href={twitterShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on X"
                    title="Share on X"
                    className="w-9 h-9 rounded-lg bg-ink text-surface hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
                >
                    <SocialIcon name="twitter" size={14} />
                </a>

                <a
                    href={linkedinShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on LinkedIn"
                    title="Share on LinkedIn"
                    className="w-9 h-9 rounded-lg bg-ink text-surface hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
                >
                    <SocialIcon name="linkedin" size={14} />
                </a>

                <a
                    href={pinterestShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on Pinterest"
                    title="Share on Pinterest"
                    className="w-9 h-9 rounded-lg bg-ink text-surface hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
                >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                        <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.18-5.01 1.18-5.01s-.3-.6-.3-1.49c0-1.4.81-2.44 1.82-2.44.86 0 1.27.64 1.27 1.42 0 .86-.55 2.15-.84 3.35-.24 1 .5 1.82 1.49 1.82 1.79 0 3.17-1.89 3.17-4.61 0-2.41-1.73-4.1-4.21-4.1-2.87 0-4.55 2.15-4.55 4.37 0 .86.33 1.79.75 2.3.08.1.09.19.07.29-.08.31-.25 1-.28 1.14-.04.18-.14.22-.33.13-1.24-.58-2.01-2.39-2.01-3.85 0-3.13 2.28-6.01 6.57-6.01 3.45 0 6.13 2.46 6.13 5.75 0 3.43-2.16 6.19-5.16 6.19-1.01 0-1.96-.52-2.28-1.14l-.62 2.37c-.22.86-.83 1.94-1.24 2.6.93.29 1.92.44 2.95.44 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                    </svg>
                </a>

                <a
                    href={emailShareUrl}
                    aria-label="Share via Email"
                    title="Share via Email"
                    className="w-9 h-9 rounded-lg bg-ink text-surface hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
                >
                    <Mail className="w-3.5 h-3.5" />
                </a>

                <button
                    type="button"
                    onClick={handleCopyUrl}
                    aria-label="Copy article link"
                    title="Copy article link"
                    className="w-9 h-9 rounded-lg bg-ink text-surface hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors cursor-pointer"
                >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
            </div>
        </div>
    );
}
