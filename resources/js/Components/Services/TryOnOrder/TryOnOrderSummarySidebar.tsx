import React from 'react';
import { Coins, UserPlus } from 'lucide-react';
import { OrderAuthNotice } from '@/Components/Common/OrderAuthNotice';
import type { GarmentTileItem } from '@/Components/Services/TryOnGarmentTileGrid';
import { TwinSpriteCrop } from '@/Components/Landing/AiFashionModels/TwinSpriteCrop';
import type { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import type { Look } from '@/Components/Landing/TryOn/looks';
import {
    CREDITS_PER_TRY_ON,
    DEFAULT_GARMENT_PLACEHOLDERS,
    TRY_ON_STAGE_BACKGROUND,
    VARIANT_OPTIONS,
} from './constants';
import { TryOnContactFields } from './TryOnContactFields';
import type { ModelSource, TryOnClientUser } from './types';

interface TryOnOrderSummarySidebarProps {
    submitCardRef: React.RefObject<HTMLDivElement | null>;
    embedded: boolean;
    modelSource: ModelSource;
    activeTwin: AiFashionModel | null;
    activeLook: Look | null;
    modelFile: File | null;
    modelPreview: string | null;
    modelImageUrl: string;
    filledGarmentTiles: GarmentTileItem[];
    variants: number;
    totalCredits: number;
    authUser?: TryOnClientUser | null;
    clientUser: TryOnClientUser | null;
    name: string;
    email: string;
    company: string;
    phone: string;
    errors?: Record<string, string>;
    isSubmitting: boolean;
    onVariantsChange: (count: number) => void;
    onNameChange: (val: string) => void;
    onEmailChange: (val: string) => void;
    onCompanyChange: (val: string) => void;
    onPhoneChange: (val: string) => void;
    onBeforeNavigate: () => void;
    onBuyCredits?: () => void;
}

export function TryOnOrderSummarySidebar({
    submitCardRef,
    embedded,
    modelSource,
    activeTwin,
    activeLook,
    modelFile,
    modelPreview,
    modelImageUrl,
    filledGarmentTiles,
    variants,
    totalCredits,
    authUser,
    clientUser,
    name,
    email,
    company,
    phone,
    errors,
    isSubmitting,
    onVariantsChange,
    onNameChange,
    onEmailChange,
    onCompanyChange,
    onPhoneChange,
    onBeforeNavigate,
    onBuyCredits,
}: TryOnOrderSummarySidebarProps) {
    return (
        <div className="lg:col-span-4">
            <div
                ref={submitCardRef}
                className={`sticky space-y-4 rounded-3xl border border-ink/10 bg-surface-2 p-5 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] sm:p-6 ${
                    embedded ? 'top-20' : 'top-28'
                }`}
            >
                <div>
                    <p className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        Order Summary
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-ink">
                        Custom Virtual Try-On Order
                    </h3>
                </div>

                {modelSource === 'our_model' && activeTwin ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                        <div
                            className="h-14 w-11 shrink-0 overflow-hidden rounded-xl"
                            style={{ background: TRY_ON_STAGE_BACKGROUND }}
                        >
                            <TwinSpriteCrop
                                twin={activeTwin}
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                Studio AI fashion model
                            </p>
                            <p className="truncate text-xs font-bold text-ink">
                                {activeTwin.name}
                            </p>
                        </div>
                    </div>
                ) : modelSource === 'our_model' && activeLook ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                        <div
                            className="h-14 w-11 shrink-0 overflow-hidden rounded-xl"
                            style={{ background: TRY_ON_STAGE_BACKGROUND }}
                        >
                            <img
                                src={activeLook.model}
                                alt={activeLook.modelName}
                                className="h-full w-full object-contain object-bottom"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                Studio Model
                            </p>
                            <p className="truncate text-xs font-bold text-ink">
                                {activeLook.modelName}
                            </p>
                        </div>
                    </div>
                ) : modelPreview && modelFile ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                        <img
                            src={modelPreview}
                            alt="Your uploaded model"
                            className="h-14 w-11 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                Your Model
                            </p>
                            <p className="truncate text-xs font-bold text-ink">{modelFile.name}</p>
                        </div>
                    </div>
                ) : modelImageUrl ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-2.5">
                        <img
                            src={modelImageUrl}
                            alt="Selected AI fashion model asset"
                            className="h-14 w-11 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                Your Built AI fashion model
                            </p>
                            <p className="truncate text-xs font-bold text-ink">
                                Studio Deliverable Asset
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                            <UserPlus size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-2xs font-bold uppercase tracking-wider text-primary">
                                Your Model
                            </p>
                            <p className="truncate text-xs font-semibold text-subtle">
                                Upload your model in Step 01
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex flex-wrap gap-1.5 text-2xs">
                    {filledGarmentTiles.length > 0
                        ? filledGarmentTiles.map((tile) => (
                              <span
                                  key={tile.key}
                                  className="inline-flex items-center gap-1 rounded-xl border border-primary/35 bg-primary/[0.06] px-2.5 py-1 font-semibold text-ink"
                              >
                                  <span>{tile.label}</span>
                                  {tile.sublabel && (
                                      <span className="text-subtle">· {tile.sublabel}</span>
                                  )}
                              </span>
                          ))
                        : DEFAULT_GARMENT_PLACEHOLDERS.map((label) => (
                              <span
                                  key={label}
                                  className="rounded-xl border border-ink/10 bg-surface px-2.5 py-1 font-semibold text-subtle"
                              >
                                  {label}
                              </span>
                          ))}
                </div>

                <div className="space-y-2.5 rounded-2xl border border-ink/10 bg-surface p-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink">Output Variants</span>
                        <div className="inline-flex items-center gap-1 rounded-xl border border-ink/10 bg-surface-2 p-0.5">
                            {VARIANT_OPTIONS.map((count) => (
                                <button
                                    key={count}
                                    type="button"
                                    onClick={() => onVariantsChange(count)}
                                    className={`h-7 min-w-7 cursor-pointer rounded-lg px-2 text-xs font-bold transition-all ${
                                        variants === count
                                            ? 'bg-ink text-white shadow-xs'
                                            : 'text-subtle hover:text-ink'
                                    }`}
                                >
                                    {count}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-ink/10 pt-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <Coins size={13} className="text-primary" />
                            Total Credit Cost ({variants} × {CREDITS_PER_TRY_ON} Cr)
                        </span>
                        <span className="font-bold tabular-nums text-primary">
                            {totalCredits} Credits
                        </span>
                    </div>
                    {clientUser && (
                        <div className="space-y-1 border-t border-ink/10 pt-2">
                            <div className="flex items-center justify-between text-2xs text-subtle">
                                <span>Your Wallet Balance</span>
                                <span className="font-bold tabular-nums text-ink">
                                    {(clientUser.credits_balance ?? 0).toLocaleString()} Credits
                                </span>
                            </div>
                            {totalCredits > (clientUser.credits_balance ?? 0) && (
                                <div className="flex items-center justify-between rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px]">
                                    <span className="font-semibold text-amber-900">
                                        Balance after order:{' '}
                                        {(
                                            (clientUser.credits_balance ?? 0) - totalCredits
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

                <TryOnContactFields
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
                        fallbackPath="/virtual-try-on/order"
                        onBeforeNavigate={onBeforeNavigate}
                    />
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full cursor-pointer rounded-full bg-primary py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-primary-foreground shadow-[0_12px_28px_-10px_var(--color-primary)] transition-all hover:brightness-110 disabled:opacity-50"
                >
                    {isSubmitting
                        ? 'Submitting Order...'
                        : !clientUser
                          ? 'Sign in & Submit Order'
                          : `Confirm Order (${totalCredits} Credits)`}
                </button>
            </div>
        </div>
    );
}
