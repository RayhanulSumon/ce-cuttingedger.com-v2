import React, { useState } from 'react';
import type { TryOnClientUser } from './types';

interface TryOnContactFieldsProps {
    clientUser: TryOnClientUser | null;
    name: string;
    email: string;
    company: string;
    phone: string;
    errors?: Record<string, string>;
    onNameChange: (val: string) => void;
    onEmailChange: (val: string) => void;
    onCompanyChange: (val: string) => void;
    onPhoneChange: (val: string) => void;
}

export function TryOnContactFields({
    clientUser,
    name,
    email,
    company,
    phone,
    errors,
    onNameChange,
    onEmailChange,
    onCompanyChange,
    onPhoneChange,
}: TryOnContactFieldsProps) {
    const [showEditContact, setShowEditContact] = useState(false);

    if (clientUser) {
        return (
            <div className="border-t border-ink/10 pt-3">
                <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-subtle">
                        Client Account
                    </span>
                    <button
                        type="button"
                        onClick={() => setShowEditContact((v) => !v)}
                        className="cursor-pointer text-2xs font-semibold text-primary hover:underline"
                    >
                        {showEditContact ? 'Hide' : 'Edit details'}
                    </button>
                </div>
                {!showEditContact ? (
                    <div className="mt-1.5 rounded-xl border border-ink/10 bg-surface p-2.5 text-xs">
                        <p className="font-bold text-ink">{name || clientUser.name}</p>
                        <p className="text-2xs text-subtle">{email || clientUser.email}</p>
                        {(company || phone) && (
                            <p className="mt-0.5 text-2xs text-subtle">
                                {[company, phone].filter(Boolean).join(' • ')}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="mt-2 space-y-2.5">
                        <div>
                            <label className="block text-xs font-bold text-ink">
                                Your Name <span className="text-primary">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => onNameChange(e.target.value)}
                                placeholder="Alex Rivera"
                                className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-ink">
                                Work Email <span className="text-primary">*</span>
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => onEmailChange(e.target.value)}
                                placeholder="alex@brand.com"
                                className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-2xs font-bold text-ink">Brand</label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => onCompanyChange(e.target.value)}
                                    placeholder="Atelier"
                                    className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-2xs font-bold text-ink">Phone</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => onPhoneChange(e.target.value)}
                                    placeholder="+1 555..."
                                    className="mt-1 h-8.5 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-3 border-t border-ink/10 pt-4">
            <div>
                <label className="block text-xs font-bold text-ink">
                    Your Name <span className="text-primary">*</span>
                </label>
                <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => onNameChange(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
                {errors?.name && <p className="mt-1 text-xs text-danger">{errors.name}</p>}
            </div>

            <div>
                <label className="block text-xs font-bold text-ink">
                    Work Email <span className="text-primary">*</span>
                </label>
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    placeholder="alex@brand.com"
                    className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
                {errors?.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-bold text-ink">Brand / Company</label>
                    <input
                        type="text"
                        value={company}
                        onChange={(e) => onCompanyChange(e.target.value)}
                        placeholder="Atelier Studio"
                        className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-ink">Phone / WhatsApp</label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => onPhoneChange(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="mt-1 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}
