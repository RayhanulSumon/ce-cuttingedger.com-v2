import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';

export interface StudioBackgroundValue {
    mode: 'solid' | 'gradient';
    label: string;
    css: string;
    solidColor: string;
    gradientStart: string;
    gradientEnd: string;
    gradientType: 'linear' | 'radial';
}

export const COMMON_SOLID_BACKGROUNDS: { name: string; hex: string }[] = [
    { name: 'Pure White', hex: '#FFFFFF' },
    { name: 'Studio Grey', hex: '#F5F5F7' },
    { name: 'Warm Cream', hex: '#F4EFE6' },
    { name: 'Cool Mist', hex: '#E5E7EB' },
    { name: 'Sand Taupe', hex: '#D6CFC7' },
    { name: 'Charcoal', hex: '#27272A' },
    { name: 'Jet Black', hex: '#0F0F11' },
];

export const COMMON_GRADIENT_BACKGROUNDS: {
    name: string;
    start: string;
    end: string;
    type: 'linear' | 'radial';
    css: string;
}[] = [
    {
        name: 'Studio Radial',
        start: '#FFFFFF',
        end: '#EAECEF',
        type: 'radial',
        css: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #EAECEF 100%)',
    },
    {
        name: 'Warm Sand',
        start: '#FAF7F2',
        end: '#E7DDD0',
        type: 'linear',
        css: 'linear-gradient(180deg, #FAF7F2 0%, #E7DDD0 100%)',
    },
    {
        name: 'Cool Slate',
        start: '#F1F5F9',
        end: '#CBD5E1',
        type: 'linear',
        css: 'linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 100%)',
    },
    {
        name: 'Soft Lavender',
        start: '#FDF2F8',
        end: '#EFE7FA',
        type: 'linear',
        css: 'linear-gradient(180deg, #FDF2F8 0%, #EFE7FA 100%)',
    },
    {
        name: 'Dark Spotlight',
        start: '#3F3F46',
        end: '#18181B',
        type: 'radial',
        css: 'radial-gradient(circle at 50% 30%, #3F3F46 0%, #18181B 100%)',
    },
];

export const DEFAULT_STUDIO_BACKGROUND: StudioBackgroundValue = {
    mode: 'solid',
    label: 'Studio Grey (#F5F5F7)',
    css: '#F5F5F7',
    solidColor: '#F5F5F7',
    gradientStart: '#FAF7F2',
    gradientEnd: '#E7DDD0',
    gradientType: 'linear',
};

export function buildGradientCss(
    start: string,
    end: string,
    type: 'linear' | 'radial'
): string {
    return type === 'radial'
        ? `radial-gradient(circle at 50% 35%, ${start} 0%, ${end} 100%)`
        : `linear-gradient(180deg, ${start} 0%, ${end} 100%)`;
}

function SwatchHoverPreview({
    name,
    subtitle,
    css,
    alignLeft = false,
}: {
    name: string;
    subtitle: string;
    css: string;
    alignLeft?: boolean;
}) {
    return (
        <div
            className={`pointer-events-none absolute bottom-full z-50 mb-2.5 w-44 opacity-0 transition-all duration-150 group-hover/swatch:opacity-100 ${
                alignLeft ? 'left-0 translate-x-0' : 'left-1/2 -translate-x-1/2'
            }`}
        >
            <div className="rounded-2xl border border-line bg-surface p-2 text-left shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                <div
                    className="h-24 w-full rounded-xl border border-ink/15 shadow-inner"
                    style={{ background: css }}
                />
                <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                    <span className="truncate text-[11px] font-bold text-ink">{name}</span>
                    <span className="shrink-0 font-mono text-[9.5px] font-medium text-subtle">
                        {subtitle}
                    </span>
                </div>
            </div>
        </div>
    );
}

interface StudioBackgroundSelectorProps {
    value: StudioBackgroundValue;
    onChange: (next: StudioBackgroundValue) => void;
}

export function StudioBackgroundSelector({
    value,
    onChange,
}: StudioBackgroundSelectorProps) {
    const [showCustomGradient, setShowCustomGradient] = useState(false);

    const isCustomSolid =
        value.mode === 'solid' &&
        !COMMON_SOLID_BACKGROUNDS.some(
            (c) => c.hex.toUpperCase() === value.solidColor.toUpperCase()
        );

    const isCustomGradient =
        value.mode === 'gradient' &&
        !COMMON_GRADIENT_BACKGROUNDS.some((g) => g.css === value.css);

    const handleSolidSelect = (name: string, hex: string) => {
        setShowCustomGradient(false);
        onChange({
            ...value,
            mode: 'solid',
            solidColor: hex,
            css: hex,
            label: `${name} (${hex.toUpperCase()})`,
        });
    };

    const handleCustomSolidChange = (hex: string) => {
        const cleanHex = hex.startsWith('#') ? hex : `#${hex}`;
        onChange({
            ...value,
            mode: 'solid',
            solidColor: cleanHex,
            css: cleanHex,
            label: `Custom (${cleanHex.toUpperCase()})`,
        });
    };

    const handleGradientPresetSelect = (preset: (typeof COMMON_GRADIENT_BACKGROUNDS)[number]) => {
        setShowCustomGradient(false);
        onChange({
            ...value,
            mode: 'gradient',
            gradientStart: preset.start,
            gradientEnd: preset.end,
            gradientType: preset.type,
            css: preset.css,
            label: `${preset.name} Gradient`,
        });
    };

    const handleCustomGradientUpdate = (
        start: string,
        end: string,
        type: 'linear' | 'radial'
    ) => {
        const css = buildGradientCss(start, end, type);
        onChange({
            ...value,
            mode: 'gradient',
            gradientStart: start,
            gradientEnd: end,
            gradientType: type,
            css,
            label: `Custom Gradient (${start.toUpperCase()} → ${end.toUpperCase()})`,
        });
    };

    return (
        <div className="mt-3.5 border-t border-ink/10 pt-3">
            {/* Compact Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-ink">Studio Background</span>
                    <span className="text-subtle">•</span>
                    <span className="font-medium text-subtle">{value.label}</span>
                </div>

                {/* Minimal Solid / Gradient Segmented Toggle */}
                <div className="inline-flex rounded-lg border border-ink/12 bg-surface-2 p-0.5 text-[11px] font-bold">
                    <button
                        type="button"
                        onClick={() => {
                            setShowCustomGradient(false);
                            if (value.mode !== 'solid') {
                                handleSolidSelect('Studio Grey', value.solidColor || '#F5F5F7');
                            }
                        }}
                        className={`cursor-pointer rounded-md px-2.5 py-0.5 transition-all ${
                            value.mode === 'solid'
                                ? 'bg-surface text-ink shadow-2xs'
                                : 'text-subtle hover:text-ink'
                        }`}
                    >
                        Solid
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (value.mode !== 'gradient') {
                                handleGradientPresetSelect(COMMON_GRADIENT_BACKGROUNDS[0]);
                            }
                        }}
                        className={`cursor-pointer rounded-md px-2.5 py-0.5 transition-all ${
                            value.mode === 'gradient'
                                ? 'bg-surface text-ink shadow-2xs'
                                : 'text-subtle hover:text-ink'
                        }`}
                    >
                        Gradient
                    </button>
                </div>
            </div>

            {/* Single Clean Swatch Row with Large Hover Preview */}
            {value.mode === 'solid' ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    {COMMON_SOLID_BACKGROUNDS.map((color, idx) => {
                        const active =
                            value.solidColor.toUpperCase() === color.hex.toUpperCase();
                        const isDark = color.hex === '#0F0F11' || color.hex === '#27272A';
                        return (
                            <div key={color.hex} className="group/swatch relative">
                                <button
                                    type="button"
                                    onClick={() => handleSolidSelect(color.name, color.hex)}
                                    aria-label={`${color.name} (${color.hex})`}
                                    className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full border transition-all ${
                                        active
                                            ? 'scale-105 border-primary ring-2 ring-primary/35 ring-offset-2 ring-offset-surface'
                                            : 'border-ink/20 hover:scale-110 hover:border-ink/40'
                                    }`}
                                    style={{ backgroundColor: color.hex }}
                                >
                                    {active && (
                                        <Check
                                            size={12}
                                            strokeWidth={3}
                                            className={isDark ? 'text-white' : 'text-ink'}
                                        />
                                    )}
                                </button>
                                <SwatchHoverPreview
                                    name={color.name}
                                    subtitle={color.hex}
                                    css={color.hex}
                                    alignLeft={idx <= 1}
                                />
                            </div>
                        );
                    })}

                    {/* Native Custom Color Swatch */}
                    <div className="group/swatch relative">
                        <label
                            className={`relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-all ${
                                isCustomSolid
                                    ? 'border-primary bg-primary/5 text-ink ring-1 ring-primary/30'
                                    : 'border-dashed border-ink/25 bg-surface text-subtle hover:border-primary/40 hover:text-ink'
                            }`}
                        >
                            <input
                                type="color"
                                value={
                                    /^#[0-9A-Fa-f]{6}$/.test(value.solidColor)
                                        ? value.solidColor
                                        : '#F5F5F7'
                                }
                                onChange={(e) => handleCustomSolidChange(e.target.value)}
                                className="sr-only"
                            />
                            <span
                                className="grid h-4 w-4 place-items-center rounded-full border border-ink/20"
                                style={{
                                    background: isCustomSolid
                                        ? value.solidColor
                                        : 'conic-gradient(from 90deg, #ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)',
                                }}
                            />
                            <span>{isCustomSolid ? value.solidColor.toUpperCase() : 'Custom'}</span>
                        </label>
                        {isCustomSolid && (
                            <SwatchHoverPreview
                                name="Custom Color"
                                subtitle={value.solidColor.toUpperCase()}
                                css={value.solidColor}
                            />
                        )}
                    </div>
                </div>
            ) : (
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    {COMMON_GRADIENT_BACKGROUNDS.map((preset, idx) => {
                        const active = !showCustomGradient && value.css === preset.css;
                        return (
                            <div key={preset.name} className="group/swatch relative">
                                <button
                                    type="button"
                                    onClick={() => handleGradientPresetSelect(preset)}
                                    aria-label={preset.name}
                                    className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full border transition-all ${
                                        active
                                            ? 'scale-105 border-primary ring-2 ring-primary/35 ring-offset-2 ring-offset-surface'
                                            : 'border-ink/20 hover:scale-110 hover:border-ink/40'
                                    }`}
                                    style={{ background: preset.css }}
                                >
                                    {active && (
                                        <Check
                                            size={12}
                                            strokeWidth={3}
                                            className={
                                                preset.name === 'Dark Spotlight'
                                                    ? 'text-white'
                                                    : 'text-ink'
                                            }
                                        />
                                    )}
                                </button>
                                <SwatchHoverPreview
                                    name={preset.name}
                                    subtitle={preset.type === 'radial' ? 'Radial' : 'Linear'}
                                    css={preset.css}
                                    alignLeft={idx <= 1}
                                />
                            </div>
                        );
                    })}

                    {/* Custom Gradient Toggle & Inline Pickers */}
                    <div className="group/swatch relative">
                        <button
                            type="button"
                            onClick={() => {
                                const nextOpen = !showCustomGradient;
                                setShowCustomGradient(nextOpen);
                                if (nextOpen) {
                                    handleCustomGradientUpdate(
                                        value.gradientStart,
                                        value.gradientEnd,
                                        value.gradientType
                                    );
                                }
                            }}
                            className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-all ${
                                showCustomGradient || isCustomGradient
                                    ? 'border-primary bg-primary/5 text-ink ring-1 ring-primary/30'
                                    : 'border-dashed border-ink/25 bg-surface text-subtle hover:border-primary/40 hover:text-ink'
                            }`}
                        >
                            <Plus size={12} />
                            <span>Custom</span>
                        </button>
                        {(showCustomGradient || isCustomGradient) && (
                            <SwatchHoverPreview
                                name="Custom Gradient"
                                subtitle={value.gradientType === 'radial' ? 'Radial' : 'Linear'}
                                css={buildGradientCss(
                                    value.gradientStart,
                                    value.gradientEnd,
                                    value.gradientType
                                )}
                            />
                        )}
                    </div>

                    {(showCustomGradient || isCustomGradient) && (
                        <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-ink/12 bg-surface-2/70 px-2.5 py-0.5 text-[11px]">
                            <label className="inline-flex cursor-pointer items-center gap-1 font-medium text-subtle hover:text-ink">
                                <span>From</span>
                                <input
                                    type="color"
                                    value={value.gradientStart}
                                    onChange={(e) =>
                                        handleCustomGradientUpdate(
                                            e.target.value,
                                            value.gradientEnd,
                                            value.gradientType
                                        )
                                    }
                                    className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                                />
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-1 font-medium text-subtle hover:text-ink">
                                <span>To</span>
                                <input
                                    type="color"
                                    value={value.gradientEnd}
                                    onChange={(e) =>
                                        handleCustomGradientUpdate(
                                            value.gradientStart,
                                            e.target.value,
                                            value.gradientType
                                        )
                                    }
                                    className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() =>
                                    handleCustomGradientUpdate(
                                        value.gradientStart,
                                        value.gradientEnd,
                                        value.gradientType === 'linear' ? 'radial' : 'linear'
                                    )
                                }
                                className="cursor-pointer rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-ink shadow-2xs hover:text-primary"
                            >
                                {value.gradientType === 'linear' ? 'Linear' : 'Radial'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
