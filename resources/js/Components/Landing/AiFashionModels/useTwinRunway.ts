import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AI_FASHION_MODELS, AiFashionModel, TWIN_Y0, TWIN_Y1 } from './twins';

export type TwinCursorMode = 'hidden' | 'ring' | 'drag' | 'dragging' | 'buy' | 'view';

interface TwinRunwayOptions {
    /** Run the animation loop (section is on screen and no overlay covers the runway). */
    running: boolean;
    /** Dynamic list of AI fashion models from the database. */
    twins?: AiFashionModel[];
    /** Optional custom desktop X depth stops for alternative runway layouts. */
    desktopXStops?: readonly number[];
    /** Optional multiplier on desktop model heights (default 1). */
    desktopHeightScale?: number;
    /** Optional vertical feet-line offset on desktop (default 0). */
    desktopFeetOffset?: number;
    /** Optional multiplier on narrow/mobile model heights (default 0.64). */
    narrowHeightScale?: number;
    /** Called when a model is clicked / tapped without dragging. */
    onOpenTwin: (index: number) => void;
}

/** Auto-advance interval in ms. Paused while dragging, and while the pointer rests on a model. */
const AUTO_ADVANCE_MS = 2800;
/** Pointer travel (px) below which a press counts as a click rather than a drag. */
const CLICK_SLOP_PX = 6;
/** Exponential approach rate of the runway position towards its target (per ms). */
const FOLLOW_RATE = 0.0072;
const CURSOR_FOLLOW = 0.32;

// Depth stops from d = -1 (leaving front-right) to d = 5 (far back-left):
// x centre, feet line, height (all as fractions of the stage), blur in screen px, opacity.
const DEPTH_X = [1.2, 0.744, 0.496, 0.346, 0.235, 0.15, 0.085];
const DEPTH_FEET = [1.14, 0.89, 0.777, 0.704, 0.651, 0.616, 0.59];
const DEPTH_HEIGHT = [1.18, 0.832, 0.574, 0.436, 0.334, 0.258, 0.19];
const DEPTH_BLUR = [0, 0, 1.5, 3.5, 6.5, 9.5, 12];
const DEPTH_OPACITY = [0, 1, 1, 1, 0.86, 0.5, 0];
const LAST_STOP = DEPTH_X.length - 1;

const wrap = (value: number, n: number) => (n > 0 ? ((value % n) + n) % n : 0);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Drives the AI fashion models runway: a diagonal queue of models that steps forward one look at a time.
 *
 * All per-frame work writes straight to element styles (transform / opacity / filter) —
 * React only re-renders when the front look or the cursor mode actually changes.
 */
export function useTwinRunway({
    running,
    twins = AI_FASHION_MODELS,
    desktopXStops = DEPTH_X,
    desktopHeightScale = 1,
    desktopFeetOffset = 0,
    narrowHeightScale = 0.64,
    onOpenTwin,
}: TwinRunwayOptions) {
    const models = twins.length > 0 ? twins : AI_FASHION_MODELS;
    const twinCount = models.length;

    const twinAspects = useMemo(
        () =>
            models.map((twin) =>
                twin.aspectRatio && twin.aspectRatio > 0
                    ? twin.aspectRatio
                    : Math.max(40, (twin.x1 || 176) - (twin.x0 || 12)) / (TWIN_Y1 - TWIN_Y0),
            ),
        [models],
    );

    const stageRef = useRef<HTMLElement | null>(null);
    const modelRefs = useRef<(HTMLDivElement | null)[]>([]);
    const cursorRef = useRef<HTMLDivElement | null>(null);
    const wakeRef = useRef<() => void>(() => {});
    const onOpenTwinRef = useRef(onOpenTwin);
    onOpenTwinRef.current = onOpenTwin;

    const [activeTwinIndex, setActiveTwinIndex] = useState(0);
    const [cursorMode, setCursorMode] = useState<TwinCursorMode>('hidden');
    const [hoveredTwinIndex, setHoveredTwinIndex] = useState<number | null>(null);
    const [onScreen, setOnScreen] = useState(true);

    const sim = useRef({
        width: 0,
        height: 0,
        baseHeight: 0,
        position: 0,
        target: 0,
        lastTime: 0,
        dirty: true,
        pointerX: 0,
        pointerY: 0,
        cursorX: 0,
        cursorY: 0,
        pressed: false,
        pressX: 0,
        pressTarget: 0,
        travelled: 0,
        hoveredModel: -1,
    });

    const paint = useCallback(() => {
        const s = sim.current;
        if (!s.width || !s.height || !s.baseHeight || twinCount === 0) {
            return;
        }

        models.forEach((_, i) => {
            const el = modelRefs.current[i];
            if (!el) {
                return;
            }
            let depth = wrap(i - s.position, twinCount);
            if (depth > twinCount - 1) {
                depth -= twinCount;
            }
            const stop = clamp(depth + 1, 0, LAST_STOP);
            const lower = Math.floor(stop);
            const upper = Math.min(LAST_STOP, lower + 1);
            const t = stop - lower;
            const mix = (stops: readonly number[]) => stops[lower] + (stops[upper] - stops[lower]) * t;

            let opacity = mix(DEPTH_OPACITY);
            if (twinCount < LAST_STOP && depth > twinCount - 2) {
                opacity *= clamp(twinCount - 1 - depth, 0, 1);
            }
            if (opacity < 0.01) {
                el.style.opacity = '0';
                el.style.visibility = 'hidden';
                el.style.pointerEvents = 'none';
                return;
            }

            const isNarrow = s.width < 768;
            const height = mix(DEPTH_HEIGHT) * s.height * (isNarrow ? narrowHeightScale : desktopHeightScale);
            const scale = height / s.baseHeight;
            const aspect = twinAspects[i] ?? 0.36;
            const rawX = mix(isNarrow ? DEPTH_X : desktopXStops);
            const xRatio = isNarrow
                ? depth < 0
                    ? 0.5 + (rawX - 0.744) * 1.6
                    : 0.5 + (rawX - 0.744) * 0.82
                : rawX;
            const feetRatio = isNarrow ? mix(DEPTH_FEET) + 0.015 : mix(DEPTH_FEET) + desktopFeetOffset;
            const x = xRatio * s.width - height * aspect * 0.5;
            const y = feetRatio * s.height - height;
            const blur = Math.round(mix(DEPTH_BLUR) * 2) / 2;
            const effectiveBlur = blur < 0.5 ? 0 : Math.min(24, Math.round(blur / Math.max(0.35, scale)));
            const nextFilter = effectiveBlur === 0 ? 'none' : `blur(${effectiveBlur}px)`;

            el.style.visibility = 'visible';
            el.style.pointerEvents = 'auto';
            el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;
            if (el.dataset.lastFilter !== nextFilter) {
                el.dataset.lastFilter = nextFilter;
                el.style.filter = nextFilter;
            }
            el.style.opacity = opacity.toFixed(3);
            el.style.zIndex = String(100 - Math.round(depth * 10));
        });

        const front = wrap(Math.round(s.position), twinCount);
        setActiveTwinIndex((previous) => (previous === front ? previous : front));
    }, [models, twinAspects, twinCount, desktopXStops, desktopHeightScale, desktopFeetOffset, narrowHeightScale]);

    const measure = useCallback(() => {
        const stage = stageRef.current;
        if (!stage) {
            return;
        }
        const s = sim.current;
        s.width = stage.clientWidth;
        s.height = stage.clientHeight;
        s.baseHeight = s.height * 1.2;

        twinAspects.forEach((aspect, i) => {
            const el = modelRefs.current[i];
            if (el) {
                el.style.width = `${(s.baseHeight * aspect).toFixed(1)}px`;
                el.style.height = `${s.baseHeight.toFixed(1)}px`;
            }
        });

        s.dirty = true;
        paint();
        wakeRef.current();
    }, [paint, twinAspects]);

    useEffect(() => {
        measure();
        const stage = stageRef.current;
        if (!stage) {
            return;
        }
        const observer = new ResizeObserver(measure);
        observer.observe(stage);
        return () => observer.disconnect();
    }, [measure]);

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage || typeof IntersectionObserver === 'undefined') {
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => setOnScreen(entry.isIntersecting),
            { threshold: 0.05 },
        );
        observer.observe(stage);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!running || !onScreen) {
            wakeRef.current = () => {};
            return;
        }
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const s = sim.current;
        s.lastTime = 0;
        s.dirty = true;
        let frame = 0;
        let disposed = false;

        const tick = (now: number) => {
            frame = 0;
            if (disposed) {
                return;
            }
            const dt = s.lastTime ? Math.min(50, now - s.lastTime) : 16;
            s.lastTime = now;
            const before = s.position;

            s.position = reduced ? s.target : s.position + (s.target - s.position) * (1 - Math.exp(-dt * FOLLOW_RATE));
            if (Math.abs(s.target - s.position) < 0.0004) {
                s.position = s.target;
            }
            if (s.position !== before || s.dirty) {
                s.dirty = false;
                paint();
            }

            const dx = s.pointerX - s.cursorX;
            const dy = s.pointerY - s.cursorY;
            const cursorMoving = Boolean(cursorRef.current && (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05));
            if (cursorMoving && cursorRef.current) {
                s.cursorX += dx * CURSOR_FOLLOW;
                s.cursorY += dy * CURSOR_FOLLOW;
                cursorRef.current.style.transform = `translate3d(${s.cursorX.toFixed(1)}px,${s.cursorY.toFixed(1)}px,0)`;
            }

            const modelMoving = s.position !== s.target || s.dirty || s.pressed;
            if (modelMoving || cursorMoving) {
                frame = requestAnimationFrame(tick);
            } else {
                s.lastTime = 0;
            }
        };

        const wake = () => {
            if (!disposed && !frame) {
                frame = requestAnimationFrame(tick);
            }
        };
        wakeRef.current = wake;
        wake();

        return () => {
            disposed = true;
            wakeRef.current = () => {};
            if (frame) {
                cancelAnimationFrame(frame);
            }
        };
    }, [running, onScreen, paint]);

    useEffect(() => {
        if (!running || !onScreen) {
            return;
        }
        const timer = window.setInterval(() => {
            const s = sim.current;
            if (!s.pressed && s.hoveredModel < 0 && !document.hidden) {
                s.target = Math.round(s.target) + 1;
                wakeRef.current();
            }
        }, AUTO_ADVANCE_MS);
        return () => window.clearInterval(timer);
    }, [running, onScreen]);

    const stepLook = useCallback((delta: number) => {
        sim.current.target = Math.round(sim.current.target) + delta;
        wakeRef.current();
    }, []);

    const focusTwin = useCallback(
        (index: number) => {
            const s = sim.current;
            const current = Math.round(s.target);
            let delta = wrap(index - current, twinCount);
            if (delta > twinCount / 2) {
                delta -= twinCount;
            }
            s.target = current + delta;
            s.dirty = true;
            wakeRef.current();
        },
        [twinCount],
    );

    const setHoveredModel = (index: number) => {
        sim.current.hoveredModel = index;
        setHoveredTwinIndex(index >= 0 ? index : null);
    };

    const modelIndexAt = (target: EventTarget | null): number => {
        const el = (target as HTMLElement | null)?.closest<HTMLElement>('[data-twin-model]');
        return el ? Number(el.dataset.twinModel) : -1;
    };

    const applyHover = (modelIndex: number) => {
        const isFront = modelIndex >= 0 && modelIndex === wrap(Math.round(sim.current.position), twinCount);
        setHoveredModel(isFront ? modelIndex : -1);
        setCursorMode(isFront ? (models[modelIndex]?.isCopyrightSold ? 'view' : 'buy') : 'drag');
    };

    const onPointerEnter = (event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'mouse' || !stageRef.current) {
            return;
        }
        const rect = stageRef.current.getBoundingClientRect();
        const s = sim.current;
        s.pointerX = s.cursorX = event.clientX - rect.left;
        s.pointerY = s.cursorY = event.clientY - rect.top;
        if (cursorRef.current) {
            cursorRef.current.style.transform = `translate3d(${s.cursorX.toFixed(1)}px,${s.cursorY.toFixed(1)}px,0)`;
        }
        if ((event.target as HTMLElement | null)?.closest('button, a, [data-twin-cursor-free]')) {
            setCursorMode('hidden');
        } else {
            setCursorMode('drag');
        }
        wakeRef.current();
    };

    const onPointerLeave = () => {
        setHoveredModel(-1);
        setCursorMode('hidden');
    };

    const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
        if (!stageRef.current) {
            return;
        }
        const s = sim.current;
        const rect = stageRef.current.getBoundingClientRect();
        s.pointerX = event.clientX - rect.left;
        s.pointerY = event.clientY - rect.top;
        wakeRef.current();

        if (s.pressed) {
            const pull = Math.max(150, s.width * 0.2);
            const dx = event.clientX - s.pressX;
            s.travelled = Math.max(s.travelled, Math.abs(dx));
            s.target = s.pressTarget + dx / pull;
            if (event.pointerType === 'mouse' && s.travelled >= CLICK_SLOP_PX) {
                setCursorMode('dragging');
            }
            return;
        }

        if (event.pointerType === 'mouse') {
            if ((event.target as HTMLElement | null)?.closest('button, a, [data-twin-cursor-free]')) {
                setHoveredModel(-1);
                setCursorMode('hidden');
            } else {
                applyHover(modelIndexAt(event.target));
            }
        }
    };

    const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
        if ((event.target as HTMLElement | null)?.closest('button, a, [data-twin-cursor-free]')) {
            return;
        }
        const s = sim.current;
        s.pressed = true;
        s.pressX = event.clientX;
        s.pressTarget = s.target;
        s.travelled = 0;
        event.currentTarget.setPointerCapture(event.pointerId);
        if (event.pointerType === 'mouse') {
            setCursorMode((mode) => (mode === 'drag' ? 'dragging' : mode));
        }
        wakeRef.current();
    };

    const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
        const s = sim.current;
        if (!s.pressed) {
            return;
        }
        s.pressed = false;
        s.target = Math.round(s.target);
        wakeRef.current();

        const hit = document
            .elementsFromPoint(event.clientX, event.clientY)
            .find((el): el is HTMLElement => el instanceof HTMLElement && el.dataset.twinModel !== undefined);
        const hitIndex = hit ? Number(hit.dataset.twinModel) : -1;

        if (s.travelled < CLICK_SLOP_PX && hitIndex >= 0 && event.type !== 'pointercancel') {
            const isFront = hitIndex === wrap(Math.round(s.position), twinCount);
            focusTwin(hitIndex);
            if (isFront) {
                onOpenTwinRef.current(hitIndex);
            }
        }
        if (event.pointerType === 'mouse') {
            applyHover(hitIndex);
        }
    };

    return {
        stageRef,
        modelRefs,
        cursorRef,
        activeTwinIndex,
        cursorMode,
        hoveredTwinIndex,
        stepLook,
        focusTwin,
        stageHandlers: {
            onPointerEnter,
            onPointerLeave,
            onPointerMove,
            onPointerDown,
            onPointerUp,
            onPointerCancel: onPointerUp,
        },
    };
}
