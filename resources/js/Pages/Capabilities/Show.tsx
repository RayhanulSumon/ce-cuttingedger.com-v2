import React from 'react';
import {
    CapabilityVisualStudio,
} from '@/Components/Capabilities/CapabilityVisualStudio';
import { pathForCapability } from '@/Components/Capabilities/CapabilityShared';
import { AiFashionModelsShowcase } from '@/Components/Capabilities/AiFashionModelsShowcase';
import { VirtualTryOnFittingRoom } from '@/Components/Capabilities/VirtualTryOnFittingRoom';
import { SeoHead } from '@/Components/Common/SeoHead';
import { AiFashionModel } from '@/Components/Landing/AiFashionModels/twins';
import { Look } from '@/Components/Landing/TryOn/looks';
import { Capability } from '@/types/models';

interface CapabilityShowProps {
    capability: Capability;
    related: Capability[];
    aiFashionModels?: AiFashionModel[];
    tryOnLooks?: Look[];
}

/**
 * Every capability and sub-capability page renders a dedicated visual studio layout
 * while receiving only SEO and routing metadata from the backend API.
 */
export default function Show({ capability, related = [], aiFashionModels }: CapabilityShowProps) {
    const parent = (capability.parent as Capability | null) ?? null;
    const seoTitle = capability.meta_title || `${capability.title} | CuttingEdger`;
    const seoDescription = capability.meta_description || capability.subtitle;

    const breadcrumbs = [
        { name: 'Home', url: '/' },
        { name: 'Capabilities', url: '/capabilities' },
        ...(parent ? [{ name: parent.title, url: `/capabilities/${parent.slug}` }] : []),
        { name: capability.title, url: pathForCapability(capability, parent) },
    ];

    return (
        <>
            <SeoHead
                title={seoTitle}
                description={seoDescription}
                breadcrumbs={breadcrumbs}
                serviceSchema={{
                    name: capability.title,
                    description: seoDescription,
                    serviceType: capability.title,
                }}
            />

            {capability.slug === 'virtual-try-on' ? (
                <VirtualTryOnFittingRoom capability={capability} parent={parent} />
            ) : capability.slug === 'ai-fashion-models' ? (
                <AiFashionModelsShowcase capability={capability} parent={parent} aiFashionModels={aiFashionModels} />
            ) : (
                <CapabilityVisualStudio capability={capability} parent={parent} related={related} />
            )}
        </>
    );
}
