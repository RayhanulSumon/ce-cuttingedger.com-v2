import { Coins, LucideIcon, Scissors, Settings, Shirt, ShoppingBag, Users } from 'lucide-react';

export interface CapabilityNavItem {
    name: string;
    href: string;
    icon: LucideIcon;
}

export const CAPABILITY_SERVICES: readonly CapabilityNavItem[] = [
    { name: 'Background Removal', href: '/portal/capabilities/background-removal', icon: Scissors },
    { name: 'AI fashion models', href: '/portal/capabilities/ai-fashion-models', icon: Users },
    { name: 'Virtual Try-On', href: '/portal/capabilities/virtual-try-on', icon: Shirt },
];

export const PAGE_TITLES: Record<string, string> = {
    '/portal': 'Overview',
    '/portal/capabilities/background-removal': 'Background Removal',
    '/portal/capabilities/ai-fashion-models': 'AI fashion models',
    '/portal/capabilities/virtual-try-on': 'Virtual Try-On',
    '/portal/orders': 'Orders',
    '/portal/credits': 'Credits & Plans',
    '/portal/settings': 'Profile & Settings',
};

export interface PrimaryNavItem {
    name: string;
    href: string;
    icon: LucideIcon;
    active: boolean;
    badge: string | null;
}

/** Orders, Credits and Settings entries shown below the capabilities group. */
export function buildPrimaryNav(pathname: string, ordersCount: number, availableCredits: number): PrimaryNavItem[] {
    return [
        {
            name: 'Orders',
            href: '/portal/orders',
            icon: ShoppingBag,
            active: pathname.startsWith('/portal/orders'),
            badge: ordersCount > 0 ? `${ordersCount}` : null,
        },
        {
            name: 'Credits & Plans',
            href: '/portal/credits',
            icon: Coins,
            active: pathname.startsWith('/portal/credits'),
            badge: availableCredits.toLocaleString(),
        },
        {
            name: 'Settings',
            href: '/portal/settings',
            icon: Settings,
            active: pathname.startsWith('/portal/settings'),
            badge: null,
        },
    ];
}
