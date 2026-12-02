import React from 'react';
import { ImageCompressorWorkspace } from '@/Components/Client/Tools/ImageCompressorWorkspace';
import { ImageConverterWorkspace } from '@/Components/Client/Tools/ImageConverterWorkspace';
import { ImageResizerWorkspace } from '@/Components/Client/Tools/ImageResizerWorkspace';
import { PageHeader } from '@/Components/Common/PageHeader';
import { SeoHead } from '@/Components/Common/SeoHead';
import { getClientLayout } from '@/Layouts/Client/ClientLayout';

interface ClientToolShowProps {
    tool: {
        slug: 'image-resizer' | 'image-compressor' | 'image-converter';
        title: string;
        subtitle: string;
    };
}

export default function ClientToolShow({ tool }: ClientToolShowProps) {
    return (
        <>
            <SeoHead title={`${tool.title} — Useful Tools`} description={tool.subtitle} />

            <PageHeader title={tool.title} description={tool.subtitle} />

            {tool.slug === 'image-resizer' && <ImageResizerWorkspace />}
            {tool.slug === 'image-compressor' && <ImageCompressorWorkspace />}
            {tool.slug === 'image-converter' && <ImageConverterWorkspace />}
        </>
    );
}

ClientToolShow.layout = getClientLayout;
