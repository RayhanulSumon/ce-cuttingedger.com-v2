import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Check, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';

export function PasswordSecurityForm() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const passwordForm = useForm({
        password: '',
        password_confirmation: '',
    });

    const handlePasswordSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        passwordForm.post(route('client.portal.password', undefined, false), {
            preserveScroll: true,
            preserveState: true,
            only: ['auth', 'flash'],
            onSuccess: () => passwordForm.reset(),
        });
    };

    const passwordMeetsLength = passwordForm.data.password.length >= 8;
    const passwordsMatch =
        passwordForm.data.password.length > 0 &&
        passwordForm.data.password === passwordForm.data.password_confirmation;

    return (
        <form
            onSubmit={handlePasswordSubmit}
            className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs lg:col-span-5"
        >
            <div className="space-y-4">
                <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-base font-bold text-ink">Password &amp; Security</h2>
                        <p className="text-xs text-subtle">
                            Choose a strong password of at least 8 characters.
                        </p>
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="client-new-password"
                        className="block text-xs font-semibold text-ink-2"
                    >
                        New Password
                    </label>
                    <div className="relative mt-1.5">
                        <input
                            id="client-new-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={passwordForm.data.password}
                            onChange={(e) => passwordForm.setData('password', e.target.value)}
                            placeholder="Min. 8 characters"
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-3.5 pr-10 text-sm text-ink focus:border-ring focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-faint hover:text-muted"
                        >
                            {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                    {passwordForm.errors.password && (
                        <p className="mt-1 text-xs text-danger">{passwordForm.errors.password}</p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="client-confirm-password"
                        className="block text-xs font-semibold text-ink-2"
                    >
                        Confirm New Password
                    </label>
                    <div className="relative mt-1.5">
                        <input
                            id="client-confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) =>
                                passwordForm.setData('password_confirmation', e.target.value)
                            }
                            placeholder="Re-enter password"
                            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-3.5 pr-10 text-sm text-ink focus:border-ring focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={
                                showConfirmPassword
                                    ? 'Hide confirm password'
                                    : 'Show confirm password'
                            }
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-faint hover:text-muted"
                        >
                            {showConfirmPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                    {passwordForm.errors.password_confirmation && (
                        <p className="mt-1 text-xs text-danger">
                            {passwordForm.errors.password_confirmation}
                        </p>
                    )}
                </div>

                <ul className="space-y-1.5 pt-1 text-xs">
                    <li
                        className={cn(
                            'flex items-center gap-2',
                            passwordMeetsLength ? 'text-success' : 'text-faint'
                        )}
                    >
                        <Check className="h-3.5 w-3.5 shrink-0" />
                        <span>At least 8 characters</span>
                    </li>
                    <li
                        className={cn(
                            'flex items-center gap-2',
                            passwordsMatch ? 'text-success' : 'text-faint'
                        )}
                    >
                        <Check className="h-3.5 w-3.5 shrink-0" />
                        <span>Passwords match</span>
                    </li>
                </ul>
            </div>

            <div className="mt-6 border-t border-line pt-4">
                <Button
                    type="submit"
                    disabled={passwordForm.processing}
                    className="w-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer"
                >
                    {passwordForm.processing ? 'Updating...' : 'Update Password'}
                </Button>
            </div>
        </form>
    );
}
