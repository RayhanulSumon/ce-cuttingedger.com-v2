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

/** Sidebar-footer account trigger (avatar, name, email) with a dropdown for profile details, navigation, and sign-out. */
export function ClientUserMenu({ user, availableCredits }: ClientUserMenuProps) {
    const displayName = user?.name || 'Client';
    const subtitle = user?.email || user?.company || null;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open account menu"
                    className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 data-[state=open]:bg-surface-3"
                >
                    <ClientAvatar src={user?.avatar} name={user?.name} size="sm" className="rounded-lg" />
                    <div className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className="truncate text-xs font-bold text-ink">{displayName}</span>
                        {subtitle && <span className="truncate text-2xs text-subtle">{subtitle}</span>}
                    </div>
                    <ChevronsUpDown className="h-4 w-4 shrink-0 text-faint transition-colors group-hover:text-ink" />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-64 rounded-xl p-1.5">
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
