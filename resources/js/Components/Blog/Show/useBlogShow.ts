import { useEffect, useMemo, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Blog } from '@/types/models';
import { DEFAULT_SOCIALS, FALLBACK_SERVICES, FALLBACK_SERVICE_IMAGES } from './constants';
import { extractTableOfContents } from './markdownUtils';
import { ServiceSlide, SocialLinkItem } from './types';

export function useBlogShow(blog: Blog, relatedCount: number) {
    const { settings, capabilities_nav = [] } = usePage<PageProps>().props;
    const [readingProgress, setReadingProgress] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (totalHeight > 0) {
                const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
                setReadingProgress(progress);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const formattedPublishDate = useMemo(() => {
        if (!blog.published_at) {
            return 'Editorial Dispatch';
        }
        return new Date(blog.published_at).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    }, [blog.published_at]);

    const tocItems = useMemo(() => {
        const parsed = extractTableOfContents(blog.body);
        if (parsed.length > 0) {
            return parsed;
        }
        return [
            { id: 'article-content', label: 'Article Overview', level: 2 },
            { id: 'author-bio', label: 'About the Author', level: 2 },
            ...(relatedCount > 0 ? [{ id: 'related-posts', label: 'Related Posts', level: 2 }] : []),
        ];
    }, [blog.body, relatedCount]);

    const serviceSlides: ServiceSlide[] = useMemo(() => {
        if (!capabilities_nav || capabilities_nav.length === 0) {
            return FALLBACK_SERVICES;
        }

        return capabilities_nav.map((cap, idx) => ({
            id: cap.id,
            tag: cap.tag || 'Service',
            title: cap.title,
            subtitle: cap.subtitle,
            href: cap.path || `/capabilities/${cap.slug}`,
            image: cap.image || FALLBACK_SERVICE_IMAGES[idx % FALLBACK_SERVICE_IMAGES.length],
        }));
    }, [capabilities_nav]);

    const socials: SocialLinkItem[] = useMemo(() => {
        const configured = Object.entries(settings?.socials ?? {})
            .filter(([, url]) => Boolean(url))
            .map(([name, url]) => ({
                name: name.charAt(0).toUpperCase() + name.slice(1),
                url: url as string,
            }));

        return configured.length > 0 ? configured : DEFAULT_SOCIALS;
    }, [settings?.socials]);

    const articleJsonLd = useMemo(
        () => ({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: blog.meta_title || blog.title,
            description: blog.meta_description || blog.excerpt,
            image: blog.og_image || blog.cover_image,
            keywords: blog.meta_keywords || (Array.isArray(blog.tags) ? blog.tags.join(', ') : ''),
            author: {
                '@type': 'Person',
                name: blog.author?.name || 'CE Production',
            },
            publisher: {
                '@type': 'Organization',
                name: 'CuttingEdger',
                logo: {
                    '@type': 'ImageObject',
                    url: 'https://cuttingedger.com/images/ce/ce_logo_word.png',
                },
            },
            datePublished: blog.published_at,
            mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': blog.canonical_url || `https://cuttingedger.com/blog/${blog.slug}`,
            },
        }),
        [blog],
    );

    return {
        readingProgress,
        formattedPublishDate,
        tocItems,
        serviceSlides,
        socials,
        articleJsonLd,
    };
}
