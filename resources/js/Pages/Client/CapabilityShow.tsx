import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
    Plus,
    SlidersHorizontal,
    Users,
} from 'lucide-react';
import { AiBgRemoveWorkspace } from '@/Components/Client/AiBgRemoveWorkspace';
import { AiJobItem } from '@/Components/Client/aiStudioApi';
import { BuyCreditsModal, CreditPack } from '@/Components/Client/BuyCreditsModal';
import { PortalAiFashionModelsCatalog } from '@/Components/Client/PortalAiFashionModelsCatalog';
import { SeoHead } from '@/Components/Common/SeoHead';
import {
    AiFashionModelAttributeItem,
    AiFashionModel,
} from '@/Components/Landing/AiFashionModels/twins';
import { Look } from '@/Components/Landing/TryOn/looks';
import { AiFashionModelOrderConfigurator } from '@/Components/Services/AiFashionModelOrderConfigurator';
import { TryOnOrderConfigurator } from '@/Components/Services/TryOnOrderConfigurator';
import { Button } from '@/Components/ui/button';
import { getClientLayout } from '@/Layouts/Client/ClientLayout';
import { PageProps } from '@/types';

interface ClientCapabilityShowProps {
    capability: {
        slug: 'background-removal' | 'ai-fashion-models' | 'virtual-try-on';
        title: string;
        subtitle: string;
    };
    creditPacks: CreditPack[];
    aiFashionModels?: AiFashionModel[];
    attributes?: AiFashionModelAttributeItem[];
    tryOnLooks?: Look[];
    initialJobs?: AiJobItem[];
    initialMode?: 'custom' | 'preset' | 'lifetime';
    initialTwinSlug?: string;
    initialReference?: string;
    initialLook?: string;
    initialModelImage?: string;
    rembgServerEnabled?: boolean;
    myBuiltModels?: Array<{
        url: string;
        order_number: string;
        service_name: string;
        label: string;
    }>;
}

export default function ClientCapabilityShow({
    capability,
    creditPacks = [],
    aiFashionModels = [],
    attributes = [],
    tryOnLooks = [],
    initialJobs = [],
    initialMode = 'custom',
    initialTwinSlug = '',
    initialReference = '',
    initialLook = '',
    initialModelImage = '',
    rembgServerEnabled = false,
    myBuiltModels = [],
}: ClientCapabilityShowProps) {
    const { auth } = usePage<PageProps>().props;
    const [creditBalance, setCreditBalance] = useState<number>(auth?.user?.credits_balance ?? 0);
    const [buyModalOpen, setBuyModalOpen] = useState(false);

    const [twinTab, setTwinTab] = useState<'customize' | 'catalog'>('customize');
    const [selectedCatalogTwin, setSelectedCatalogTwin] = useState<AiFashionModel | null>(null);

    useEffect(() => {
        setCreditBalance(auth?.user?.credits_balance ?? 0);
    }, [auth?.user?.credits_balance]);

    useEffect(() => {
        setTwinTab('customize');
        setSelectedCatalogTwin(null);
    }, [capability.slug]);

    return (
        <>
            <SeoHead
                title={`${capability.title} — Client Workspace`}
                description={capability.subtitle}
            />

            {/* Compact Single-Row Workspace Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                {capability.slug === 'ai-fashion-models' ? (
                    <div className="inline-flex rounded-xl border border-line bg-surface p-0.5 shadow-xs">
                        <button
                            type="button"
                            onClick={() => setTwinTab('customize')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                                twinTab === 'customize'
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Customize AI fashion model</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setTwinTab('catalog')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                                twinTab === 'catalog'
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            <Users className="h-3.5 w-3.5" />
                            <span>Browse Studio Twins</span>
                        </button>
                    </div>
                ) : (
                    <div>
                        <h1 className="font-display text-lg font-bold text-ink">{capability.title}</h1>
                        <p className="text-xs text-muted">{capability.subtitle}</p>
                    </div>
                )}

                {capability.slug !== 'background-removal' && (
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => setBuyModalOpen(true)}
                        className="cursor-pointer gap-1.5 bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Buy Credits</span>
                    </Button>
                )}
            </div>

            <div className="space-y-2.5">
                {capability.slug === 'background-removal' && (
                    <AiBgRemoveWorkspace rembgServerEnabled={rembgServerEnabled} />
                )}

                {capability.slug === 'ai-fashion-models' && (
                    twinTab === 'customize' ? (
                        <AiFashionModelOrderConfigurator
                            aiFashionModels={aiFashionModels}
                            attributes={attributes}
                            initialMode={initialMode}
                            initialTwinSlug={initialTwinSlug}
                            initialReference={initialReference}
                            externalSelectedTwin={selectedCatalogTwin}
                            onBuyCredits={() => setBuyModalOpen(true)}
                            embedded
                        />
                    ) : (
                        <PortalAiFashionModelsCatalog
                            aiFashionModels={aiFashionModels}
                            onCustomizeTwin={(twin) => {
                                setSelectedCatalogTwin(twin);
                                setTwinTab('customize');
                            }}
                        />
                    )
                )}

                {capability.slug === 'virtual-try-on' && (
                    <TryOnOrderConfigurator
                        tryOnLooks={tryOnLooks}
                        aiFashionModels={aiFashionModels}
                        myBuiltModels={myBuiltModels}
                        initialLook={initialLook}
                        initialModelImage={initialModelImage}
                        onBuyCredits={() => setBuyModalOpen(true)}
                        embedded
                    />
                )}
            </div>

            <BuyCreditsModal
                open={buyModalOpen}
                onOpenChange={setBuyModalOpen}
                packs={creditPacks}
                currentBalance={creditBalance}
            />
        </>
    );
}

ClientCapabilityShow.layout = getClientLayout;
