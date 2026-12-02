import React from 'react';
import { router } from '@inertiajs/react';
import { ChevronsUpDown, Coins, LogOut, Settings, ShoppingBag } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { ClientAvatar } from './ClientAvatar';

interface ClientUserMenuProps {
    user?: {
        name?: string | null;
        email?: string | null;
        company?: string | null;
        avatar?: string | null;
    } | null;
    availableCredits: number;
}

const ITEM_CLASS = 'cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-2';

/** Top-navbar account trigger (avatar, name, email) with a shadcn-style dropdown for profile, navigation, and sign-out. */
export function ClientUserMenu({ user, availableCredits }: ClientUserMenuProps) {
    const displayName = user?.name || 'Client';

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open account menu"
                    className="group flex cursor-pointer items-center gap-2.5 rounded-xl p-1 pr-1.5 text-left transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 data-[state=open]:bg-surface-2 lg:pr-2.5"
                >
                    <ClientAvatar src={user?.avatar} name={user?.name} size="md" className="rounded-lg" />
                    <div className="hidden min-w-0 max-w-[160px] flex-col leading-tight lg:flex">
                        <span className="truncate text-sm font-semibold text-ink">{displayName}</span>
                        {user?.email && <span className="truncate text-xs text-subtle">{user.email}</span>}
                    </div>
                    <ChevronsUpDown className="hidden h-4 w-4 shrink-0 text-faint lg:block" />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-xl p-1.5">
                <div className="flex items-center gap-3 px-2 py-2.5">
                    <ClientAvatar src={user?.avatar} name={user?.name} size="md" className="rounded-lg" />
                    <div className="grid min-w-0 flex-1 leading-tight">
                        <span className="truncate text-sm font-semibold text-ink">{displayName}</span>
                        {user?.email && <span className="truncate text-xs text-subtle">{user.email}</span>}
                        {user?.company && (
                            <span className="truncate text-2xs font-medium text-faint">{user.company}</span>
                        )}
                    </div>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    onSelect={() => router.visit('/portal/credits', { preserveScroll: true })}
                    className={`${ITEM_CLASS} justify-between`}
                >
                    <span className="inline-flex items-center gap-2.5">
                        <Coins className="h-4 w-4 text-primary" />
                        <span>Credits &amp; Plans</span>
                    </span>
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-2xs font-bold tabular-nums text-primary-ink">
                        {availableCredits.toLocaleString()}
                    </span>
                </DropdownMenuItem>

                <DropdownMenuItem
                    onSelect={() => router.visit('/portal/orders', { preserveScroll: true })}
                    className={ITEM_CLASS}
                >
                    <ShoppingBag className="h-4 w-4 text-faint" />
                    <span>My Orders</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                    onSelect={() => router.visit('/portal/settings', { preserveScroll: true })}
                    className={ITEM_CLASS}
                >
                    <Settings className="h-4 w-4 text-faint" />
                    <span>Profile &amp; Settings</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    onSelect={() => router.post('/logout')}
                    className="cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-danger hover:bg-danger-soft hover:text-danger focus:bg-danger-soft focus:text-danger"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
