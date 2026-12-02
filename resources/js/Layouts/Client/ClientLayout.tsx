import React, { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { Toaster, toast } from '@/Components/ui/sonner';
import { SidebarInset, SidebarProvider } from '@/Components/ui/sidebar';
import { TooltipProvider } from '@/Components/ui/tooltip';
import { PageProps } from '@/types';
import { ClientSidebar } from './ClientSidebar';
import { ClientTopbar } from './ClientTopbar';
import { PAGE_TITLES, buildPrimaryNav } from './navigation';

interface ClientLayoutProps {
    children: React.ReactNode;
    title?: string;
}

/** Persistent workspace shell shared across all Client Portal Inertia pages. */
export function ClientLayout({ children, title }: ClientLayoutProps) {
    const { url, props } = usePage<PageProps>();
    const { auth, flash, client_badges } = props;
    const user = auth?.user ?? null;
    const pathname = url.split('?')[0];

    const activeTitle = title || PAGE_TITLES[pathname] || 'Overview';
    const availableCredits = client_badges?.available_credits ?? user?.credits_balance ?? 0;
    const ordersCount = client_badges?.orders_count ?? 0;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success, { id: 'portal-flash-success' });
        }
        if (flash?.error) {
            toast.error(flash.error, { id: 'portal-flash-error' });
        }
    }, [flash?.success, flash?.error]);

    // Prefetch remaining portal page bundles in idle time so the first click is instantaneous
    useEffect(() => {
        const schedule =
            typeof window !== 'undefined' && 'requestIdleCallback' in window
                ? window.requestIdleCallback
                : (cb: () => void) => setTimeout(cb, 120);

        schedule(() => {
            if (!pathname.startsWith('/portal/capabilities')) import('@/Pages/Client/CapabilityShow');
            if (pathname !== '/portal/orders') import('@/Pages/Client/Orders');
            if (pathname !== '/portal/credits') import('@/Pages/Client/Credits');
            if (pathname !== '/portal/settings') import('@/Pages/Client/Settings');
            if (pathname !== '/portal') import('@/Pages/Client/Dashboard');
        });
    }, [pathname]);

    return (
        <TooltipProvider>
            <SidebarProvider defaultOpen={true}>
                <div className="flex min-h-screen w-full bg-page text-ink antialiased">
                    <ClientSidebar
                        pathname={pathname}
                        url={url}
                        primaryNav={buildPrimaryNav(pathname, ordersCount, availableCredits)}
                        user={user}
                    />

                    <SidebarInset className="flex min-w-0 flex-1 flex-col bg-page text-ink">
                        <ClientTopbar title={activeTitle} availableCredits={availableCredits} user={user} />
                        <Toaster />
                        <div className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
                    </SidebarInset>
                </div>
            </SidebarProvider>
        </TooltipProvider>
    );
}

/** Persistent layout wrapper ensuring the client portal shell never unmounts between tab visits. */
export const getClientLayout = (page: React.ReactNode) => <ClientLayout>{page}</ClientLayout>;
