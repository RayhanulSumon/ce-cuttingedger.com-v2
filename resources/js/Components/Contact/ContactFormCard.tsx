import React from 'react';
import { ArrowRight, Building2, Loader2, Mail, Phone, UploadCloud, User } from 'lucide-react';
import { ContactFieldError, ContactSuccessBanner } from './ContactFormFeedback';
import { ContactFieldName, ContactFormData, FIELD_LABEL_CLASS, getInputClass } from './constants';

interface ContactFormCardProps {
    flashSuccess?: string | null;
    capabilityOptions: string[];
    data: ContactFormData;
    processing: boolean;
    serviceInterestError?: string;
    sampleCloudLink: string;
    onSampleCloudLinkChange: (value: string) => void;
    onServiceSelect: (service: string) => void;
    onHoneypotChange: (value: string) => void;
    getFieldError: (field: string) => string | undefined;
    onBlur: (field: string) => void;
    onFieldChange: (field: ContactFieldName, value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function ContactFormCard({
    flashSuccess,
    capabilityOptions,
    data,
    processing,
    serviceInterestError,
    sampleCloudLink,
    onSampleCloudLinkChange,
    onServiceSelect,
    onHoneypotChange,
    getFieldError,
    onBlur,
    onFieldChange,
    onSubmit,
}: ContactFormCardProps) {
    const nameError = getFieldError('name');
    const emailError = getFieldError('email');
    const companyError = getFieldError('company');
    const phoneError = getFieldError('phone');
    const messageError = getFieldError('message');

    return (
        <div className="order-2 lg:order-none lg:col-span-7">
            <form
                onSubmit={onSubmit}
                noValidate
                className="overflow-hidden rounded-3xl border border-line bg-surface shadow-xs"
            >
                <div className="border-b border-line px-5 py-4 sm:px-6 bg-surface-2/40">
                    <h2 className="text-sm sm:text-base font-bold text-ink">Start a conversation</h2>
                    <p className="text-2xs text-muted mt-0.5">
                        Tell us what you’re working on — one of our project managers will get back to you within 24 hours.
                    </p>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                    <ContactSuccessBanner message={flashSuccess} />

                    <input
                        type="text"
                        name="website_url"
                        value={data.honeypot}
                        onChange={(e) => onHoneypotChange(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        className="hidden"
                        aria-hidden="true"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1.5">
                            <label htmlFor="contact-name" className={FIELD_LABEL_CLASS}>
                                <span className="flex items-center gap-1.5">
                                    <User className="h-3 w-3 text-subtle" />
                                    <span>Your Name <span className="text-primary-ink">*</span></span>
                                </span>
                            </label>
                            <input
                                id="contact-name"
                                type="text"
                                required
                                autoComplete="name"
                                value={data.name}
                                onChange={(e) => onFieldChange('name', e.target.value)}
                                onBlur={() => onBlur('name')}
                                aria-invalid={Boolean(nameError)}
                                aria-describedby={nameError ? 'contact-name-error' : undefined}
                                placeholder="Alex Mercer"
                                className={getInputClass(Boolean(nameError))}
                            />
                            <ContactFieldError id="contact-name-error" message={nameError} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="contact-email" className={FIELD_LABEL_CLASS}>
                                <span className="flex items-center gap-1.5">
                                    <Mail className="h-3 w-3 text-subtle" />
                                    <span>Work Email <span className="text-primary-ink">*</span></span>
                                </span>
                            </label>
                            <input
                                id="contact-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => onFieldChange('email', e.target.value)}
                                onBlur={() => onBlur('email')}
                                aria-invalid={Boolean(emailError)}
                                aria-describedby={emailError ? 'contact-email-error' : undefined}
                                placeholder="alex@company.com"
                                className={getInputClass(Boolean(emailError))}
                            />
                            <ContactFieldError id="contact-email-error" message={emailError} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="contact-company" className={FIELD_LABEL_CLASS}>
                                <span className="flex items-center gap-1.5">
                                    <Building2 className="h-3 w-3 text-subtle" />
                                    <span>Brand / Company <span className="text-2xs font-normal text-muted">(Optional)</span></span>
                                </span>
                            </label>
                            <input
                                id="contact-company"
                                type="text"
                                autoComplete="organization"
                                value={data.company}
                                onChange={(e) => onFieldChange('company', e.target.value)}
                                onBlur={() => onBlur('company')}
                                aria-invalid={Boolean(companyError)}
                                aria-describedby={companyError ? 'contact-company-error' : undefined}
                                placeholder="e.g. Atelier Studio"
                                className={getInputClass(Boolean(companyError))}
                            />
                            <ContactFieldError id="contact-company-error" message={companyError} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="contact-phone" className={FIELD_LABEL_CLASS}>
                                <span className="flex items-center gap-1.5">
                                    <Phone className="h-3 w-3 text-subtle" />
                                    <span>Phone / WhatsApp <span className="text-2xs font-normal text-muted">(Optional)</span></span>
                                </span>
                            </label>
                            <input
                                id="contact-phone"
                                type="tel"
                                autoComplete="tel"
                                value={data.phone}
                                onChange={(e) => onFieldChange('phone', e.target.value)}
                                onBlur={() => onBlur('phone')}
                                aria-invalid={Boolean(phoneError)}
                                aria-describedby={phoneError ? 'contact-phone-error' : undefined}
                                placeholder="+1 (555) 000-0000"
                                className={getInputClass(Boolean(phoneError))}
                            />
                            <ContactFieldError id="contact-phone-error" message={phoneError} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <span className={FIELD_LABEL_CLASS}>What do you need help with?</span>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                            {capabilityOptions.map((service) => {
                                const active = data.service_interest === service;
                                return (
                                    <button
                                        key={service}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => onServiceSelect(service)}
                                        className={`min-h-8 cursor-pointer rounded-full border px-3 sm:px-3.5 py-1 text-2xs sm:text-xs font-semibold transition-all duration-150 ${
                                            active
                                                ? 'border-ink bg-ink text-white shadow-xs'
                                                : 'border-ink/12 bg-surface-2/70 text-ink-2 hover:border-ink/25 hover:bg-surface-2'
                                        }`}
                                    >
                                        {service}
                                    </button>
                                );
                            })}
                        </div>
                        <ContactFieldError message={serviceInterestError} />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="contact-message" className={FIELD_LABEL_CLASS}>
                            Project details <span className="text-primary-ink">*</span>
                        </label>
                        <textarea
                            id="contact-message"
                            required
                            rows={3}
                            value={data.message}
                            onChange={(e) => onFieldChange('message', e.target.value)}
                            onBlur={() => onBlur('message')}
                            aria-invalid={Boolean(messageError)}
                            aria-describedby={messageError ? 'contact-message-error' : undefined}
                            placeholder="Share your image count, style references, or timeline..."
                            className={`${getInputClass(Boolean(messageError))} min-h-[76px] sm:min-h-[86px] leading-relaxed resize-y`}
                        />
                        <ContactFieldError id="contact-message-error" message={messageError} />
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label htmlFor="sample-link" className={FIELD_LABEL_CLASS}>
                                <span className="flex items-center gap-1.5">
                                    <UploadCloud className="h-3 w-3 text-primary-ink" />
                                    <span>Sample Assets or Reference Link <span className="text-2xs font-normal text-muted">(Optional)</span></span>
                                </span>
                            </label>
                            <span className="text-[11px] text-subtle">Drive, Dropbox, WeTransfer</span>
                        </div>
                        <input
                            id="sample-link"
                            type="url"
                            value={sampleCloudLink}
                            onChange={(e) => onSampleCloudLinkChange(e.target.value)}
                            placeholder="https://drive.google.com/... or wetransfer.com/..."
                            className={getInputClass()}
                        />
                        <p className="text-[11px] text-subtle">
                            Want a complimentary 1–3 image test retouch? Paste your cloud link here to benchmark our quality.
                        </p>
                    </div>

                    <div className="space-y-2.5 border-t border-line pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground shadow-[0_10px_25px_-5px_var(--color-primary)] transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                    <span>Sending Message...</span>
                                </>
                            ) : (
                                <>
                                    <span>Send Message</span>
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </>
                            )}
                        </button>
                        <p className="text-center text-[11px] text-subtle">
                            🔒 24h SLA Response &bull; Mutual NDA Protected &bull; Dedicated Studio QC Review
                        </p>
                    </div>
                </div>
            </form>
        </div>
    );
}
