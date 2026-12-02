import { LucideIcon, Scissors, Shirt, Users } from 'lucide-react';

export interface CapabilityOverviewCardItem {
    id: 'background-removal' | 'ai-fashion-models' | 'virtual-try-on';
    title: string;
    badge: string;
    description: string;
    ctaLabel: string;
    href: string;
    image: string;
    imageAlt: string;
    imagePosition?: string;
    icon: LucideIcon;
    statKey?: 'ai_fashion_model_orders' | 'try_on_orders';
}

/** Main client portal capabilities showcased as visual overview cards on the dashboard. */
export const DASHBOARD_CAPABILITY_CARDS: readonly CapabilityOverviewCardItem[] = [
    {
        id: 'background-removal',
        title: 'Background Removal',
        badge: 'Instant AI',
        description: 'Remove backgrounds cleanly for crisp e-commerce cutouts and studio-white product shots.',
        ctaLabel: 'Open Workspace',
        href: '/portal/capabilities/background-removal',
        image: '/images/capabilities/bg-sneaker-after.webp',
        imageAlt: 'Background removal sneaker cutout preview',
        imagePosition: 'object-center',
        icon: Scissors,
    },
    {
        id: 'ai-fashion-models',
        title: 'AI Fashion Models',
        badge: 'Brand Models',
        description: 'Build custom digital fashion models or select ready-made studio twins for your catalog.',
        ctaLabel: 'Manage Models',
        href: '/portal/capabilities/ai-fashion-models',
        image: '/images/ai-fashion-models/model-1.webp',
        imageAlt: 'AI fashion model studio preview',
        imagePosition: 'object-top',
        icon: Users,
        statKey: 'ai_fashion_model_orders',
    },
    {
        id: 'virtual-try-on',
        title: 'Virtual Try-On',
        badge: 'On-Model Studio',
        description: 'Dress studio or custom models in your apparel and footwear looks without a photoshoot.',
        ctaLabel: 'Launch Try-On',
        href: '/portal/capabilities/virtual-try-on',
        image: '/images/try-on/original-look-1.webp',
        imageAlt: 'Virtual try-on apparel preview',
        imagePosition: 'object-top',
        icon: Shirt,
        statKey: 'try_on_orders',
    },
];
