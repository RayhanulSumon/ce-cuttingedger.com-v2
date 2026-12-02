import {
    ArrowLeftRight,
    Coins,
    FileDown,
    LucideIcon,
    Maximize2,
    Scissors,
    Settings,
    Shirt,
    ShoppingBag,
    Users,
} from 'lucide-react';

export interface CapabilityNavItem {
    name: string;
    href: string;
    icon: LucideIcon;
}

export const CAPABILITY_SERVICES: readonly CapabilityNavItem[] = [
    { name: 'AI fashion models', href: '/portal/capabilities/ai-fashion-models', icon: Users },
    { name: 'Virtual Try-On', href: '/portal/capabilities/virtual-try-on', icon: Shirt },
];

export const USEFUL_TOOLS: readonly CapabilityNavItem[] = [
    { name: 'Background Removal', href: '/portal/capabilities/background-removal', icon: Scissors },
    { name: 'Image Resizer', href: '/portal/tools/image-resizer', icon: Maximize2 },
    { name: 'Image Compressor', href: '/portal/tools/image-compressor', icon: FileDown },
    { name: 'Image Converter', href: '/portal/tools/image-converter', icon: ArrowLeftRight },
];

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
