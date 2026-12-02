import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ServiceSlide } from './types';

interface ServiceCardSliderProps {
    slides: ServiceSlide[];
}

export function ServiceCardSlider({ slides }: ServiceCardSliderProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (slides.length <= 1 || paused) {
            return;
        }
        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => window.clearInterval(timer);
    }, [slides.length, paused]);

    const current = slides[activeIndex] ?? slides[0];
    if (!current) {
        return null;
    }

    const prevSlide = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
    const nextSlide = () => setActiveIndex((prev) => (prev + 1) % slides.length);

    return (
        <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="rounded-2xl bg-surface border border-ink/10 overflow-hidden shadow-sm"
        >
            <div className="relative aspect-[16/11] bg-secondary overflow-hidden">
                <img
                    src={current.image}
                    alt={current.title}
                    className="w-full h-full object-cover transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20 pointer-events-none" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
                    <span className="px-2.5 py-1 rounded-full bg-primary text-primary-foreground text-2xs font-bold uppercase tracking-wider shadow-xs">
                        {current.tag}
                    </span>

                    {slides.length > 1 && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={prevSlide}
                                aria-label="Previous service"
                                className="w-7 h-7 rounded-full bg-black/50 hover:bg-primary text-primary-foreground flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={nextSlide}
                                aria-label="Next service"
                                className="w-7 h-7 rounded-full bg-black/50 hover:bg-primary text-primary-foreground flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="absolute bottom-3.5 left-4 right-4 z-10 text-white">
                    <h4 className="text-base sm:text-lg font-display font-bold leading-snug">
                        {current.title}
                    </h4>
                    <p className="mt-1 text-xs text-white/80 line-clamp-2 leading-relaxed">
                        {current.subtitle}
                    </p>
                    <Link
                        href={current.href}
                        prefetch
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-white transition-colors"
                    >
                        <span>Explore Service</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>

            {slides.length > 1 && (
                <div className="px-4 py-2.5 bg-surface border-t border-ink/10 flex items-center justify-between">
                    <span className="text-2xs font-medium text-subtle uppercase tracking-wider">
                        Our Capabilities
                    </span>
                    <div className="flex items-center gap-1.5">
                        {slides.map((slide, idx) => (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => setActiveIndex(idx)}
                                aria-label={`Show ${slide.title}`}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                    idx === activeIndex ? 'w-5 bg-primary' : 'w-1.5 bg-ink/20 hover:bg-ink/40'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
