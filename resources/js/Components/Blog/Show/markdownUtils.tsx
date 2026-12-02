import React from 'react';
import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { TocItem } from './types';

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function stripHtmlTags(html: string): string {
    return html.replace(/<[^>]*>/g, '').trim();
}

export function extractTableOfContents(body: string): TocItem[] {
    if (!body) {
        return [];
    }

    const withoutCodeBlocks = body.replace(/```[\s\S]*?```/g, '');
    const items: TocItem[] = [];
    const seenIds = new Map<string, number>();

    const registerHeading = (rawTitle: string, level: number) => {
        const cleanTitle = stripHtmlTags(rawTitle).replace(/[*_`]/g, '').trim();
        if (!cleanTitle) {
            return;
        }
        const baseId = slugify(cleanTitle) || `section-${items.length + 1}`;
        const count = (seenIds.get(baseId) ?? 0) + 1;
        seenIds.set(baseId, count);
        const id = count > 1 ? `${baseId}-${count}` : baseId;
        items.push({ id, label: cleanTitle, level });
    };

    const lines = withoutCodeBlocks.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        const mdMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
        if (mdMatch) {
            registerHeading(mdMatch[2], mdMatch[1].length);
            continue;
        }

        const htmlRegex = /<h([1-3])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/gi;
        let htmlMatch: RegExpExecArray | null;
        while ((htmlMatch = htmlRegex.exec(trimmed)) !== null) {
            registerHeading(htmlMatch[2], Number(htmlMatch[1]));
        }
    }

    return items;
}

export function injectHtmlHeadingIds(html: string): string {
    return html.replace(/<h([1-3])([^>]*)>([\s\S]*?)<\/h\1>/gi, (fullMatch, level, attrs, inner) => {
        if (/\sid\s*=/.test(attrs)) {
            return fullMatch;
        }
        const id = slugify(stripHtmlTags(inner));
        if (!id) {
            return fullMatch;
        }
        return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
    });
}

export function renderInlineFormatting(text: string): React.ReactNode {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`|\[.*?\]\(.*?\))/g);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <strong key={index} className="text-ink font-semibold">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        if (part.startsWith('*') && part.endsWith('*')) {
            return (
                <em key={index} className="italic text-ink-2">
                    {part.slice(1, -1)}
                </em>
            );
        }
        if (part.startsWith('`') && part.endsWith('`')) {
            return (
                <code
                    key={index}
                    className="px-1.5 py-0.5 rounded bg-page text-primary-ink border border-ink/10 text-[0.875em]"
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
        if (linkMatch) {
            const [, linkText, linkUrl] = linkMatch;
            const isExternal = linkUrl.startsWith('http');
            if (!isExternal && linkUrl.startsWith('/')) {
                return (
                    <Link
                        key={index}
                        href={linkUrl}
                        prefetch
                        className="text-primary-ink underline decoration-primary/40 hover:decoration-primary underline-offset-4 transition-colors font-medium inline-flex items-center gap-0.5"
                    >
                        <span>{linkText}</span>
                    </Link>
                );
            }
            return (
                <a
                    key={index}
                    href={linkUrl}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="text-primary-ink underline decoration-primary/40 hover:decoration-primary underline-offset-4 transition-colors font-medium inline-flex items-center gap-0.5"
                >
                    <span>{linkText}</span>
                    {isExternal && <ExternalLink className="w-3 h-3 inline-block" />}
                </a>
            );
        }
        return part;
    });
}
