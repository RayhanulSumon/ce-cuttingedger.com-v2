import React from 'react';
import { PageHeader } from '@/Components/Common/PageHeader';
import { PasswordSecurityForm } from './Settings/PasswordSecurityForm';
import { ProfileAvatarCard } from './Settings/ProfileAvatarCard';
import { ProfileDetailsForm } from './Settings/ProfileDetailsForm';
import { ClientSettingsSectionProps } from './Settings/types';

/** Redesigned Client Portal Profile & Settings workspace with avatar upload, profile form, and password security. */
export function ClientSettingsSection({
    user,
    availableCredits,
    activePlanName,
}: ClientSettingsSectionProps) {
    return (
        <div className="max-w-5xl space-y-6">
            <PageHeader
                title="Profile & Settings"
                description="Manage your profile picture, personal details, and account security."
            />

            <ProfileAvatarCard
                user={user}
                availableCredits={availableCredits}
                activePlanName={activePlanName}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <ProfileDetailsForm user={user} />
                <PasswordSecurityForm />
            </div>
        </div>
    );
}
