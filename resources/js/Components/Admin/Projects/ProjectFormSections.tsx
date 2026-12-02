import React from 'react';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Switch } from '@/Components/ui/switch';
import { Textarea } from '@/Components/ui/textarea';
import { Category } from '@/types/models';
import { ProjectFormData, ProjectFormSetter } from './types';

interface SectionProps {
    data: ProjectFormData;
    setData: ProjectFormSetter;
}

interface CoreFieldsProps extends SectionProps {
    categories: Category[];
}

export function ProjectCoreFields({ data, setData, categories }: CoreFieldsProps) {
    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Project Title *</label>
                    <Input
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        placeholder="e.g. Lumina Hyperdrive"
                        required
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Client / Brand *</label>
                    <Input
                        value={data.client_name}
                        onChange={(e) => setData('client_name', e.target.value)}
                        placeholder="e.g. Porsche Digital"
                        required
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">
                        Custom URL Slug (Optional)
                    </label>
                    <Input
                        value={data.slug}
                        onChange={(e) => setData('slug', e.target.value)}
                        placeholder="auto-generated-if-empty"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">H1 Headline Override</label>
                    <Input
                        value={data.h1_title}
                        onChange={(e) => setData('h1_title', e.target.value)}
                        placeholder="Leave empty to use title"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Release Year *</label>
                    <Input
                        value={data.year}
                        onChange={(e) => setData('year', e.target.value)}
                        required
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Discipline Category</label>
                    <Select
                        value={data.category_id ? String(data.category_id) : 'uncategorized'}
                        onValueChange={(val) =>
                            setData('category_id', val === 'uncategorized' ? '' : val)
                        }
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Uncategorized" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="uncategorized">Uncategorized</SelectItem>
                            {categories.map((category) => (
                                <SelectItem key={category.id} value={String(category.id)}>
                                    {category.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Display Order</label>
                    <Input
                        type="number"
                        value={data.sort_order}
                        onChange={(e) => setData('sort_order', Number(e.target.value))}
                    />
                </div>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs uppercase text-subtle">
                    Cover Image Asset Path / URL *
                </label>
                <Input
                    value={data.cover_image}
                    onChange={(e) => setData('cover_image', e.target.value)}
                    placeholder="https://... or /images/work/project-1.jpg"
                    required
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-xs uppercase text-subtle">Executive Summary *</label>
                <Textarea
                    value={data.summary}
                    onChange={(e) => setData('summary', e.target.value)}
                    placeholder="High-impact synopsis for marquee cards..."
                    rows={2}
                    required
                />
            </div>
        </>
    );
}

export function ProjectCaseStudySection({ data, setData }: SectionProps) {
    return (
        <div className="space-y-4 rounded-xl border border-line bg-surface-2 p-4">
            <span className="block text-xs font-bold uppercase tracking-wider text-primary-ink">
                Case Study Narrative (Challenge, Execution &amp; Outcome)
            </span>

            <div className="space-y-1.5">
                <label className="text-xs uppercase text-subtle">
                    01. Client Situation &amp; Challenge
                </label>
                <Textarea
                    value={data.client_challenge}
                    onChange={(e) => setData('client_challenge', e.target.value)}
                    placeholder="Describe the production bottleneck or scale challenge..."
                    rows={2}
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-xs uppercase text-subtle">
                    02. Execution &amp; Work Done
                </label>
                <Textarea
                    value={data.work_done}
                    onChange={(e) => setData('work_done', e.target.value)}
                    placeholder="Describe the retouching pipelines, pen tool vector clipping, or CGI shaders built..."
                    rows={2}
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-xs uppercase text-subtle">
                    03. Measurable Commercial Result
                </label>
                <Textarea
                    value={data.measurable_result}
                    onChange={(e) => setData('measurable_result', e.target.value)}
                    placeholder="e.g. Delivered 4,800 SKUs in 48 hours with 99.8% first-pass approval..."
                    rows={2}
                />
            </div>
        </div>
    );
}

export function ProjectSeoSection({ data, setData }: SectionProps) {
    return (
        <>
            <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-4">
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-2">
                    Page-Level SEO Metadata
                </span>

                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Meta Title</label>
                    <Input
                        value={data.meta_title}
                        onChange={(e) => setData('meta_title', e.target.value)}
                        placeholder="Target Keyword | Cutting Edger"
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">Meta Description</label>
                    <Textarea
                        value={data.meta_description}
                        onChange={(e) => setData('meta_description', e.target.value)}
                        placeholder="Compelling synopsis for SERP snippets..."
                        rows={2}
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs uppercase text-subtle">
                        Canonical URL Override (Optional)
                    </label>
                    <Input
                        value={data.canonical_url}
                        onChange={(e) => setData('canonical_url', e.target.value)}
                        placeholder="Default: self (/case-studies/...)"
                    />
                </div>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs uppercase text-subtle">
                    Live Demonstration URL (Optional)
                </label>
                <Input
                    type="url"
                    value={data.live_url}
                    onChange={(e) => setData('live_url', e.target.value)}
                    placeholder="https://client-showcase.com"
                />
            </div>
        </>
    );
}

export function ProjectFlagsSection({ data, setData }: SectionProps) {
    return (
        <>
            <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2 p-3">
                <div>
                    <span className="block text-xs font-semibold text-ink">
                        Featured Flagship
                    </span>
                    <span className="block text-2xs text-subtle">
                        Promote to home page marquee sticky showcases.
                    </span>
                </div>
                <Switch
                    checked={data.featured}
                    onCheckedChange={(val) => setData('featured', val)}
                />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-warning/25 bg-warning-soft p-3">
                <div>
                    <span className="block text-xs font-semibold text-warning">
                        Concept / Speculative Case Study
                    </span>
                    <span className="block text-2xs text-subtle">
                        Tags project as Concept Work to maintain B2B enterprise transparency.
                    </span>
                </div>
                <Switch
                    checked={data.is_concept}
                    onCheckedChange={(val) => setData('is_concept', val)}
                />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-danger/25 bg-danger-soft p-3">
                <div>
                    <span className="block text-xs font-semibold text-danger">
                        Noindex (Exclude from Search Engines)
                    </span>
                    <span className="block text-2xs text-subtle">
                        Prevents crawlers and sitemap inclusion for unreleased or sensitive client
                        work.
                    </span>
                </div>
                <Switch
                    checked={data.is_noindex}
                    onCheckedChange={(val) => setData('is_noindex', val)}
                />
            </div>
        </>
    );
}
