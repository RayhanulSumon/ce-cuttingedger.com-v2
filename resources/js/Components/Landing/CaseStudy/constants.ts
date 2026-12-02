import { Project } from '@/types/models';
import { CASE_STUDIES } from '../content';
import { CardTheme, CardVisualCache, ParsedMetric, ResolvedCaseStudy } from './types';

export const CARD_THEMES: readonly CardTheme[] = [
    { bg: 'var(--color-secondary)', ink: 'var(--color-secondary-foreground)' },
    { bg: 'var(--color-surface)', ink: 'var(--color-ink)' },
    { bg: 'var(--color-ink)', ink: 'var(--color-surface)' },
];

export const DOT_POSITIONS = [0.03, 0.45, 0.98] as const;

export const clamp = (v: number): number => Math.max(0, Math.min(1, v));

export const seg = (p: number, a: number, b: number): number => {
    const t = clamp((p - a) / (b - a));
    return t * t * (3 - 2 * t);
};

export const snapPx = (v: number): number => Math.round(v * 2) / 2;

export function parseMetricValue(raw: string): ParsedMetric {
    const match = raw.match(/^([^\d.-]*-?)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
        return { prefix: '', target: 0, suffix: raw, raw };
    }
    return {
        prefix: match[1] ?? '',
        target: Number(match[2]),
        suffix: match[3] ?? '',
        raw,
    };
}

export function applyCardVisual(
    el: HTMLElement,
    bgEl: HTMLElement | null,
    cache: CardVisualCache,
    next: CardVisualCache,
): void {
    if (cache.visible !== next.visible) {
        cache.visible = next.visible;
        el.style.visibility = next.visible ? 'visible' : 'hidden';
    }
    if (!next.visible) {
        return;
    }
    if (cache.transform !== next.transform) {
        cache.transform = next.transform;
        el.style.transform = next.transform;
    }
    if (cache.clipPath !== next.clipPath) {
        cache.clipPath = next.clipPath;
        el.style.clipPath = next.clipPath;
    }
    if (cache.opacity !== next.opacity) {
        cache.opacity = next.opacity;
        el.style.opacity = next.opacity;
    }
    if (bgEl && cache.bgOpacity !== next.bgOpacity) {
        cache.bgOpacity = next.bgOpacity;
        bgEl.style.opacity = next.bgOpacity;
    }
}

export function resolveCaseStudies(projects: Project[]): ResolvedCaseStudy[] {
    return CASE_STUDIES.slice(0, 3).map((study, i) => {
        const linked = projects[i];
        const theme = CARD_THEMES[i] ?? CARD_THEMES[0];

        return {
            key: linked?.id ?? study.title,
            index: i,
            client: study.client,
            title: linked?.title || study.title,
            category: linked?.category?.name || study.category,
            summary: linked?.summary || study.summary,
            metrics: linked?.metrics?.length ? linked.metrics : study.metrics,
            imageUrl: linked?.cover_image || study.image,
            href: linked ? `/case-studies/${linked.slug}` : '/case-studies',
            theme,
        };
    });
}
