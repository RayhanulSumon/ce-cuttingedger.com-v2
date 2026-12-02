import { Category, Project } from '@/types/models';

export interface ProjectsIndexProps {
    projects: Project[];
    categories: Category[];
}

export type ProjectFormMode = 'create' | 'edit';

export interface ProjectFormData {
    title: string;
    slug: string;
    client_name: string;
    year: string;
    category_id: number | string;
    summary: string;
    description: string;
    cover_image: string;
    featured: boolean;
    is_concept: boolean;
    sort_order: number;
    live_url: string;
    h1_title: string;
    meta_title: string;
    meta_description: string;
    canonical_url: string;
    is_noindex: boolean;
    client_challenge: string;
    work_done: string;
    measurable_result: string;
}

export type ProjectFormSetter = <K extends keyof ProjectFormData>(
    key: K,
    value: ProjectFormData[K]
) => void;

export const DEFAULT_COVER_IMAGE = '/images/work/project-1.jpg';
export const FALLBACK_COVER_IMAGE =
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80';

export function createEmptyProjectFormData(
    defaultCategoryId: number | string = ''
): ProjectFormData {
    return {
        title: '',
        slug: '',
        client_name: '',
        year: '2026',
        category_id: defaultCategoryId,
        summary: '',
        description: '',
        cover_image: DEFAULT_COVER_IMAGE,
        featured: false,
        is_concept: false,
        sort_order: 0,
        live_url: '',
        h1_title: '',
        meta_title: '',
        meta_description: '',
        canonical_url: '',
        is_noindex: false,
        client_challenge: '',
        work_done: '',
        measurable_result: '',
    };
}

export function projectToFormData(project: Project): ProjectFormData {
    return {
        title: project.title,
        slug: project.slug || '',
        client_name: project.client_name,
        year: String(project.year ?? '2026'),
        category_id: project.category_id ?? '',
        summary: project.summary || '',
        description: project.description || '',
        cover_image: project.cover_image || '',
        featured: Boolean(project.featured),
        is_concept: Boolean(project.is_concept),
        sort_order: Number(project.sort_order ?? 0),
        live_url: project.live_url || '',
        h1_title: project.h1_title || '',
        meta_title: project.meta_title || '',
        meta_description: project.meta_description || '',
        canonical_url: project.canonical_url || '',
        is_noindex: Boolean(project.is_noindex),
        client_challenge: project.client_challenge || '',
        work_done: project.work_done || '',
        measurable_result: project.measurable_result || '',
    };
}
