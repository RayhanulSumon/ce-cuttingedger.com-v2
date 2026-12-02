import { ServiceSlide, SocialLinkItem } from './types';

export const FALLBACK_SERVICE_IMAGES = [
    '/images/portfolio/portfolio-1.webp',
    '/images/portfolio/portfolio-2.webp',
    '/images/portfolio/portfolio-3.webp',
    '/images/portfolio/portfolio-4.webp',
];

export const DEFAULT_SOCIALS: SocialLinkItem[] = [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/cutting-edger/' },
    { name: 'Instagram', url: 'https://www.instagram.com/cuttingedgerinc/' },
    { name: 'YouTube', url: 'https://www.youtube.com/channel/UCJS-gaoOogk-552jQfRYPBQ' },
    { name: 'X', url: 'https://x.com/cutting_edger' },
    { name: 'Behance', url: 'https://www.behance.net/3dartist7/' },
    { name: 'Pinterest', url: 'https://www.pinterest.com/CuttingEdgerTeam2019/' },
];

export const FALLBACK_SERVICES: ServiceSlide[] = [
    {
        id: 'fallback-2d',
        tag: '2D Studio',
        title: '2D Retouching & Post-Production',
        subtitle: 'Clean, consistent product and model imagery edited by hand and verified twice.',
        href: '/capabilities/2d',
        image: '/images/portfolio/portfolio-1.jpg',
    },
    {
        id: 'fallback-3d',
        tag: '3D & CGI',
        title: '3D Modeling & Virtual Staging',
        subtitle: 'Photorealistic product renders, lookbooks, and architectural scenes at scale.',
        href: '/capabilities/3d',
        image: '/images/portfolio/portfolio-2.jpg',
    },
    {
        id: 'fallback-dtp',
        tag: 'DTP & Layout',
        title: 'Desktop Publishing & Catalogs',
        subtitle: 'Print-ready lookbooks, packaging artwork, and automated multi-language layouts.',
        href: '/capabilities/dtp',
        image: '/images/portfolio/portfolio-3.jpg',
    },
    {
        id: 'fallback-video',
        tag: 'Video',
        title: 'Video Editing & Motion',
        subtitle: 'High-impact e-commerce video reels, color grading, and campaign cutdowns.',
        href: '/capabilities/video',
        image: '/images/portfolio/portfolio-4.jpg',
    },
];
