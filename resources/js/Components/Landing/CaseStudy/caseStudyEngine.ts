import { applyCardVisual, clamp, seg, snapPx } from './constants';
import { CardVisualCache } from './types';

export interface StageMetrics {
    W: number;
    H: number;
    vh: number;
    maxScroll: number;
    csDocTop: number;
    csHeight: number;
    mob: boolean;
    halfClip: number;
    halfVClip: number;
}

export function createMetricCounter(cards: HTMLElement[]): (index: number) => void {
    const metricNodes = cards.map((card) => Array.from(card.querySelectorAll<HTMLElement>('[data-n]')));
    metricNodes.forEach((list) => {
        list.forEach((node) => {
            const prefix = node.dataset.p ?? '';
            const suffix = node.dataset.s ?? '';
            node.textContent = `${prefix}0${suffix}`;
        });
    });

    const counted = [false, false, false];
    return (i: number) => {
        if (counted[i]) {
            return;
        }
        counted[i] = true;
        metricNodes[i].forEach((node) => {
            const to = Number(node.dataset.n ?? 0);
            const prefix = node.dataset.p ?? '';
            const suffix = node.dataset.s ?? '';
            const t0 = performance.now();
            const step = (now: number) => {
                const k = Math.min(1, (now - t0) / 1000);
                const val = Math.round(to * (1 - Math.pow(1 - k, 3)));
                node.textContent = `${prefix}${val}${suffix}`;
                if (k < 1) {
                    requestAnimationFrame(step);
                }
            };
            requestAnimationFrame(step);
        });
    };
}

export function measureStageLayout(
    cs: HTMLElement,
    stage: HTMLElement,
    scroller: HTMLElement | null,
    cards: HTMLElement[],
): StageMetrics {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const vh = window.innerHeight;
    const mob = W < 820;

    const g = 16;
    const m = mob ? 16 : Math.max(20, Math.min(64, W * 0.04));
    const topM = mob ? 84 : 92;
    const botM = mob ? 22 : 28;
    const iw = Math.max(200, W - 2 * m);
    const ih = Math.max(240, H - topM - botM);
    const hw = (iw - g) / 2;
    const hh = (ih - g) / 2;
    const halfClip = snapPx(iw - hw);
    const halfVClip = snapPx(ih - hh);

    const leftPx = `${snapPx(m)}px`;
    const topPx = `${snapPx(topM)}px`;
    const widthPx = `${snapPx(iw)}px`;
    const heightPx = `${snapPx(ih)}px`;

    cards.forEach((card) => {
        card.style.left = leftPx;
        card.style.top = topPx;
        card.style.width = widthPx;
        card.style.height = heightPx;
    });

    if (scroller) {
        return {
            W,
            H,
            vh,
            mob,
            halfClip,
            halfVClip,
            csDocTop: 0,
            csHeight: 1,
            maxScroll: Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        };
    }

    const r = cs.getBoundingClientRect();
    const csDocTop = r.top + window.scrollY;
    const csHeight = r.height;
    return {
        W,
        H,
        vh,
        mob,
        halfClip,
        halfVClip,
        csDocTop,
        csHeight,
        maxScroll: Math.max(1, csHeight - vh),
    };
}

export function applyFrameCards(
    cards: HTMLElement[],
    bgEls: (HTMLElement | null)[],
    caches: CardVisualCache[],
    metrics: StageMetrics,
    p: number,
    ent: number,
): { e1: number; e3: number } {
    const e1 = seg(p, 0.06, 0.2);
    const e2 = seg(p, 0.28, 0.42);
    const e3 = seg(p, 0.5, 0.64);
    const e4 = seg(p, 0.76, 0.92);
    const f = e2 * (1 - e3);
    const [a, b, c] = cards;

    if (metrics.mob) {
        const botClip1 = snapPx(metrics.halfVClip * e1);
        applyCardVisual(a, bgEls[0], caches[0], {
            visible: f < 0.999 && e4 < 0.999,
            transform: ent < 1 ? `scale(${(0.95 + 0.05 * ent).toFixed(4)})` : 'none',
            clipPath: botClip1 > 0.5 ? `inset(0px 0px ${botClip1}px 0px round 22px)` : 'none',
            opacity: '1',
            bgOpacity: (e1 * 0.2).toFixed(3),
        });

        const tx2 = e1 < 1 ? snapPx((1 - e1) * metrics.W) : 0;
        const ty2 = snapPx((1 - f) * metrics.halfVClip);
        applyCardVisual(b, bgEls[1], caches[1], {
            visible: e1 > 0.001 && e4 < 0.999,
            transform: tx2 === 0 && ty2 === 0 ? 'none' : `translate3d(${tx2}px, ${ty2}px, 0)`,
            clipPath: ty2 > 0.5 ? `inset(0px 0px ${ty2}px 0px round 22px)` : 'none',
            opacity: '1',
            bgOpacity: ((1 - f) * 0.2).toFixed(3),
        });

        const tx3 = e3 < 1 ? snapPx(-(1 - e3) * metrics.W) : 0;
        const botClip3 = snapPx((1 - e4) * metrics.halfVClip);
        applyCardVisual(c, bgEls[2], caches[2], {
            visible: e3 > 0.001,
            transform: tx3 === 0 ? 'none' : `translate3d(${tx3}px, 0, 0)`,
            clipPath: botClip3 > 0.5 ? `inset(0px 0px ${botClip3}px 0px round 22px)` : 'none',
            opacity: '1',
            bgOpacity: ((1 - e4) * 0.2).toFixed(3),
        });
    } else {
        const rightClip1 = snapPx(metrics.halfClip * e1);
        applyCardVisual(a, bgEls[0], caches[0], {
            visible: f < 0.999 && e4 < 0.999,
            transform: ent < 1 ? `scale(${(0.95 + 0.05 * ent).toFixed(4)})` : 'none',
            clipPath: rightClip1 > 0.5 ? `inset(0px ${rightClip1}px 0px 0px round 28px)` : 'none',
            opacity: '1',
            bgOpacity: (e1 * 0.2).toFixed(3),
        });

        const tx2 = snapPx((1 - f) * metrics.halfClip);
        const ty2 = e1 < 1 ? snapPx((1 - e1) * metrics.H) : 0;
        applyCardVisual(b, bgEls[1], caches[1], {
            visible: e1 > 0.001 && e4 < 0.999,
            transform: tx2 === 0 && ty2 === 0 ? 'none' : `translate3d(${tx2}px, ${ty2}px, 0)`,
            clipPath: tx2 > 0.5 ? `inset(0px ${tx2}px 0px 0px round 28px)` : 'none',
            opacity: '1',
            bgOpacity: ((1 - f) * 0.2).toFixed(3),
        });

        const ty3 = e3 < 1 ? snapPx((1 - e3) * (metrics.H + 40)) : 0;
        const rightClip3 = snapPx((1 - e4) * metrics.halfClip);
        applyCardVisual(c, bgEls[2], caches[2], {
            visible: e3 > 0.001,
            transform: ty3 === 0 ? 'none' : `translate3d(0, ${ty3}px, 0)`,
            clipPath: rightClip3 > 0.5 ? `inset(0px ${rightClip3}px 0px 0px round 28px)` : 'none',
            opacity: '1',
            bgOpacity: ((1 - e4) * 0.2).toFixed(3),
        });
    }

    return { e1, e3 };
}

export function attachCardHoverTilts(
    cards: HTMLElement[],
    isDisposed: () => boolean,
): { cleanups: (() => void)[]; clearHoverRects: (() => void)[] } {
    const cleanups: (() => void)[] = [];
    const clearHoverRects: (() => void)[] = [];

    cards.forEach((card) => {
        const inn = card.querySelector<HTMLElement>('.cs-in');
        if (!inn) {
            return;
        }
        let hoverRaf = 0;
        let lastEvent: PointerEvent | null = null;
        let cardRect: DOMRect | null = null;
        clearHoverRects.push(() => {
            cardRect = null;
        });

        const applyHover = () => {
            hoverRaf = 0;
            if (!lastEvent || !cardRect || isDisposed() || cardRect.width <= 0 || cardRect.height <= 0) {
                return;
            }
            const px = lastEvent.clientX - cardRect.left;
            const py = lastEvent.clientY - cardRect.top;
            const x = clamp(px / cardRect.width);
            const y = clamp(py / cardRect.height);

            card.classList.add('hov');
            inn.style.transform = `perspective(1100px) rotateX(${((0.5 - y) * 5).toFixed(2)}deg) rotateY(${((x - 0.5) * 7).toFixed(2)}deg)`;
            card.style.setProperty('--tx', `${((0.5 - x) * 16).toFixed(1)}px`);
            card.style.setProperty('--ty', `${((0.5 - y) * 16).toFixed(1)}px`);
        };

        const onEnter = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') {
                return;
            }
            cardRect = card.getBoundingClientRect();
        };

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') {
                return;
            }
            if (!cardRect) {
                cardRect = card.getBoundingClientRect();
            }
            lastEvent = e;
            if (!hoverRaf) {
                hoverRaf = requestAnimationFrame(applyHover);
            }
        };

        const onLeave = () => {
            lastEvent = null;
            cardRect = null;
            if (hoverRaf) {
                cancelAnimationFrame(hoverRaf);
                hoverRaf = 0;
            }
            card.classList.remove('hov');
            inn.style.transform = '';
            card.style.setProperty('--tx', '0px');
            card.style.setProperty('--ty', '0px');
        };

        card.addEventListener('pointerenter', onEnter);
        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
            if (hoverRaf) {
                cancelAnimationFrame(hoverRaf);
            }
            card.removeEventListener('pointerenter', onEnter);
            card.removeEventListener('pointermove', onMove);
            card.removeEventListener('pointerleave', onLeave);
        });
    });

    return { cleanups, clearHoverRects };
}
