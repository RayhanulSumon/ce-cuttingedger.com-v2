import React from 'react';
import { Link } from '@inertiajs/react';
import { parseMetricValue } from './constants';
import { ResolvedCaseStudy } from './types';

interface CaseStudyDesktopCardProps {
    study: ResolvedCaseStudy;
    cardRef: (el: HTMLElement | null) => void;
}

export function CaseStudyDesktopCard({ study, cardRef }: CaseStudyDesktopCardProps) {
    const cardClass = `cs-card c${study.index + 1}`;

    return (
        <article
            ref={cardRef}
            className={cardClass}
            style={
                {
                    '--cb': study.theme.bg,
                    '--ci': study.theme.ink,
                } as React.CSSProperties
            }
        >
            <div className="cs-bg" aria-hidden="true">
                <img src={study.imageUrl} alt="" loading="lazy" decoding="async" draggable={false} />
            </div>
            <div className="cs-in">
                <div className="cs-copy">
                    <span className="cs-tag">
                        Case study 0{study.index + 1} · {study.category}
                    </span>
                    <h3>{study.title}</h3>
                    <p>{study.summary}</p>
                    <div className="cs-nums">
                        {study.metrics.slice(0, 2).map((metric) => {
                            const parsed = parseMetricValue(metric.value);
                            return (
                                <div key={metric.label}>
                                    <b
                                        data-n={parsed.target}
                                        data-p={parsed.prefix}
                                        data-s={parsed.suffix}
                                    >
                                        {parsed.raw}
                                    </b>
                                    {metric.label}
                                </div>
                            );
                        })}
                    </div>
                    <Link className="cs-btn" href={study.href} prefetch>
                        Read the full case
                    </Link>
                </div>
                <div className="cs-media">
                    <img src={study.imageUrl} alt={study.title} loading="lazy" decoding="async" draggable={false} />
                </div>
            </div>
        </article>
    );
}
