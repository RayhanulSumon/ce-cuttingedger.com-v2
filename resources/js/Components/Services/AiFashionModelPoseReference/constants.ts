import type { PoseCategory, PoseMeta } from './types';

export const DEFAULT_POSES = ['Front', 'Side', 'Close-Up', 'Back', 'Detail'] as const;

export const CREDITS_PER_POSE = 5;

export function getPoseShotCount(
    poses: readonly string[],
    poseFiles?: Record<string, File[]>
): number {
    return poses.reduce((sum, pose) => {
        const count = poseFiles?.[pose]?.length ?? 0;
        return sum + Math.max(1, count);
    }, 0);
}

export function getPoseCreditCost(
    poses: readonly string[],
    poseFiles?: Record<string, File[]>
): number {
    return getPoseShotCount(poses, poseFiles) * CREDITS_PER_POSE;
}

export const ADDITIONAL_POSES = [
    '3/4 Angle',
    'Hands on Hips',
    'Full Profile',
    'Waist-Up',
    'Lower Body',
    'Editorial Lean',
    'Seated',
    'Over-the-Shoulder',
    'Back 3/4',
    'Studio Portrait',
    'Dynamic Motion',
] as const;

export const ALL_POSES: readonly string[] = [...DEFAULT_POSES, ...ADDITIONAL_POSES];

export const POSE_CATEGORIES: PoseCategory[] = [
    {
        name: 'E-Commerce Catalog',
        icon: 'catalog',
        poses: ['3/4 Angle', 'Hands on Hips', 'Full Profile', 'Waist-Up', 'Lower Body'],
    },
    {
        name: 'Editorial & Lookbook',
        icon: 'editorial',
        poses: ['Editorial Lean', 'Seated', 'Over-the-Shoulder', 'Back 3/4'],
    },
    {
        name: 'Detail & Beauty',
        icon: 'detail',
        poses: ['Studio Portrait', 'Dynamic Motion'],
    },
];

export const POSE_METADATA: Record<string, PoseMeta> = {
    Front: {
        shortName: 'Front',
        title: 'Front View (0°)',
        subtitle: 'Hero Full-Body',
        angleBadge: '0° Frontal',
        description:
            'Direct eye-level frontal perspective. Symmetrical posture capturing full silhouette, length, and garment fit. Essential primary hero shot for e-commerce listings.',
        lens: '85mm f/2.0 Studio Prime',
        bestFor: 'E-commerce hero & catalog lead image',
        imagePath: '/images/poses/front.jpg',
    },
    Side: {
        shortName: 'Side',
        title: 'Side Profile (45°)',
        subtitle: '3/4 Semi-Turn',
        angleBadge: '45° Profile',
        description:
            'Three-quarter angled posture. Displays side seam drape, sleeve shape, shoulder contour, and garment depth without obscuring front design.',
        lens: '70mm f/2.8 Soft Key',
        bestFor: 'Catalog secondary shot & jacket profiles',
        imagePath: '/images/poses/side.jpg',
    },
    'Close-Up': {
        shortName: 'Close-Up',
        title: 'Close-Up Portrait',
        subtitle: 'Bust & Neckline',
        angleBadge: 'Portrait Crop',
        description:
            'Head-to-chest portrait crop. Highlights facial likeness, makeup styling, collar lapels, necklace accents, and neckline tailoring.',
        lens: '105mm f/2.8 Macro Portrait',
        bestFor: 'Beauty campaigns, eyewear & accessories',
        imagePath: '/images/poses/close-up.jpg',
    },
    Back: {
        shortName: 'Back',
        title: 'Back View (180°)',
        subtitle: 'Rear Silhouette',
        angleBadge: '180° Rear View',
        description:
            'Direct rear camera perspective. Showcases back design elements, hood drape, yoke seams, rear pockets, and hemlines.',
        lens: '85mm f/2.0 Studio Strobe',
        bestFor: 'Rear apparel details & back graphics',
        imagePath: '/images/poses/back.jpg',
    },
    Detail: {
        shortName: 'Detail',
        title: 'Garment Detail',
        subtitle: 'Mid-Torso Macro',
        angleBadge: 'Macro Detail',
        description:
            'Close-up mid-body crop. Showcases luxury fabric weave texture, zipper hardware, button stitching, and tailoring craftsmanship.',
        lens: '90mm f/4.0 Studio Strobe',
        bestFor: 'Fabric luxury zoom & craftsmanship',
        imagePath: '/images/poses/detail.jpg',
    },
    '3/4 Angle': {
        shortName: '3/4 Angle',
        title: 'Three-Quarter Angle',
        subtitle: '45° Off-Axis',
        angleBadge: '45° Semi-Turn',
        description:
            'Turned posture popular for streetwear and outerwear to display sleeve graphics, side panels, and outer pockets.',
        lens: '70mm f/2.8 Prime',
        bestFor: 'Outerwear & streetwear lookbooks',
        imagePath: '/images/poses/side.jpg',
    },
    'Hands on Hips': {
        shortName: 'Hands on Hips',
        title: 'Confident Power Stance',
        subtitle: 'Power Stance',
        angleBadge: 'Power Stance',
        description:
            'Authoritative front stance with hands placed at waistline, drawing focus to waistbands, cuffs, and belt details.',
        lens: '85mm f/2.0 Studio',
        bestFor: 'Activewear & contemporary suits',
        imagePath: '/images/poses/front.jpg',
    },
    'Full Profile': {
        shortName: 'Full Profile',
        title: '90° Pure Profile',
        subtitle: '90° True Side',
        angleBadge: '90° Profile',
        description:
            'Exact 90-degree side profile shot. Cleanly showcases trouser fit, shoe profiles, side seams, and silhouette projection.',
        lens: '105mm f/2.8 Studio',
        bestFor: 'Tailored trousers & footwear silhouette',
        imagePath: '/images/poses/side.jpg',
    },
    'Waist-Up': {
        shortName: 'Waist-Up',
        title: 'Waist-Up Catalog Crop',
        subtitle: 'Tops & Shirts',
        angleBadge: 'Waist-Up Crop',
        description:
            'Framing from head to waist. Designed for shirts, knitwear, blazers, and jewelry where upper-body fit is the focus.',
        lens: '85mm f/2.4 Studio',
        bestFor: 'Tops, shirts, blazers & knitwear',
        imagePath: '/images/poses/front.jpg',
    },
    'Lower Body': {
        shortName: 'Lower Body',
        title: 'Lower Body & Footwear',
        subtitle: 'Trousers & Shoes',
        angleBadge: 'Waist-to-Toe',
        description:
            'Framing from waist down to footwear. Showcases denim washes, trouser drape, skirt hems, and footwear styling.',
        lens: '70mm f/2.8 Studio',
        bestFor: 'Denim, trousers, skirts & footwear',
        imagePath: '/images/poses/side.jpg',
    },
    'Editorial Lean': {
        shortName: 'Editorial Lean',
        title: 'Relaxed Studio Lean',
        subtitle: 'Relaxed Stance',
        angleBadge: 'Editorial Lean',
        description:
            'Casual pose with weight shifted to back foot, evoking contemporary high-end luxury catalog styling.',
        lens: '70mm f/2.0 Soft',
        bestFor: 'Minimalist luxury collections',
        imagePath: '/images/poses/side.jpg',
    },
    Seated: {
        shortName: 'Seated',
        title: 'Relaxed Studio Seated',
        subtitle: 'Studio Chair',
        angleBadge: 'Studio Seated',
        description:
            'Editorial seated posture showing how garments crease, stretch, and sit in relaxed everyday wear.',
        lens: '85mm f/2.4 Key Light',
        bestFor: 'Casual tailoring & loungewear',
        imagePath: '/images/poses/side.jpg',
    },
    'Over-the-Shoulder': {
        shortName: 'Over-the-Shoulder',
        title: 'Rear Turned Glance',
        subtitle: 'Glance Back',
        angleBadge: 'Over-Shoulder',
        description:
            'Model facing away from camera while looking back over the shoulder. Ideal for back interest with facial identity.',
        lens: '85mm f/1.8 Soft Portrait',
        bestFor: 'Backless apparel, hoods & necklines',
        imagePath: '/images/poses/back.jpg',
    },
    'Back 3/4': {
        shortName: 'Back 3/4',
        title: 'Back Three-Quarter',
        subtitle: 'Rear 45° Angle',
        angleBadge: 'Rear 3/4',
        description:
            'Turned three-quarter rear perspective showing shoulder blades, side seam curvature, and rear pockets together.',
        lens: '85mm f/2.8 Strobe',
        bestFor: 'Hoodies, jackets & backpacks',
        imagePath: '/images/poses/back.jpg',
    },
    'Studio Portrait': {
        shortName: 'Studio Portrait',
        title: 'Beauty Headshot',
        subtitle: 'Head & Shoulders',
        angleBadge: 'Beauty Headshot',
        description:
            'Tight studio beauty lighting focusing strictly on facial likeness, ear jewelry, collars, and makeup tone.',
        lens: '135mm f/2.0 Bokeh',
        bestFor: 'Beauty, sunglasses & high jewelry',
        imagePath: '/images/poses/close-up.jpg',
    },
    'Dynamic Motion': {
        shortName: 'Dynamic Motion',
        title: 'Expressive Motion Turn',
        subtitle: 'Action Spin',
        angleBadge: 'Dynamic Motion',
        description:
            'Spirited turn or twist designed to show fabric volume, pleated skirts, and loose outerwear flairs.',
        lens: '50mm f/1.4 High Speed',
        bestFor: 'Dresses, scarves & athletic wear',
        imagePath: '/images/poses/front.jpg',
    },
};
