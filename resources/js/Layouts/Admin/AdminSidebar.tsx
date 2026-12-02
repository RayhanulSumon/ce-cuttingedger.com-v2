import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronDown, LogOut } from 'lucide-react';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/Components/ui/sidebar';
import { cn } from '@/lib/utils';
import { AdminNav } from './navigation';

interface AdminSidebarProps {
    url: string;
    nav: AdminNav;
    user: { name: string; email: string } | null;
}

/** Admin sidebar: brand, core links, collapsible folders (auto-open on active route) and account footer. */
export function AdminSidebar({ url, nav, user }: AdminSidebarProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const activeFolders = nav.folders.filter((folder) => folder.active).map((folder) => folder.name);
    const activeKey = activeFolders.join('|');

    const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() =>
        Object.fromEntries(nav.folders.map((folder) => [folder.name, folder.active]))
    );

    useEffect(() => {
        if (activeKey) {
            setOpenMenus((prev) => ({
                ...prev,
                ...Object.fromEntries(activeKey.split('|').map((name) => [name, true])),
            }));
        }
    }, [activeKey]);

    useLayoutEffect(() => {
        const saved = sessionStorage.getItem('admin_sidebar_scroll');
        if (saved && contentRef.current) {
            contentRef.current.scrollTop = parseInt(saved, 10);
        }
    }, [url]);

    return (
        <Sidebar className="border-r border-line bg-surface text-ink">
            <SidebarHeader className="border-b border-line bg-surface px-5 py-4">
                <Link href="/admin" className="group flex cursor-pointer items-center gap-2.5">
                    <img src="/images/ce/ce_icon.png" alt="CuttingEdger" className="h-7 w-7 shrink-0 object-contain" />
                    <div className="group-data-[collapsible=icon]:hidden">
                        <span className="block text-sm font-extrabold leading-none tracking-tight text-ink">
                            CuttingEdger
                        </span>
                        <span className="mt-0.5 block text-2xs font-medium text-subtle">Admin Workspace</span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent
                ref={contentRef}
                onScroll={(e) => sessionStorage.setItem('admin_sidebar_scroll', String(e.currentTarget.scrollTop))}
                className="space-y-1 bg-surface px-3 py-3"
            >
                <SidebarMenu className="space-y-0.5">
                    {nav.core.map((item) => {
                        const Icon = item.icon;
                        return (
                            <SidebarMenuItem key={item.href}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={item.active}
                                    tooltip={item.name}
                                    className={cn(
                                        'rounded-xl px-2.5 py-2 text-sm transition-all',
                                        item.active
                                            ? 'bg-primary font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover hover:text-primary-foreground'
                                            : 'font-medium text-muted hover:bg-surface-2 hover:text-ink'
                                    )}
                                >
                                    <Link href={item.href} preserveScroll className="flex w-full items-center gap-2.5">
                                        <Icon className={cn('h-4 w-4 shrink-0', item.active ? 'text-primary-foreground' : 'text-faint')} />
                                        <span className="flex-1 truncate">{item.name}</span>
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

                <div className="my-2 border-t border-line" />

                <SidebarMenu className="space-y-0.5">
                    {nav.folders.map((folder) => {
                        const Icon = folder.icon;
                        const isOpen = Boolean(openMenus[folder.name]);
                        return (
                            <SidebarMenuItem key={folder.name}>
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenMenus((prev) => ({ ...prev, [folder.name]: !prev[folder.name] }))}
                                    className={cn(
                                        'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors',
                                        folder.active
                                            ? 'bg-primary-soft font-semibold text-primary-ink'
                                            : 'text-muted hover:bg-surface-2 hover:text-ink'
                                    )}
                                >
                                    <Icon className={cn('h-4 w-4 shrink-0', folder.active ? 'text-primary' : 'text-faint')} />
                                    <span className="flex-1 truncate text-left">{folder.name}</span>
                                    {folder.badge && (
                                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft px-1.5 text-2xs font-bold text-primary-ink">
                                            {folder.badge}
                                        </span>
                                    )}
                                    <ChevronDown
                                        className={cn('h-3.5 w-3.5 text-faint transition-transform duration-200', isOpen && 'rotate-180')}
                                    />
                                </button>

                                {isOpen && (
                                    <div className="ml-4 mt-1 space-y-0.5 border-l border-line pl-3">
                                        {folder.children.map((sub) => {
                                            const SubIcon = sub.icon;
                                            return (
                                                <Link
                                                    key={sub.href}
                                                    href={sub.href}
                                                    preserveScroll
                                                    className={cn(
                                                        'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors',
                                                        sub.active
                                                            ? 'bg-primary font-semibold text-primary-foreground shadow-xs'
                                                            : 'text-muted hover:bg-surface-2 hover:text-ink'
                                                    )}
                                                >
                                                    <SubIcon className={cn('h-3.5 w-3.5 shrink-0', sub.active ? 'text-primary-foreground' : 'text-faint')} />
                                                    <span className="flex-1 truncate">{sub.name}</span>
                                                    {sub.badge && (
                                                        <span
                                                            className={cn(
                                                                'flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1.5 text-2xs font-bold',
                                                                sub.active ? 'bg-surface text-primary-ink' : 'bg-primary-soft text-primary-ink'
                                                            )}
                                                        >
                                                            {sub.badge}
                                                        </span>
                                                    )}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarContent>

            <SidebarFooter className="border-t border-line bg-surface-2 p-3.5">
                <div className="flex min-w-0 items-center justify-between gap-2 group-data-[collapsible=icon]:hidden">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-ink">
                            {(user?.name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-xs font-bold text-ink">{user?.name || 'Admin'}</span>
                            <span className="truncate text-2xs text-subtle">{user?.email}</span>
                        </div>
                    </div>
                    <Link
                        href="/admin/logout"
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
