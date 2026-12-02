import {
    ArrowLeftRight,
    Briefcase,
    Building2,
    Code2,
    Coins,
    CreditCard,
    FolderKanban,
    Globe,
    HelpCircle,
    Inbox,
    Layers,
    LayoutDashboard,
    LucideIcon,
    Mail,
    MessageSquareQuote,
    MessageSquareText,
    Newspaper,
    ScrollText,
    Send,
    Settings,
    Shield,
    Shirt,
    ShoppingBag,
    Sparkles,
    Tag,
    Users,
} from 'lucide-react';

export interface AdminBadges {
    pending_orders?: number;
    pending_credit_purchases?: number;
    unread_leads?: number;
    new_messages?: number;
}

export interface AdminNavChild {
    name: string;
    href: string;
    icon: LucideIcon;
    active: boolean;
    badge?: string | null;
}

export interface AdminNavItem {
    name: string;
    href: string;
    icon: LucideIcon;
    active: boolean;
    badge?: string | null;
}

export interface AdminNavFolder {
    name: string;
    icon: LucideIcon;
    active: boolean;
    badge?: string | null;
    children: AdminNavChild[];
}

export interface AdminNav {
    core: AdminNavItem[];
    folders: AdminNavFolder[];
}

const countBadge = (count?: number): string | null => (count ? `${count}` : null);

/** Builds the admin sidebar structure (core links + collapsible folders) for the current URL. */
export function buildAdminNav(url: string, badges: AdminBadges | undefined, isSuperAdmin: boolean): AdminNav {
    const is = (prefix: string) => url.startsWith(prefix);
    const isAny = (prefixes: string[]) => prefixes.some(is);
    const inboxTotal = (badges?.new_messages ?? 0) + (badges?.unread_leads ?? 0);

    const core: AdminNavItem[] = [
        { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, active: url === '/admin' },
        {
            name: 'Orders',
            href: '/admin/orders',
            icon: ShoppingBag,
            active: is('/admin/orders'),
            badge: countBadge(badges?.pending_orders),
        },
        {
            name: 'Credit Purchases',
            href: '/admin/credit-purchases',
            icon: Coins,
            active: is('/admin/credit-purchases'),
            badge: countBadge(badges?.pending_credit_purchases),
        },
        { name: 'AI Usage & Profit', href: '/admin/ai-usage', icon: Sparkles, active: is('/admin/ai-usage') },
        { name: 'Clients', href: '/admin/client-accounts', icon: Users, active: is('/admin/client-accounts') },
        {
            name: 'AI fashion models',
            href: '/admin/ai-fashion-models',
            icon: Sparkles,
            active: is('/admin/ai-fashion-models'),
        },
        { name: 'Virtual Try-On', href: '/admin/try-on-looks', icon: Shirt, active: is('/admin/try-on-looks') },
    ];

    const child = (name: string, href: string, icon: LucideIcon, badge?: string | null): AdminNavChild => ({
        name,
        href,
        icon,
        active: is(href),
        badge,
    });

    const inboxChildren = [
        child('Messages', '/admin/messages', Mail, countBadge(badges?.new_messages)),
        child('Live Chat', '/admin/chat-sessions', MessageSquareText, countBadge(badges?.unread_leads)),
        child('Subscribers', '/admin/subscribers', Send),
    ];

    const websiteChildren = [
        child('Capabilities', '/admin/capabilities', Layers),
        child('Pricing Plans', '/admin/pricing', CreditCard),
        child('Case Studies', '/admin/projects', FolderKanban),
        child('Blog Posts', '/admin/blogs', Newspaper),
        child('Blog Categories', '/admin/blog-categories', Tag),
        child('FAQs', '/admin/faqs', HelpCircle),
        child('Client Logos', '/admin/clients', Building2),
        child('Reviews', '/admin/testimonials', MessageSquareQuote),
        child('Team', '/admin/team', Users),
        child('Careers', '/admin/careers', Briefcase),
    ];

    const settingsChildren = [
        ...(isSuperAdmin ? [child('General Settings', '/admin/settings', Settings)] : []),
        child('Redirects & 404s', '/admin/redirects', ArrowLeftRight),
        child('Tracking Pixels', '/admin/tracking-scripts', Code2),
        ...(isSuperAdmin
            ? [child('Admin Users', '/admin/users', Shield), child('System Logs', '/admin/system-logs', ScrollText)]
            : []),
    ];

    const folders: AdminNavFolder[] = [
        {
            name: 'Inbox',
            icon: Inbox,
            active: isAny(['/admin/messages', '/admin/chat-sessions', '/admin/subscribers']),
            badge: inboxTotal > 0 ? `${inboxTotal}` : null,
            children: inboxChildren,
        },
        {
            name: 'Website',
            icon: Globe,
            active: websiteChildren.some((item) => item.active),
            children: websiteChildren,
        },
        {
            name: 'Settings',
            icon: Settings,
            active: settingsChildren.some((item) => item.active),
            children: settingsChildren,
        },
    ];

    return { core, folders };
}
