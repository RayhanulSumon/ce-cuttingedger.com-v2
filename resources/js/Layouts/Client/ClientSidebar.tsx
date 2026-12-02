import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronDown, Coins, Layers, LayoutDashboard, Wrench } from 'lucide-react';
import { ClientUserMenu } from '@/Components/Client/ClientUserMenu';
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
import { CAPABILITY_SERVICES, PrimaryNavItem, USEFUL_TOOLS } from './navigation';

interface ClientSidebarProps {
    pathname: string;
    url: string;
    primaryNav: PrimaryNavItem[];
    availableCredits: number;
    user: { name?: string | null; email?: string | null; company?: string | null; avatar?: string | null } | null;
}

const ACTIVE_ITEM = 'bg-primary font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover hover:text-primary-foreground';
const IDLE_ITEM = 'font-medium text-muted hover:bg-surface-2 hover:text-ink';

/** Client portal sidebar: brand, overview, capabilities group, primary links and account footer. */
export function ClientSidebar({ pathname, url, primaryNav, availableCredits, user }: ClientSidebarProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const isCapabilitiesActive = CAPABILITY_SERVICES.some((service) => pathname === service.href);
    const isToolsActive = USEFUL_TOOLS.some((tool) => pathname === tool.href);
    const [capabilitiesOpen, setCapabilitiesOpen] = useState<boolean>(true);
    const [toolsOpen, setToolsOpen] = useState<boolean>(true);
    const isOverview = pathname === '/portal';

    useEffect(() => {
        if (isCapabilitiesActive) {
            setCapabilitiesOpen(true);
        }
    }, [isCapabilitiesActive]);

    useEffect(() => {
        if (isToolsActive) {
            setToolsOpen(true);
        }
    }, [isToolsActive]);

    useLayoutEffect(() => {
        const saved = sessionStorage.getItem('client_sidebar_scroll');
        if (saved && contentRef.current) {
            contentRef.current.scrollTop = parseInt(saved, 10);
        }
    }, [url]);

    return (
        <Sidebar className="border-r border-line bg-surface text-ink">
            <SidebarHeader className="border-b border-line bg-surface px-5 py-4">
                <a
                    href="/"
                    className="group flex w-full cursor-pointer items-center gap-2.5 text-left"
                    title="Go to CuttingEdger Home"
                >
                    <img src="/images/ce/ce_icon.png" alt="CuttingEdger" className="h-7 w-7 shrink-0 object-contain" />
                    <div className="group-data-[collapsible=icon]:hidden">
                        <span className="block text-sm font-extrabold leading-none tracking-tight text-ink transition-colors group-hover:text-primary">
                            CuttingEdger
                        </span>
                        <span className="mt-0.5 block text-2xs font-medium text-subtle">Client Workspace</span>
                    </div>
                </a>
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

                        <SidebarMenuItem>
                            <button
                                type="button"
                                onClick={() => setToolsOpen((open) => !open)}
                                aria-expanded={toolsOpen}
                                className={cn(
                                    'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors',
                                    isToolsActive
                                        ? 'bg-primary-soft font-semibold text-primary-ink'
                                        : 'text-muted hover:bg-surface-2 hover:text-ink'
                                )}
                            >
                                <Wrench className={cn('h-4 w-4 shrink-0', isToolsActive ? 'text-primary' : 'text-faint')} />
                                <span className="flex-1 truncate text-left">Useful Tools</span>
                                <ChevronDown
                                    className={cn('h-3.5 w-3.5 text-faint transition-transform duration-200', toolsOpen && 'rotate-180')}
                                />
                            </button>

                            {toolsOpen && (
                                <div className="ml-4 mt-1 space-y-0.5 border-l border-line pl-3">
                                    {USEFUL_TOOLS.map((tool) => {
                                        const ToolIcon = tool.icon;
                                        const isActive = pathname === tool.href;
                                        return (
                                            <Link
                                                key={tool.href}
                                                href={tool.href}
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
                                                <ToolIcon
                                                    className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-primary-foreground' : 'text-faint')}
                                                />
                                                <span className="flex-1 truncate">{tool.name}</span>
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

            <SidebarFooter className="space-y-2 border-t border-line bg-surface-2 p-3">
                <Link
                    href="/portal/credits"
                    preserveScroll
                    prefetch
                    className="group flex items-center justify-between gap-2 rounded-xl border border-primary/20 bg-surface px-3 py-2.5 shadow-2xs transition-colors hover:border-primary/40 hover:bg-primary-soft/40 group-data-[collapsible=icon]:hidden"
                >
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                            <Coins className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 leading-tight">
                            <span className="block text-2xs font-medium text-subtle">Available Credits</span>
                            <span className="block truncate text-sm font-extrabold tabular-nums text-ink">
                                {availableCredits.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-faint transition-colors group-hover:text-primary" />
                </Link>

                <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                    <ClientUserMenu user={user} availableCredits={availableCredits} />
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
