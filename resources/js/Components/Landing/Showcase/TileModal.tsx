import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { EASE_OUT_QUART } from '../shared';
import { Tile } from './types';

interface TileModalProps {
    tile: Tile | null;
    onClose: () => void;
}

/** Detail card for a tile: what it is, plus the pages it leads to. */
export function TileModal({ tile, onClose }: TileModalProps) {
    useEffect(() => {
        if (!tile) {
            return;
        }
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown, true);
        };
    }, [tile, onClose]);

    if (typeof document === 'undefined') {
        return null;
    }

    return createPortal(
        <AnimatePresence>
            {tile && (
                <motion.div
                    className="fixed inset-0 z-[500] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={onClose}
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label={tile.title}
                        data-scrollable
                        className="relative grid max-h-[min(88dvh,680px)] w-full max-w-3xl overflow-y-auto rounded-3xl bg-surface shadow-2xl sm:grid-cols-[0.9fr_1.1fr]"
                        initial={{ y: 24, scale: 0.97, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ y: 16, scale: 0.98, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE_OUT_QUART }}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div
                            className="relative min-h-[200px] overflow-hidden bg-surface-2 sm:min-h-[360px]"
                            style={tile.kind === 'color' ? { backgroundColor: tile.bg, color: tile.fg } : undefined}
                        >
                            {tile.kind === 'photo' ? (
                                <img src={tile.image} alt={tile.title} decoding="async" className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full flex-col justify-between p-6">
                                    <span className="text-xs font-semibold uppercase tracking-[0.25em] opacity-70">{tile.label}</span>
                                    <span className="text-4xl font-black uppercase leading-[0.95] tracking-[-0.03em]">{tile.title}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col justify-center p-6 sm:p-9">
                            <p className="text-2xs font-semibold uppercase tracking-[0.25em] text-subtle">{tile.label}</p>
                            <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-ink sm:text-3xl">{tile.title}</h3>
                            <p className="mt-3 text-base leading-relaxed text-ink-2">{tile.description}</p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                {tile.actions.map((action, i) => (
                                    <Link
                                        key={action.href}
                                        href={action.href}
                                        prefetch
                                        className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold transition-all duration-200 active:scale-[0.98] sm:h-11 sm:text-sm ${
                                            i === 0
                                                ? 'bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_color-mix(in_srgb,var(--color-primary)_75%,transparent)] hover:bg-primary-hover'
                                                : 'border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-surface'
                                        }`}
                                    >
                                        {action.label}
                                        <ArrowUpRight size={15} />
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-ink text-surface shadow-lg transition-transform duration-300 hover:rotate-90"
                        >
                            <X size={18} />
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    );
}
