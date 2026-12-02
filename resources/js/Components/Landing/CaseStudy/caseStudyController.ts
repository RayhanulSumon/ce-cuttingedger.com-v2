import { MutableRefObject } from 'react';
import {
    applyFrameCards,
    attachCardHoverTilts,
    createMetricCounter,
    measureStageLayout,
    StageMetrics,
} from './caseStudyEngine';
import { clamp } from './constants';
import { CardVisualCache } from './types';

interface MountControllerOptions {
    cs: HTMLElement;
    stage: HTMLElement;
    scroller: HTMLElement | null;
    cards: HTMLElement[];
    dotRefs: MutableRefObject<(HTMLButtonElement | null)[]>;
    hintRef: MutableRefObject<HTMLDivElement | null>;
    activeRef: MutableRefObject<boolean>;
    rememberedScrollRef: MutableRefObject<number>;
    reqRef: MutableRefObject<() => void>;
    onPersistScroll: (nextTop: number) => void;
}

export function mountCaseStudyController({
    cs,
    stage,
    scroller,
    cards,
    dotRefs,
    hintRef,
    activeRef,
    rememberedScrollRef,
    reqRef,
    onPersistScroll,
}: MountControllerOptions): () => void {
    cs.classList.add('anim');
    const bgEls = cards.map((card) => card.querySelector<HTMLElement>('.cs-bg'));
    const countUp = createMetricCounter(cards);

    let metrics: StageMetrics = measureStageLayout(cs, stage, scroller, cards);
    let ent = 0;
    let entryStart = 0;
    let entered = false;
    let cur = -1;
    let lastTime = 0;
    let lastDot = -1;
    let lastHintVisible: boolean | null = null;
    let rafId = 0;
    let disposed = false;
    let persistTimer = 0;

    const caches: CardVisualCache[] = [
        { visible: true, transform: '', clipPath: '', opacity: '', bgOpacity: '' },
        { visible: true, transform: '', clipPath: '', opacity: '', bgOpacity: '' },
        { visible: true, transform: '', clipPath: '', opacity: '', bgOpacity: '' },
    ];

    const { cleanups, clearHoverRects } = attachCardHoverTilts(cards, () => disposed);

    const startEntry = (now: number) => {
        entered = true;
        entryStart = now;
        ent = 0;
        cards[0].classList.add('in');
    };

    const syncUi = (p: number, secondVis: number, thirdVis: number) => {
        const stepIndex = p < 0.17 ? 0 : p < 0.5 ? 1 : 2;
        if (stepIndex !== lastDot) {
            lastDot = stepIndex;
            dotRefs.current.forEach((btn, i) => btn?.classList.toggle('on', i === stepIndex));
        }
        const hintVisible = p < 0.03 && ent > 0.8;
        if (hintRef.current && hintVisible !== lastHintVisible) {
            lastHintVisible = hintVisible;
            hintRef.current.style.opacity = hintVisible ? '1' : '0';
        }
        if (ent > 0.8) countUp(0);
        if (secondVis > 0.7) countUp(1);
        if (thirdVis > 0.7) countUp(2);
    };

    const frame = (now: number) => {
        rafId = 0;
        if (disposed) return;
        const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
        lastTime = now;

        let tgt = 0;
        if (scroller) {
            tgt = clamp(scroller.scrollTop / metrics.maxScroll);
            if (activeRef.current && !entered) startEntry(now);
            else if (!activeRef.current && entered) {
                entered = false;
                ent = 0;
                cards[0].classList.remove('in');
            }
        } else {
            const relTop = metrics.csDocTop - window.scrollY;
            tgt = clamp(-relTop / metrics.maxScroll);
            if (!entered && relTop < metrics.vh * 0.9) startEntry(now);
            else if (entered && relTop > metrics.vh * 0.98) {
                entered = false;
                ent = 0;
                cards[0].classList.remove('in');
            }
        }

        let animatingEntry = false;
        if (entered && ent < 1) {
            const k = Math.min(1, (now - entryStart) / 1100);
            ent = 1 - Math.pow(1 - k, 4);
            animatingEntry = k < 1;
        }

        const prevCur = cur;
        if (cur < 0) cur = tgt;
        else {
            cur += (tgt - cur) * (1 - Math.exp(-12 * dt));
            if (Math.abs(tgt - cur) < 0.0005) cur = tgt;
        }
        if (cur !== prevCur) clearHoverRects.forEach((fn) => fn());

        const { e1, e3 } = applyFrameCards(cards, bgEls, caches, metrics, cur, ent);
        syncUi(cur, e1, e3);
        if (cur !== tgt || animatingEntry) req();
        else lastTime = 0;
    };

    const req = () => {
        if (!rafId && !disposed) rafId = requestAnimationFrame(frame);
    };
    reqRef.current = req;

    const onResize = () => {
        metrics = measureStageLayout(cs, stage, scroller, cards);
        req();
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);
    window.addEventListener('resize', onResize);

    if (scroller) {
        if (rememberedScrollRef.current > 0 && scroller.scrollTop === 0) {
            scroller.scrollTop = rememberedScrollRef.current;
        }
        const onInnerScroll = () => {
            req();
            window.clearTimeout(persistTimer);
            const nextTop = scroller.scrollTop;
            persistTimer = window.setTimeout(() => {
                if (!disposed) onPersistScroll(nextTop);
            }, 150);
        };
        scroller.addEventListener('scroll', onInnerScroll, { passive: true });
        onResize();
        return () => {
            disposed = true;
            reqRef.current = () => {};
            window.clearTimeout(persistTimer);
            if (rafId) cancelAnimationFrame(rafId);
            cs.classList.remove('anim');
            scroller.removeEventListener('scroll', onInnerScroll);
            window.removeEventListener('resize', onResize);
            resizeObserver.disconnect();
            cleanups.forEach((fn) => fn());
        };
    }

    resizeObserver.observe(cs);
    window.addEventListener('scroll', req, { passive: true });
    onResize();
    return () => {
        disposed = true;
        reqRef.current = () => {};
        window.clearTimeout(persistTimer);
        if (rafId) cancelAnimationFrame(rafId);
        cs.classList.remove('anim');
        window.removeEventListener('scroll', req);
        window.removeEventListener('resize', onResize);
        resizeObserver.disconnect();
        cleanups.forEach((fn) => fn());
    };
}
