import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Clock, Lock, Mail, MapPin, Phone, Users, Video } from 'lucide-react';
import { PageProps } from '@/types';

interface ContactOverviewProps {
    settings?: PageProps['settings'];
}

export function ContactOverview({ settings }: ContactOverviewProps) {
    const contactEmail = settings?.contact_email || 'info@cuttingedger.com';
    const contactPhones =
        settings?.contact_phones && settings.contact_phones.length > 0
            ? settings.contact_phones
            : [{ label: 'Studio', number: settings?.contact_phone || '+1 (409) 995-2565' }];
    const contactAddress = settings?.office_address || 'Artisan Center, Panthapath, Dhaka 1215';

    return (
        <div className="contents lg:block lg:col-span-5 lg:space-y-4.5">
            <div className="order-1 space-y-2">
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-primary-ink">
                    Contact Studio
                </p>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-[34px] lg:leading-[1.15] [text-wrap:balance]">
                    Let’s talk about your{' '}
                    <span className="text-primary-ink">next project.</span>
                </h1>
                <p className="max-w-md text-xs sm:text-sm leading-relaxed text-muted">
                    Share your goals or catalog requirements, and one of our project managers will respond within 24 hours.
                </p>
            </div>

            {/* Contact Details & Direct Channels - placed below the form on mobile */}
            <div className="order-3 space-y-4 lg:space-y-4.5">
                {/* Live Dual-Shift Studio Status */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface border border-ink/10 shadow-xs">
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-ink">
                                Dual-Shift Studio Active
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-success-soft text-success">
                                Online Now
                            </span>
                        </div>
                        <p className="text-[11px] text-muted truncate mt-0.5">
                            24/7 Dual-Shift Queue · Avg Quote Response: &lt; 15 mins
                        </p>
                    </div>
                </div>

                {/* Unified Direct Contact Card */}
                <div className="divide-y divide-ink/8 overflow-hidden rounded-2xl border border-ink/10 bg-surface shadow-xs">
                    {/* Direct Email Row */}
                    <div className="flex items-start gap-2.5 px-4 py-2.5 sm:px-4.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-ink">
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-medium text-subtle">Email</p>
                            <a
                                href={`mailto:${contactEmail}`}
                                className="block truncate text-xs sm:text-sm font-semibold text-ink transition-colors hover:text-primary-ink"
                            >
                                {contactEmail}
                            </a>
                        </div>
                    </div>

                    {/* Phone Row(s) */}
                    <div className="flex items-start gap-2.5 px-4 py-2.5 sm:px-4.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-ink-2">
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-[10px] font-medium text-subtle">Phone</p>
                            <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                                {contactPhones.map((item, idx) => (
                                    <a
                                        key={`${item.number}-${idx}`}
                                        href={`tel:${item.number.replace(/[^+\d]/g, '')}`}
                                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-ink transition-colors hover:text-primary-ink"
                                    >
                                        {contactPhones.length > 1 && item.label && (
                                            <span className="text-[11px] font-medium text-subtle">
                                                {item.label}:
                                            </span>
                                        )}
                                        <span>{item.number}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Studio Address Row */}
                    <div className="flex items-start gap-2.5 px-4 py-2.5 sm:px-4.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-ink-2">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-medium text-subtle">Studio</p>
                            <p className="text-xs sm:text-sm font-medium leading-snug text-ink">
                                {contactAddress}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quiet Trust Strip */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-2xs font-medium text-subtle">
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-primary-ink" aria-hidden="true" />
                        24h SLA Response
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3 w-3 text-primary-ink" aria-hidden="true" />
                        Mutual NDA Protected
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3 w-3 text-primary-ink" aria-hidden="true" />
                        Studio Team
                    </span>
                </div>

                {/* Demo Walkthrough Alternative Card */}
                <div className="rounded-2xl border border-dashed border-ink/15 bg-surface-2/60 p-3 sm:p-3.5 space-y-1 text-xs">
                    <p className="font-bold text-ink text-2xs sm:text-xs">Prefer a live video walkthrough?</p>
                    <div className="flex items-center justify-between gap-3 text-2xs">
                        <Link
                            href="/book-a-demo"
                            className="inline-flex items-center gap-1 font-semibold text-primary-ink hover:underline"
                        >
                            Book a 30-Min Demo <ArrowRight className="h-3 w-3" />
                        </Link>
                        <span className="text-subtle inline-flex items-center gap-1">
                            <Video size={11} className="text-primary-ink" />
                            Google Meet
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
