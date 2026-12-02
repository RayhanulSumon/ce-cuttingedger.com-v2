import { useCallback, useEffect, useRef } from 'react';
import { useRemember } from '@inertiajs/react';
import { mountCaseStudyController } from './caseStudyController';
import { DOT_POSITIONS } from './constants';

export function useCaseStudyScroll(active: boolean, isMobile: boolean) {
    const [rememberedScrollTop, setRememberedScrollTop] = useRemember(0, 'home:case-study-scroll');
    const activeRef = useRef(active);
    activeRef.current = active;
    const rememberedScrollRef = useRef(rememberedScrollTop);
    rememberedScrollRef.current = rememberedScrollTop;
    const reqRef = useRef<() => void>(() => {});

    const scrollerRef = useRef<HTMLDivElement>(null);
    const csRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<(HTMLElement | null)[]>([]);
    const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const hintRef = useRef<HTMLDivElement>(null);

    const scrollToCard = useCallback((index: number) => {
        const q = DOT_POSITIONS[index] ?? 0;
        const scroller = scrollerRef.current;
        if (scroller) {
            const max = scroller.scrollHeight - scroller.clientHeight;
            scroller.scrollTo({ top: q * max, behavior: 'smooth' });
            return;
        }
        const cs = csRef.current;
        if (!cs) {
            return;
        }
        const r = cs.getBoundingClientRect();
        window.scrollTo({
            top: window.scrollY + r.top + q * (r.height - window.innerHeight),
            behavior: 'smooth',
        });
    }, []);

    useEffect(() => {
        reqRef.current();
    }, [active]);

    useEffect(() => {
        if (isMobile) {
            return;
        }
        const cs = csRef.current;
        const stage = stageRef.current;
        const cards = cardRefs.current.filter((c): c is HTMLElement => c !== null);
        if (!cs || !stage || cards.length < 3 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        return mountCaseStudyController({
            cs,
            stage,
            scroller: scrollerRef.current,
            cards,
            dotRefs,
            hintRef,
            activeRef,
            rememberedScrollRef,
            reqRef,
            onPersistScroll: setRememberedScrollTop,
        });
    }, [isMobile]);

    return { scrollerRef, csRef, stageRef, cardRefs, dotRefs, hintRef, scrollToCard };
}
