import React from 'react';
import { ArrowRight, Coins, Loader2, UserPlus } from 'lucide-react';
import { OrderAuthNotice } from '@/Components/Common/OrderAuthNotice';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import {
    CREDITS_PER_POSE,
    getPoseCreditCost,
    getPoseShotCount,
} from '../AiFashionModelPoseReferenceSection';
import type { StudioBackgroundValue } from '../StudioBackgroundSelector';
import { TWIN_STAGE_BACKGROUND } from './constants';
import { OrderContactFields } from './OrderContactFields';
import type { OrderClientUser, OrderMode } from './types';

interface OrderSummarySidebarProps {
    submitCardRef: React.RefObject<HTMLDivElement | null>;
    embedded: boolean;
    mode: OrderMode;
    activeTwin: AiFashionModel | null;
    customModelFile: File | null;
    customModelPreview: string | null;
    selectedPoses: string[];
    poseFiles: Record<string, File[]>;
    uploadedPoseCount: number;
    studioBackground: StudioBackgroundValue;
    authUser?: OrderClientUser | null;
    clientUser: OrderClientUser | null;
    name: string;
    email: string;
    company: string;
    phone: string;
    errors?: Record<string, string>;
    isSubmitting: boolean;
    onNameChange: (val: string) => void;
    onEmailChange: (val: string) => void;
    onCompanyChange: (val: string) => void;
    onPhoneChange: (val: string) => void;
    onBeforeNavigate: () => void;
    onBuyCredits?: () => void;
}

export function OrderSummarySidebar({
    submitCardRef,
    embedded,
    mode,
    activeTwin,
    customModelFile,
    customModelPreview,
    selectedPoses,
    poseFiles,
    uploadedPoseCount,
    studioBackground,
    authUser,
    clientUser,
    name,
    email,
    company,
    phone,
    errors,
    isSubmitting,
    onNameChange,
    onEmailChange,
    onCompanyChange,
    onPhoneChange,
    onBeforeNavigate,
    onBuyCredits,
}: OrderSummarySidebarProps) {
    const shotCount = getPoseShotCount(selectedPoses, poseFiles);
    const creditCost = getPoseCreditCost(selectedPoses, poseFiles);

    return (
        <div className="lg:col-span-4">
            <div
                ref={submitCardRef}
                className={`sticky space-y-2.5 rounded-2xl border border-ink/10 bg-surface-2 p-3.5 shadow-xs sm:p-4 ${
                    embedded ? 'top-16' : 'top-24'
                }`}
            >
                <div>
                    <p className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        Order Summary
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-ink">
                        {mode === 'custom' && 'Custom Brand AI fashion model'}
                        {mode === 'preset' && '6-Pose Preset License'}
                        {mode === 'lifetime' && 'Lifetime Exclusive Copyright'}
                    </h3>
                    <p className="mt-0.5 text-2xs text-subtle">
                        {mode === 'custom' &&
                            'Submit your pose references and specifications to generate your custom AI fashion model.'}
                        {mode === 'preset' &&
                            'Ready-to-shoot 6-pose AI fashion model pack for commercial catalog & lookbook usage.'}
                        {mode === 'lifetime' &&
                            'Full exclusive copyright buyout. Model is immediately retired and marked Sold Out for all other brands.'}
                    </p>
                </div>

                {activeTwin ? (
                    <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-surface p-2.5">
                        <div
                            className="h-14 w-11 shrink-0 overflow-hidden rounded-lg"
                            style={{ background: TWIN_STAGE_BACKGROUND }}
                        >
                            <TwinSpriteCrop
                                twin={activeTwin}
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-subtle">
                                {mode === 'custom' ? 'Reference Model' : 'Licensed Twin'}
                            </p>
                            <p className="truncate text-xs font-bold text-ink">{activeTwin.name}</p>
                            <p className="text-2xs text-subtle">
                                Look {activeTwin.lookNumber} • {activeTwin.archetype}
                            </p>
                        </div>
                    </div>
                ) : customModelPreview && customModelFile ? (
                    <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-surface p-2.5">
                        <img
                            src={customModelPreview}
                            alt="Your uploaded model"
                            className="h-12 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-subtle">
                                Your Uploaded Model
                            </p>
                            <p className="truncate text-xs font-bold text-ink">
                                {customModelFile.name}
                            </p>
                            <p className="text-2xs text-subtle">Custom AI fashion model</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-surface p-2.5">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                            <UserPlus size={16} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-ink">Use My Model</p>
                            <p className="text-2xs text-subtle">
                                Built to your uploaded references &amp; traits
                            </p>
                        </div>
                    </div>
                )}

                {mode === 'custom' && (
                    <div className="space-y-2 rounded-xl border border-ink/10 bg-surface p-3 text-xs">
                        <div className="flex items-center justify-between">
                            <span className="font-semibold text-subtle">Deliverable Shots</span>
                            <span className="font-bold tabular-nums text-ink">
                                {selectedPoses.length}{' '}
                                {selectedPoses.length === 1 ? 'Pose' : 'Poses'} Selected
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-2xs">
                            <span className="text-subtle">
                                {uploadedPoseCount > 0
                                    ? `${shotCount} total shot${shotCount === 1 ? '' : 's'} queued`
                                    : 'Studio catalog angles'}
                            </span>
                            <span className="font-semibold tabular-nums text-subtle">
                                {CREDITS_PER_POSE} Cr / shot
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-2xs">
                            <span className="text-subtle">Background</span>
                            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                                <span
                                    className="h-3 w-3 shrink-0 rounded-full border border-ink/20"
                                    style={{ background: studioBackground.css }}
                                />
                                <span className="max-w-[140px] truncate">
                                    {studioBackground.label}
                                </span>
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-ink/10 pt-2">
                            <span className="inline-flex items-center gap-1 font-bold text-ink">
                                <Coins size={13} className="text-primary" />
                                Pose Credit Cost
                            </span>
                            <span className="font-display text-sm font-bold tabular-nums text-primary">
                                {creditCost} Credits
                            </span>
                        </div>
                        {clientUser && (
                            <div className="space-y-1">
                                <div className="flex items-center justify-between text-2xs text-subtle">
                                    <span>Your Wallet Balance</span>
                                    <span className="font-bold tabular-nums text-ink">
                                        {(clientUser.credits_balance ?? 0).toLocaleString()} Credits
                                    </span>
                                </div>
                                {creditCost > (clientUser.credits_balance ?? 0) && (
                                    <div className="flex items-center justify-between rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px]">
                                        <span className="font-semibold text-amber-900">
                                            Balance after order:{' '}
                                            {(
                                                (clientUser.credits_balance ?? 0) - creditCost
                                            ).toLocaleString()}{' '}
                                            Credits
                                        </span>
                                        {onBuyCredits && (
                                            <button
                                                type="button"
                                                onClick={onBuyCredits}
                                                className="cursor-pointer font-bold text-primary hover:underline"
                                            >
                                                + Top up
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {mode !== 'custom' && (
                    <div className="flex items-baseline justify-between rounded-xl border border-ink/10 bg-surface px-3.5 py-2.5">
                        <span className="text-xs font-semibold text-subtle">License Total</span>
                        <span className="font-display text-lg font-bold tracking-[-0.02em] tabular-nums text-ink">
                            {mode === 'preset'
                                ? (activeTwin?.presetPrice ?? '$149')
                                : (activeTwin?.lifetimePrice ?? '$490')}
                        </span>
                    </div>
                )}

                <OrderContactFields
                    clientUser={clientUser}
                    name={name}
                    email={email}
                    company={company}
                    phone={phone}
                    errors={errors}
                    onNameChange={onNameChange}
                    onEmailChange={onEmailChange}
                    onCompanyChange={onCompanyChange}
                    onPhoneChange={onPhoneChange}
                />

                {!embedded && (
                    <OrderAuthNotice
                        user={authUser}
                        fallbackPath="/ai-fashion-models/order"
                        onBeforeNavigate={onBeforeNavigate}
                    />
                )}

                {(errors?.credits || errors?.selected_poses) && (
                    <div className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-2xs font-medium text-danger">
                        {errors.credits || errors.selected_poses}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground shadow-[0_12px_28px_-10px_var(--color-primary)] transition-all hover:brightness-110 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 size={15} className="animate-spin" />
                            <span>Submitting Order...</span>
                        </>
                    ) : (
                        <>
                            <span>
                                {!clientUser
                                    ? 'Sign in & Submit Order'
                                    : mode === 'custom'
                                      ? creditCost > 0
                                          ? `Confirm Order (${creditCost} Credits)`
                                          : 'Confirm Order'
                                      : mode === 'preset'
                                        ? `Order Pose Preset (${activeTwin?.presetPrice ?? '$149'})`
                                        : `Order Lifetime Copyright (${activeTwin?.lifetimePrice ?? '$490'})`}
                            </span>
                            <ArrowRight
                                size={14}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
