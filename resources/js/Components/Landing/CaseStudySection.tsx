import React, { memo, useMemo } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { CaseStudyDesktopCard } from './CaseStudy/CaseStudyDesktopCard';
import { CaseStudyMobileList } from './CaseStudy/CaseStudyMobileList';
import { resolveCaseStudies } from './CaseStudy/constants';
import { CaseStudyProps } from './CaseStudy/types';
import { useCaseStudyScroll } from './CaseStudy/useCaseStudyScroll';

export const CaseStudySection = memo(function CaseStudySection({ active, projects }: CaseStudyProps) {
    const isMobile = useMediaQuery('(max-width: 767px)') === true;
    const studies = useMemo(() => resolveCaseStudies(projects), [projects]);

    const { scrollerRef, csRef, stageRef, cardRefs, dotRefs, hintRef, scrollToCard } =
        useCaseStudyScroll(active, isMobile);

    if (isMobile) {
        return <CaseStudyMobileList active={active} studies={studies} />;
    }

    return (
        <div ref={scrollerRef} data-scrollable className="h-full w-full overflow-y-auto bg-page">
            <div ref={csRef} className="cs">
                <div ref={stageRef} className="cs-stage">
                    {studies.map((study, i) => (
                        <CaseStudyDesktopCard
                            key={study.key}
                            study={study}
                            cardRef={(el) => {
                                cardRefs.current[i] = el;
                            }}
                        />
                    ))}

                    <div className="cs-dots" aria-label="Case study steps">
                        {studies.map((study, i) => (
                            <button
                                key={study.title}
                                ref={(el) => {
                                    dotRefs.current[i] = el;
                                }}
                                type="button"
                                aria-label={`Go to ${study.client}`}
                                onClick={() => scrollToCard(i)}
                            />
                        ))}
                    </div>

                    <div ref={hintRef} className="cs-hint" style={{ opacity: 0 }}>
                        Scroll ↓
                    </div>
                </div>
            </div>
        </div>
    );
});
