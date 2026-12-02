import React from 'react';
import { Link } from '@inertiajs/react';
import { Quote } from 'lucide-react';
import { Blog } from '@/types/models';
import { CodeBlock } from './CodeBlock';
import { injectHtmlHeadingIds, renderInlineFormatting, slugify } from './markdownUtils';

interface ArticleContentProps {
    blog: Blog;
}

export function ArticleContent({ blog }: ArticleContentProps) {
    return (
        <article
            id="article-content"
            className="rounded-3xl bg-surface border border-ink/10 p-6 sm:p-10 lg:p-12 shadow-sm"
        >
            <div className="space-y-6 text-ink-2 font-sans text-base sm:text-lg leading-[1.85] font-normal">
                {blog.body.split('\n\n').map((block, idx) => {
                    const trimmed = block.trim();
                    if (!trimmed) {
                        return null;
                    }

                    // Raw HTML block support with injected anchor IDs on headings
                    if (trimmed.startsWith('<') && trimmed.endsWith('>')) {
                        const htmlWithIds = injectHtmlHeadingIds(trimmed);
                        return (
                            <div
                                key={idx}
                                dangerouslySetInnerHTML={{ __html: htmlWithIds }}
                                className="prose-html space-y-4 [&_h1]:scroll-mt-28 [&_h1]:text-2xl [&_h1]:sm:text-3xl [&_h1]:font-display [&_h1]:font-extrabold [&_h1]:text-ink [&_h1]:pt-4 [&_h2]:scroll-mt-28 [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-display [&_h2]:font-bold [&_h2]:text-ink [&_h2]:pt-4 [&_h3]:scroll-mt-28 [&_h3]:text-lg [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-ink [&_h3]:pt-2 [&_a]:text-primary-ink [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_img]:rounded-2xl"
                            />
                        );
                    }

                    // Heading 1
                    if (trimmed.startsWith('# ')) {
                        const headingText = trimmed.replace(/^#\s+/, '');
                        const headingId = slugify(headingText);
                        return (
                            <h2
                                key={idx}
                                id={headingId}
                                className="scroll-mt-28 text-2xl sm:text-3xl font-display font-extrabold text-ink pt-4 pb-2 border-b border-ink/10 group flex items-center justify-between"
                            >
                                <span>{headingText}</span>
                                <a
                                    href={`#${headingId}`}
                                    className="opacity-0 group-hover:opacity-100 text-primary-ink text-sm transition-opacity ml-2"
                                    title="Direct section link"
                                >
                                    #
                                </a>
                            </h2>
                        );
                    }

                    // Heading 2
                    if (trimmed.startsWith('## ')) {
                        const headingText = trimmed.replace(/^##\s+/, '');
                        const headingId = slugify(headingText);
                        return (
                            <h3
                                key={idx}
                                id={headingId}
                                className="scroll-mt-28 text-xl sm:text-2xl font-display font-bold text-ink pt-4 group flex items-center justify-between"
                            >
                                <span>{headingText}</span>
                                <a
                                    href={`#${headingId}`}
                                    className="opacity-0 group-hover:opacity-100 text-primary-ink text-xs transition-opacity ml-2"
                                    title="Direct section link"
                                >
                                    #
                                </a>
                            </h3>
                        );
                    }

                    // Heading 3
                    if (trimmed.startsWith('### ')) {
                        const headingText = trimmed.replace(/^###\s+/, '');
                        const headingId = slugify(headingText);
                        return (
                            <h4
                                key={idx}
                                id={headingId}
                                className="scroll-mt-28 text-lg sm:text-xl font-display font-semibold text-ink pt-3"
                            >
                                {headingText}
                            </h4>
                        );
                    }

                    // Blockquote
                    if (trimmed.startsWith('> ')) {
                        const quoteText = trimmed.replace(/^>\s+/, '');
                        return (
                            <blockquote
                                key={idx}
                                className="relative my-6 p-6 sm:p-7 rounded-2xl bg-page border-l-4 border-primary"
                            >
                                <Quote className="w-7 h-7 text-primary/30 absolute top-4 right-4 pointer-events-none" />
                                <p className="font-display italic text-lg sm:text-xl text-ink leading-relaxed">
                                    &ldquo;{quoteText}&rdquo;
                                </p>
                            </blockquote>
                        );
                    }

                    // Code Blocks
                    if (trimmed.startsWith('```')) {
                        const firstLineEnd = trimmed.indexOf('\n');
                        const lang = firstLineEnd !== -1 ? trimmed.slice(3, firstLineEnd).trim() : '';
                        const codeContent = trimmed
                            .replace(/^```[a-zA-Z0-9_-]*\n?/, '')
                            .replace(/\n?```$/, '');
                        return (
                            <CodeBlock
                                key={idx}
                                code={codeContent}
                                language={lang}
                            />
                        );
                    }

                    // Unordered List
                    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                        const items = trimmed
                            .split('\n')
                            .map((line) => line.replace(/^[-*]\s+/, '').trim())
                            .filter(Boolean);
                        return (
                            <ul key={idx} className="my-5 space-y-2.5 pl-1">
                                {items.map((item, itemIdx) => (
                                    <li
                                        key={itemIdx}
                                        className="flex items-start gap-3 text-ink-2"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2.5 shrink-0" />
                                        <span className="flex-1">
                                            {renderInlineFormatting(item)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        );
                    }

                    // Standard Paragraph
                    return (
                        <p key={idx} className="leading-relaxed">
                            {renderInlineFormatting(trimmed)}
                        </p>
                    );
                })}
            </div>

            {/* Optional Tags Row */}
            {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                <div className="mt-10 pt-6 border-t border-ink/10 flex flex-wrap items-center gap-2">
                    {blog.tags.map((tag, i) => (
                        <Link
                            key={i}
                            href="/blog"
                            prefetch
                            className="px-3 py-1 rounded-full bg-page hover:bg-primary/10 border border-ink/10 hover:border-primary/40 text-xs font-medium text-muted hover:text-primary-ink transition-colors"
                        >
                            #{tag}
                        </Link>
                    ))}
                </div>
            )}
        </article>
    );
}
