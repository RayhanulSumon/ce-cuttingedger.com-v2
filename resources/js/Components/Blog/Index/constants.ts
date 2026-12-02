import { EASE_OUT_EXPO } from '@/Components/Landing/shared';

export const PER_PAGE = 4;

export const heroImageVariants = {
    enter: (dir: number) => ({
        x: dir >= 0 ? '100%' : '-100%',
        scale: 1.05,
        opacity: 1,
    }),
    center: {
        x: '0%',
        scale: 1,
        opacity: 1,
    },
    exit: (dir: number) => ({
        x: dir >= 0 ? '-35%' : '35%',
        scale: 0.96,
        opacity: 0,
    }),
};

export const heroContentVariants = {
    enter: (dir: number) => ({
        opacity: 0,
        x: dir >= 0 ? 110 : -110,
    }),
    center: {
        opacity: 1,
        x: 0,
    },
    exit: (dir: number) => ({
        opacity: 0,
        x: dir >= 0 ? -90 : 90,
    }),
};

export const blogCardVariants = {
    hidden: (isEven: boolean) => ({
        opacity: 0,
        x: isEven ? -72 : 72,
        y: 16,
    }),
    visible: {
        opacity: 1,
        x: 0,
        y: 0,
        transition: {
            duration: 0.75,
            ease: EASE_OUT_EXPO,
        },
    },
};

export const blogImageVariants = {
    hidden: (isEven: boolean) => ({
        clipPath: isEven
            ? 'inset(0 100% 0 0 round 16px)'
            : 'inset(0 0 0 100% round 16px)',
        scale: 1.06,
    }),
    visible: {
        clipPath: 'inset(0 0% 0 0% round 16px)',
        scale: 1,
        transition: {
            duration: 0.85,
            delay: 0.08,
            ease: EASE_OUT_EXPO,
        },
    },
};

export const blogTextVariants = {
    hidden: (isEven: boolean) => ({
        opacity: 0,
        x: isEven ? 24 : -24,
    }),
    visible: {
        opacity: 1,
        x: 0,
        transition: {
            duration: 0.65,
            delay: 0.14,
            ease: EASE_OUT_EXPO,
        },
    },
};

export function formatPublishDate(dateValue?: string | null): string {
    if (!dateValue) {
        return 'Editorial';
    }

    return new Date(dateValue).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
}
