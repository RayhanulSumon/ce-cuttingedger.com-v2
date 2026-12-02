import { useEffect, useRef } from 'react';
import { ENTRANCE_RAMP_MS, LANE_CONFIGS } from './constants';
import { LaneState, Tile } from './types';

interface UseShowcaseMarqueeOptions {
    active: boolean;
    inView: boolean;
    isOverlayOpen: boolean;
    columns: Tile[][];
}

export function useShowcaseMarquee({
    active,
    inView,
    isOverlayOpen,
    columns,
}: UseShowcaseMarqueeOptions) {
    const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
    const pausedRefs = useRef<[boolean, boolean, boolean]>([false, false, false]);
    const laneStateRef = useRef<LaneState[]>([
        { offset: 0, loopHeight: 0, factor: 1, seeded: false },
        { offset: 0, loopHeight: 0, factor: 1, seeded: false },
        { offset: 0, loopHeight: 0, factor: 1, seeded: false },
    ]);

    // Measure half-track loop heights out of band via ResizeObserver so the RAF loop never reads layout.
    useEffect(() => {
        const measureTracks = () => {
            trackRefs.current.forEach((track, i) => {
                if (!track) {
                    return;
                }
                const half = track.scrollHeight / 2;
                if (half <= 0) {
                    return;
                }
                const lane = laneStateRef.current[i];
                lane.loopHeight = half;
                if (!lane.seeded) {
                    lane.seeded = true;
                    lane.offset = -half * LANE_CONFIGS[i].seedFraction;
                } else {
                    lane.offset = ((lane.offset % half) - half) % half;
                }
                track.style.transform = `translate3d(0, ${lane.offset.toFixed(2)}px, 0)`;
            });
        };

        measureTracks();
        const observer = new ResizeObserver(measureTracks);
        trackRefs.current.forEach((track) => {
            if (track) {
                observer.observe(track);
            }
        });
        return () => observer.disconnect();
    }, [columns]);

    // Single RAF engine driving all 3 marquee lanes with entrance ramp and smooth hover deceleration.
    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            trackRefs.current.forEach((track) => {
                if (track) {
                    track.style.transform = 'translate3d(0, 0, 0)';
                }
            });
            return;
        }

        if (!active || !inView || isOverlayOpen) {
            return;
        }

        let rafId = 0;
        let lastTime = 0;
        let startTime = 0;
        let disposed = false;

        const onVisibilityChange = () => {
            if (!document.hidden) {
                lastTime = 0;
            }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);

        const tick = (now: number) => {
            if (disposed) {
                return;
            }
            if (!document.hidden) {
                if (!startTime) {
                    startTime = now;
                }
                const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
                lastTime = now;

                const rampT = Math.min(1, (now - startTime) / ENTRANCE_RAMP_MS);
                const ramp = 1 - Math.pow(1 - rampT, 3);
                const brakeLerp = 1 - Math.exp(-8 * dt);

                for (let i = 0; i < LANE_CONFIGS.length; i++) {
                    const track = trackRefs.current[i];
                    const lane = laneStateRef.current[i];
                    if (!track || lane.loopHeight <= 0) {
                        continue;
                    }
                    const cfg = LANE_CONFIGS[i];
                    const targetFactor = pausedRefs.current[i] ? 0 : 1;
                    lane.factor += (targetFactor - lane.factor) * brakeLerp;
                    if (Math.abs(targetFactor - lane.factor) < 0.002) {
                        lane.factor = targetFactor;
                    }

                    const delta = cfg.direction * cfg.speedPxPerSec * ramp * lane.factor * dt;
                    if (delta !== 0) {
                        let next = lane.offset + delta;
                        while (next >= 0) {
                            next -= lane.loopHeight;
                        }
                        while (next < -lane.loopHeight) {
                            next += lane.loopHeight;
                        }
                        lane.offset = next;
                        track.style.transform = `translate3d(0, ${next.toFixed(2)}px, 0)`;
                    }
                }
            } else {
                lastTime = 0;
            }

            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);
        return () => {
            disposed = true;
            cancelAnimationFrame(rafId);
            document.removeEventListener('visibilitychange', onVisibilityChange);
        };
    }, [active, inView, isOverlayOpen]);

    return { trackRefs, pausedRefs };
}
