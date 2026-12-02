import React, { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { AdminNotificationDropdown } from '@/Components/Admin/AdminNotificationDropdown';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/Components/ui/sidebar';
import { Toaster, toast } from '@/Components/ui/sonner';
import { TooltipProvider } from '@/Components/ui/tooltip';
import { AdminSidebar } from './AdminSidebar';
import { AdminBadges, buildAdminNav } from './navigation';

interface AdminLayoutProps {
    children: React.ReactNode;
    title?: string;
}

interface AdminSharedProps {
    auth: { user: { name: string; email: string; role: string } | null };
    flash: { success?: string; error?: string };
    admin_badges?: AdminBadges;
    [key: string]: unknown;
}

export function AdminLayout({ children, title }: AdminLayoutProps) {
    const { url, props } = usePage<AdminSharedProps>();
    const { auth, flash, admin_badges } = props;
    const user = auth?.user ?? null;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const nav = buildAdminNav(url, admin_badges, user?.role === 'super_admin');

    return (
        <TooltipProvider>
            <SidebarProvider defaultOpen={true}>
                <div className="flex min-h-screen w-full bg-page text-ink antialiased">
                    <AdminSidebar url={url} nav={nav} user={user} />

                    <SidebarInset className="flex min-w-0 flex-1 flex-col bg-page text-ink">
                        <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-2 border-b border-line bg-surface/95 px-4 backdrop-blur-md sm:px-6">
                            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                                <SidebarTrigger className="shrink-0 text-subtle hover:bg-surface-2 hover:text-ink" />
                                <div className="h-4 w-px shrink-0 bg-line" />
                                <span className="truncate text-sm font-bold text-ink">{title || 'Dashboard'}</span>
                            </div>
                            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="View Website"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink sm:px-3"
                                >
                                    <span className="hidden sm:inline">View Website</span>
                                    <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                                <AdminNotificationDropdown />
                            </div>
                        </header>

                        <Toaster />

                        <div className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
                    </SidebarInset>
                </div>
            </SidebarProvider>
        </TooltipProvider>
    );
}
