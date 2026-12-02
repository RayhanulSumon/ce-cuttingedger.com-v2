import { Project } from '@/types/models';
import { SectionProps } from '../shared';

export interface CaseStudyProps extends SectionProps {
    projects: Project[];
}

export interface CardTheme {
    bg: string;
    ink: string;
}

export interface ParsedMetric {
    prefix: string;
    target: number;
    suffix: string;
    raw: string;
}

export interface CardVisualCache {
    visible: boolean;
    transform: string;
    clipPath: string;
    opacity: string;
    bgOpacity: string;
}

export interface ResolvedCaseStudy {
    key: string | number;
    index: number;
    client: string;
    title: string;
    category: string;
    summary: string;
    metrics: { label: string; value: string }[];
    imageUrl: string;
    href: string;
    theme: CardTheme;
}
