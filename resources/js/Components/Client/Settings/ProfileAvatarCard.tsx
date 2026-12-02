import React from 'react';
import { AlertCircle, Camera, CheckCircle2, Loader2, Trash2, Upload } from 'lucide-react';
import { ClientAvatar } from '@/Components/Client/ClientAvatar';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import { ClientSettingsUser } from './types';
import { useAvatarUpload } from './useAvatarUpload';

interface ProfileAvatarCardProps {
    user?: ClientSettingsUser | null;
    availableCredits: number;
    activePlanName?: string | null;
}

export function ProfileAvatarCard({
    user,
    availableCredits,
    activePlanName,
}: ProfileAvatarCardProps) {
    const {
        fileInputRef,
        previewUrl,
        avatarUploading,
        avatarRemoving,
        avatarBusy,
        avatarError,
        isDragging,
        handleFileChange,
        handleDragOver,
        handleDragLeave,
        handleDrop,
        handleRemoveAvatar,
        openFilePicker,
    } = useAvatarUpload();

    const displayedAvatar = previewUrl ?? user?.avatar;

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
                'rounded-2xl border bg-surface p-6 shadow-xs transition-colors',
                isDragging ? 'border-primary bg-primary/[0.03]' : 'border-line'
            )}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
            />

            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-5">
                    <button
                        type="button"
                        disabled={avatarBusy}
                        onClick={openFilePicker}
                        aria-label="Upload profile picture"
                        className="group relative shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed"
                    >
                        <ClientAvatar
                            src={displayedAvatar}
                            name={user?.name}
                            size="xl"
                            className="ring-4 ring-line"
                        />
                        <span
                            className={cn(
                                'absolute inset-0 flex items-center justify-center rounded-full bg-ink/50 text-white transition-opacity',
                                avatarUploading
                                    ? 'opacity-100'
                                    : 'opacity-0 group-hover:opacity-100'
                            )}
                        >
                            {avatarUploading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Camera className="h-5 w-5" />
                            )}
                        </span>
                    </button>

                    <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate text-lg font-bold text-ink">
                                {user?.name || 'Client Account'}
                            </h2>
                            <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success-soft px-2 py-0.5 text-2xs font-semibold text-success">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified
                            </span>
                        </div>

                        <p className="truncate text-sm text-muted">
                            {user?.email}
                            {user?.company ? ` · ${user.company}` : ''}
                        </p>

                        <p className="text-xs text-subtle">
                            {activePlanName || 'Pay-As-You-Go'} ·{' '}
                            <span className="font-semibold tabular-nums text-ink">
                                {availableCredits.toLocaleString()} credits available
                            </span>
                        </p>

                        <p className="pt-0.5 text-2xs text-faint">
                            JPG, PNG, or WebP · Max 4 MB · Click photo or drag &amp; drop here
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                    <Button
                        type="button"
                        disabled={avatarBusy}
                        onClick={openFilePicker}
                        className="gap-2 bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
                    >
                        {avatarUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>
                            {avatarUploading
                                ? 'Uploading...'
                                : user?.avatar
                                  ? 'Change Photo'
                                  : 'Upload Photo'}
                        </span>
                    </Button>

                    {user?.avatar && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={avatarBusy}
                            onClick={handleRemoveAvatar}
                            className="gap-1.5 border-line bg-surface text-xs font-semibold text-danger hover:border-danger/30 hover:bg-danger-soft hover:text-danger cursor-pointer"
                        >
                            {avatarRemoving ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                            )}
                            <span>{avatarRemoving ? 'Removing...' : 'Remove'}</span>
                        </Button>
                    )}
                </div>
            </div>

            {avatarError && (
                <div
                    role="alert"
                    className="mt-4 flex items-center gap-2 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
                >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{avatarError}</span>
                </div>
            )}
        </div>
    );
}
