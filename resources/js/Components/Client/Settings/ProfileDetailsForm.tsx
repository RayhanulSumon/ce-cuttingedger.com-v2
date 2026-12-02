import React from 'react';
import { useForm } from '@inertiajs/react';
import { Lock, User } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { ClientSettingsUser } from './types';

interface ProfileDetailsFormProps {
    user?: ClientSettingsUser | null;
}

export function ProfileDetailsForm({ user }: ProfileDetailsFormProps) {
    const profileForm = useForm({
        name: user?.name || '',
        company: user?.company || '',
        phone: user?.phone || '',
    });

    const handleProfileSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        profileForm.post(route('client.portal.profile', undefined, false), {
            preserveScroll: true,
            preserveState: true,
            only: ['auth', 'flash'],
            onSuccess: () => profileForm.setDefaults(),
        });
    };

    return (
        <form
            onSubmit={handleProfileSubmit}
            className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs lg:col-span-7"
        >
            <div className="space-y-5">
                <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <User className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-base font-bold text-ink">Personal Details</h2>
                        <p className="text-xs text-subtle">
                            Keep your studio contact name, brand, and phone number current.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="client-profile-name"
                            className="block text-xs font-semibold text-ink-2"
                        >
                            Full Name
                        </label>
                        <input
                            id="client-profile-name"
                            type="text"
                            required
                            value={profileForm.data.name}
                            onChange={(e) => profileForm.setData('name', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-ring focus:outline-none"
                        />
                        {profileForm.errors.name && (
                            <p className="mt-1 text-xs text-danger">{profileForm.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <span className="block text-xs font-semibold text-ink-2">
                            Email Address
                        </span>
                        <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-subtle">
                            <span className="truncate">{user?.email || '—'}</span>
                            <Lock
                                aria-label="Verified account email"
                                className="h-3.5 w-3.5 shrink-0 text-faint"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="client-profile-company"
                            className="block text-xs font-semibold text-ink-2"
                        >
                            Brand / Company
                        </label>
                        <input
                            id="client-profile-company"
                            type="text"
                            value={profileForm.data.company}
                            onChange={(e) => profileForm.setData('company', e.target.value)}
                            placeholder="Optional"
                            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-ring focus:outline-none"
                        />
                        {profileForm.errors.company && (
                            <p className="mt-1 text-xs text-danger">
                                {profileForm.errors.company}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="client-profile-phone"
                            className="block text-xs font-semibold text-ink-2"
                        >
                            Phone / WhatsApp
                        </label>
                        <input
                            id="client-profile-phone"
                            type="tel"
                            value={profileForm.data.phone}
                            onChange={(e) => profileForm.setData('phone', e.target.value)}
                            placeholder="Optional"
                            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-ring focus:outline-none"
                        />
                        {profileForm.errors.phone && (
                            <p className="mt-1 text-xs text-danger">{profileForm.errors.phone}</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <span className="text-xs font-medium text-subtle">
                    {profileForm.isDirty ? 'Unsaved changes' : 'Up to date'}
                </span>
                <Button
                    type="submit"
                    disabled={profileForm.processing}
                    className="bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
                >
                    {profileForm.processing ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </form>
    );
}
