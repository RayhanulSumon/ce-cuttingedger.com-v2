import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronDown, Layers, LayoutDashboard, LogOut } from 'lucide-react';
import { ClientAvatar } from '@/Components/Client/ClientAvatar';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/Components/ui/sidebar';
import { cn } from '@/lib/utils';
import { CAPABILITY_SERVICES, PrimaryNavItem } from './navigation';

interface ClientSidebarProps {
    pathname: string;
    url: string;
    primaryNav: PrimaryNavItem[];
    user: { name?: string | null; email?: string | null; company?: string | null; avatar?: string | null } | null;
}

const ACTIVE_ITEM = 'bg-primary font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover hover:text-primary-foreground';
const IDLE_ITEM = 'font-medium text-muted hover:bg-surface-2 hover:text-ink';

/** Client portal sidebar: brand, overview, capabilities group, primary links and account footer. */
export function ClientSidebar({ pathname, url, primaryNav, user }: ClientSidebarProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const isCapabilitiesActive = pathname.startsWith('/portal/capabilities');
    const [capabilitiesOpen, setCapabilitiesOpen] = useState<boolean>(true);
    const isOverview = pathname === '/portal';

    useEffect(() => {
        if (isCapabilitiesActive) {
            setCapabilitiesOpen(true);
        }
    }, [isCapabilitiesActive]);

    useLayoutEffect(() => {
        const saved = sessionStorage.getItem('client_sidebar_scroll');
        if (saved && contentRef.current) {
            contentRef.current.scrollTop = parseInt(saved, 10);
        }
    }, [url]);

    return (
        <Sidebar className="border-r border-line bg-surface text-ink">
            <SidebarHeader className="border-b border-line bg-surface px-5 py-4">
                <Link
                    href="/portal"
                    preserveScroll
                    prefetch
                    className="group flex w-full cursor-pointer items-center gap-2.5 text-left"
                >
                    <img src="/images/ce/ce_icon.png" alt="CuttingEdger" className="h-7 w-7 shrink-0 object-contain" />
                    <div className="group-data-[collapsible=icon]:hidden">
                        <span className="block text-sm font-extrabold leading-none tracking-tight text-ink">
                            CuttingEdger
                        </span>
                        <span className="mt-0.5 block text-2xs font-medium text-subtle">Client Workspace</span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent
                ref={contentRef}
                onScroll={(e) => sessionStorage.setItem('client_sidebar_scroll', String(e.currentTarget.scrollTop))}
                className="bg-surface px-3 py-4"
            >
                <SidebarGroup className="p-0">
                    <SidebarMenu className="space-y-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={isOverview}
                                tooltip="Overview"
                                className={cn(
                                    'cursor-pointer rounded-xl px-2.5 py-2 text-sm transition-all',
                                    isOverview ? ACTIVE_ITEM : IDLE_ITEM
                                )}
                            >
                                <Link href="/portal" preserveScroll prefetch cacheFor="1m" className="flex w-full items-center gap-2.5">
                                    <LayoutDashboard
                                        className={cn('h-4 w-4 shrink-0', isOverview ? 'text-primary-foreground' : 'text-faint')}
                                    />
                                    <span className="flex-1 truncate text-left">Overview</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <button
                                type="button"
                                onClick={() => setCapabilitiesOpen((open) => !open)}
                                aria-expanded={capabilitiesOpen}
                                className={cn(
                                    'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors',
                                    isCapabilitiesActive
                                        ? 'bg-primary-soft font-semibold text-primary-ink'
                                        : 'text-muted hover:bg-surface-2 hover:text-ink'
                                )}
                            >
                                <Layers className={cn('h-4 w-4 shrink-0', isCapabilitiesActive ? 'text-primary' : 'text-faint')} />
                                <span className="flex-1 truncate text-left">Capabilities</span>
                                <ChevronDown
                                    className={cn('h-3.5 w-3.5 text-faint transition-transform duration-200', capabilitiesOpen && 'rotate-180')}
                                />
                            </button>

                            {capabilitiesOpen && (
                                <div className="ml-4 mt-1 space-y-0.5 border-l border-line pl-3">
                                    {CAPABILITY_SERVICES.map((service) => {
                                        const ServiceIcon = service.icon;
                                        const isActive = pathname === service.href;
                                        return (
                                            <Link
                                                key={service.href}
                                                href={service.href}
                                                preserveScroll
                                                prefetch
                                                cacheFor="1m"
                                                className={cn(
                                                    'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors',
                                                    isActive
                                                        ? 'bg-primary font-semibold text-primary-foreground shadow-xs'
                                                        : 'text-muted hover:bg-surface-2 hover:text-ink'
                                                )}
                                            >
                                                <ServiceIcon
                                                    className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-primary-foreground' : 'text-faint')}
                                                />
                                                <span className="flex-1 truncate">{service.name}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </SidebarMenuItem>

                        <div className="my-2 border-t border-line" />

                        {primaryNav.map((item) => {
                            const Icon = item.icon;
                            return (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={item.active}
                                        tooltip={item.name}
                                        className={cn(
                                            'cursor-pointer rounded-xl px-2.5 py-2 text-sm transition-all',
                                            item.active ? ACTIVE_ITEM : IDLE_ITEM
                                        )}
                                    >
                                        <Link href={item.href} preserveScroll prefetch cacheFor="1m" className="flex w-full items-center gap-2.5">
                                            <Icon className={cn('h-4 w-4 shrink-0', item.active ? 'text-primary-foreground' : 'text-faint')} />
                                            <span className="flex-1 truncate text-left">{item.name}</span>
                                            {item.badge && (
                                                <span
                                                    className={cn(
                                                        'flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-2xs font-bold tracking-tight',
                                                        item.active ? 'bg-surface text-primary-ink' : 'bg-primary-soft text-primary-ink'
                                                    )}
                                                >
                                                    {item.badge}
                                                </span>
                                            )}
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-line bg-surface-2 p-3.5">
                <div className="flex min-w-0 items-center justify-between gap-2 group-data-[collapsible=icon]:hidden">
                    <Link
                        href="/portal/settings"
                        preserveScroll
                        prefetch
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl p-1 text-left transition-colors hover:bg-surface-3"
                    >
                        <ClientAvatar src={user?.avatar} name={user?.name} size="sm" />
                        <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-xs font-bold text-ink">{user?.name || 'Client'}</span>
                            <span className="truncate text-2xs text-subtle">{user?.company || user?.email}</span>
                        </div>
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        title="Sign Out"
                        aria-label="Sign Out"
                        className="shrink-0 cursor-pointer rounded-lg p-2 text-faint transition-colors hover:bg-danger-soft hover:text-danger"
                    >
                        <LogOut className="h-4 w-4" />
                    </Link>
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
