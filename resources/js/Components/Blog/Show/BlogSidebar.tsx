import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { SocialIcon } from '@/Components/Landing/SocialIcon';
import { ServiceCardSlider } from './ServiceCardSlider';
import { ServiceSlide, SocialLinkItem, TocItem } from './types';

interface BlogSidebarProps {
    tocItems: TocItem[];
    serviceSlides: ServiceSlide[];
    socials: SocialLinkItem[];
}

export function BlogSidebar({ tocItems, serviceSlides, socials }: BlogSidebarProps) {
    const { data, setData, post, processing, errors, reset } = useForm({ email: '' });
    const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

    const handleNewsletterSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        post('/newsletter', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset('email');
                setNewsletterSubscribed(true);
            },
        });
    };

    const handleTocClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        const target = document.getElementById(id);
        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Widget 1: Table of Content */}
            <div className="rounded-2xl bg-surface border border-ink/10 p-6 shadow-sm">
                <h3 className="text-sm font-display font-bold text-ink pb-3 mb-2 border-b border-ink/10">
                    Table of Content
                </h3>
                <nav aria-label="Table of contents">
                    {tocItems.map((item) => (
                        <a
                            key={item.id}
                            href={`#${item.id}`}
                            onClick={(event) => handleTocClick(event, item.id)}
                            className={`block border-b border-ink/10 py-2.5 last:border-b-0 text-xs sm:text-sm text-ink-2 hover:text-primary-ink transition-colors ${
                                item.level >= 3 ? 'pl-3 text-muted' : ''
                            }`}
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>
            </div>

            {/* Widget 2: Service Card Slider */}
            <ServiceCardSlider slides={serviceSlides} />

            {/* Widget 3: Connect & Follow + Newsletter */}
            <div className="rounded-2xl bg-surface border border-ink/10 p-6 shadow-sm space-y-6">
                <div className="space-y-4">
                    <div className="bg-ink text-white text-center py-2.5 px-4 rounded-lg text-2xs font-bold uppercase tracking-[0.2em]">
                        Connect &amp; Follow
                    </div>

                    <ul className="flex items-center justify-center flex-wrap gap-2.5">
                        {socials.map((social) => (
                            <li key={social.name}>
                                <a
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    title={social.name}
                                    className="w-9 h-9 rounded-full border border-ink/10 bg-page text-ink hover:bg-primary hover:text-primary-foreground hover:border-primary flex items-center justify-center transition-colors"
                                >
                                    <SocialIcon name={social.name} size={15} />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="border-t border-ink/10 pt-6 text-center space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-ink">
                        Newsletter
                    </h4>
                    <p className="text-xs text-muted leading-relaxed">
                        Enter your email address below to subscribe to our newsletter
                    </p>

                    {newsletterSubscribed ? (
                        <p
                            role="status"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-xs font-semibold text-white w-full"
                        >
                            <Check className="w-4 h-4 text-primary" />
                            <span>You are subscribed!</span>
                        </p>
                    ) : (
                        <form onSubmit={handleNewsletterSubmit} className="space-y-2.5">
                            <label htmlFor="blog-sidebar-newsletter" className="sr-only">
                                Email address
                            </label>
                            <input
                                id="blog-sidebar-newsletter"
                                type="email"
                                required
                                value={data.email}
                                onChange={(event) => setData('email', event.target.value)}
                                placeholder="Your email address"
                                autoComplete="email"
                                className="w-full rounded-lg border border-ink/15 bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                            {errors.email && (
                                <p className="text-xs text-danger text-left">{errors.email}</p>
                            )}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs uppercase tracking-[0.18em] py-3 transition-colors cursor-pointer disabled:opacity-60"
                            >
                                {processing ? 'Subscribing...' : 'Subscribe'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </aside>
    );
}
