import React from 'react';
import { OrderCta, PAD_X, Reveal, SectionIntro } from '../shared';
import { ResolvedCaseStudy } from './types';

interface CaseStudyMobileListProps {
    active: boolean;
    studies: ResolvedCaseStudy[];
}

export function CaseStudyMobileList({ active, studies }: CaseStudyMobileListProps) {
    return (
        <div className={`w-full bg-page pb-12 pt-24 sm:px-10 ${PAD_X}`}>
            <SectionIntro active={active} title="Selected Case Studies" bodyClassName="text-sm text-muted">
                Measurable results across high-volume retouching, AI fashion models, and omnichannel production.
            </SectionIntro>

            <div className="mt-6 flex flex-col gap-5">
                {studies.map((study) => {
                    const isLightCard = study.index === 1;

                    return (
                        <Reveal key={study.key} active={active} delay={0.08 * study.index} y="18px">
                            <article
                                className={`overflow-hidden rounded-3xl p-4 shadow-[0_18px_42px_-26px_rgba(16,17,20,0.35)] ${
                                    isLightCard ? 'border border-line' : ''
                                }`}
                                style={{ backgroundColor: study.theme.bg, color: study.theme.ink }}
                            >
                                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-secondary/10">
                                    <img
                                        src={study.imageUrl}
                                        alt={study.title}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                <div className="mt-4 flex flex-col items-start gap-3">
                                    <span className="text-2xs font-semibold uppercase tracking-[0.16em] opacity-75">
                                        Case study 0{study.index + 1} · {study.category}
                                    </span>
                                    <h3 className="font-display text-xl font-extrabold leading-tight tracking-[-0.02em]">
                                        {study.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed opacity-85">{study.summary}</p>

                                    <div className="flex flex-wrap gap-6 py-1">
                                        {study.metrics.slice(0, 2).map((metric) => (
                                            <div key={metric.label}>
                                                <span className="block font-display text-2xl font-extrabold leading-none tabular-nums">
                                                    {metric.value}
                                                </span>
                                                <span className="mt-1 block text-xs opacity-75">{metric.label}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <OrderCta href={study.href} size="sm">
                                        Read Case Study
                                    </OrderCta>
                                </div>
                            </article>
                        </Reveal>
                    );
                })}
            </div>
        </div>
    );
}
