import { Project } from '@/types/models';
import { orderUrl } from '../shared';
import { LaneConfig, Photo, Tile } from './types';

export const PHOTOS = [
    '/images/portfolio/portfolio-1.webp',
    '/images/portfolio/portfolio-2.webp',
    '/images/portfolio/portfolio-3.webp',
    '/images/portfolio/portfolio-4.webp',
];

export const FALLBACK_PHOTO_COPY = {
    label: 'Portfolio',
    title: 'Selected work',
    description: 'A look at the catalogs, campaigns and AI fashion models we deliver for fashion and e-commerce brands.',
    actions: [{ label: 'View case studies', href: '/case-studies' }],
};

export const COLORED_TILES = [
    {
        bg: 'var(--color-primary)',
        fg: 'var(--color-primary-foreground)',
        label: 'AI',
        title: 'Virtual try-on',
        description: 'Show every garment on a model without a shoot. Six styled looks, shoppable piece by piece.',
        actions: [{ label: 'Start a try-on order', href: orderUrl('virtual-try-on') }],
    },
    {
        bg: 'var(--color-secondary)',
        fg: 'var(--color-secondary-foreground)',
        label: '2D',
        title: 'Digital twins',
        description: 'Photoreal AI AI fashion models and studio models, ready for any pose, colour or setting.',
        actions: [
            { label: 'Browse AI fashion models', href: '/capabilities/2d/ai-fashion-models' },
            { label: 'Order a custom model', href: orderUrl('ai-fashion-models') },
        ],
    },
    {
        bg: 'var(--color-surface)',
        fg: 'var(--color-ink)',
        label: '2D',
        title: 'Retouching',
        description: 'Clean, consistent retouching for apparel, jewelry and products, delivered within 24 hours.',
        actions: [
            { label: 'Explore capabilities', href: '/capabilities' },
            { label: 'Order retouching', href: orderUrl('retouching') },
        ],
    },
    {
        bg: 'var(--color-surface-3)',
        fg: 'var(--color-ink)',
        label: 'DTP',
        title: 'Catalog layout',
        description: 'Multilingual catalog formatting, raster-to-vector conversion and prepress, from one workflow.',
        actions: [{ label: 'Explore capabilities', href: '/capabilities' }],
    },
    {
        bg: 'var(--color-ink-2)',
        fg: 'var(--color-surface)',
        label: 'Video',
        title: 'Motion cut-downs',
        description: 'Short-form video cut-downs built from the same source files as your stills.',
        actions: [{ label: 'Explore capabilities', href: '/capabilities' }],
    },
];

export const LANE_CONFIGS: readonly LaneConfig[] = [
    { direction: -1, speedPxPerSec: 38, seedFraction: 0.15, staggerDelay: 0.08 },
    { direction: 1, speedPxPerSec: 44, seedFraction: 0.55, staggerDelay: 0.16 },
    { direction: -1, speedPxPerSec: 41, seedFraction: 0.35, staggerDelay: 0.24 },
];

export const ENTRANCE_RAMP_MS = 850;

export const LANE_MASK_CLASS =
    '[mask-image:linear-gradient(to_bottom,transparent_0%,black_9%,black_91%,transparent_100%)]';

/** Builds the three scrolling columns: photos and solid tiles alternate. */
export function buildColumns(photos: Photo[]): Tile[][] {
    const photo = (n: number): Tile => {
        const item = photos[n % photos.length];
        return { id: `photo-${n}`, kind: 'photo', ...item };
    };
    const color = (n: number): Tile => ({
        id: `color-${n}`,
        kind: 'color',
        ...COLORED_TILES[n % COLORED_TILES.length],
    });

    return [
        [photo(0), color(2), color(4), photo(1), color(1)],
        [color(1), photo(2), color(3), color(0), photo(3)],
        [color(2), photo(1), color(0), photo(0), color(3)],
    ];
}

export function buildShowcaseColumns(projects: Project[]): Tile[][] {
    const fromProjects: Photo[] = projects
        .filter((project) => project.cover_image)
        .map((project) => ({
            image: project.cover_image,
            label: project.category?.name ?? 'Case study',
            title: project.title,
            description: project.summary,
            actions: [
                { label: 'View case study', href: `/case-studies/${project.slug}` },
                { label: 'Order something similar', href: orderUrl('retouching', project.title) },
            ],
        }));
    const fallback: Photo[] = PHOTOS.map((image) => ({ image, ...FALLBACK_PHOTO_COPY }));

    return buildColumns(fromProjects.length >= 2 ? [...fromProjects, ...fallback] : fallback);
}
