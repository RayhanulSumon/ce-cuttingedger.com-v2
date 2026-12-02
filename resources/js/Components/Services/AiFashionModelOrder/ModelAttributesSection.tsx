import React, { useMemo, useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { AiFashionModelAttributeItem } from '@/Components/Landing/AiFashionModels/twins';
import {
    StudioBackgroundSelector,
    type StudioBackgroundValue,
} from '../StudioBackgroundSelector';
import { CORE_ATTR_SLUGS } from './constants';
import type { AttrValuesMap } from './types';

interface ModelAttributesSectionProps {
    twinAttributes: AiFashionModelAttributeItem[];
    attrValues: AttrValuesMap;
    onAttrValuesChange: React.Dispatch<React.SetStateAction<AttrValuesMap>>;
    studioBackground: StudioBackgroundValue;
    onStudioBackgroundChange: (val: StudioBackgroundValue) => void;
}

export function ModelAttributesSection({
    twinAttributes,
    attrValues,
    onAttrValuesChange,
    studioBackground,
    onStudioBackgroundChange,
}: ModelAttributesSectionProps) {
    const coreAttributes = useMemo(
        () => twinAttributes.filter((attr) => CORE_ATTR_SLUGS.includes(attr.slug)),
        [twinAttributes]
    );
    const advancedAttributes = useMemo(
        () => twinAttributes.filter((attr) => !CORE_ATTR_SLUGS.includes(attr.slug)),
        [twinAttributes]
    );

    const hasAdvancedValues = Boolean(
        attrValues.forehead?.selected ||
            attrValues.eye_shapes?.selected ||
            attrValues.lip?.selected ||
            attrValues.body_measurement?.Shoulder ||
            attrValues.body_measurement?.Chest ||
            attrValues.body_measurement?.Hip
    );
    const [showAdvancedSpecs, setShowAdvancedSpecs] = useState(hasAdvancedValues);

    const setUnitChoice = (slug: string, unit: string) => {
        onAttrValuesChange((prev) => ({
            ...prev,
            [slug]: {
                ...(prev[slug] ?? {}),
                unit,
                value: prev[slug]?.value ?? '',
            },
        }));
    };

    const setUnitValue = (slug: string, value: string) => {
        onAttrValuesChange((prev) => ({
            ...prev,
            [slug]: { ...(prev[slug] ?? {}), value },
        }));
    };

    const setSelectOption = (slug: string, selected: string) => {
        onAttrValuesChange((prev) => ({
            ...prev,
            [slug]: {
                selected,
                customValue: prev[slug]?.customValue ?? '',
            },
        }));
    };

    const setSelectCustomValue = (slug: string, customValue: string) => {
        onAttrValuesChange((prev) => ({
            ...prev,
            [slug]: { ...(prev[slug] ?? {}), customValue },
        }));
    };

    const setMultiFieldValue = (slug: string, fieldName: string, val: string) => {
        onAttrValuesChange((prev) => ({
            ...prev,
            [slug]: { ...(prev[slug] ?? {}), [fieldName]: val },
        }));
    };

    return (
        <section className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/10 pb-2">
                <div>
                    <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                        Step 03
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                        Model Traits &amp; Build
                    </h2>
                </div>
                <span className="text-2xs text-subtle">
                    Core characteristics for your custom twin
                </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {coreAttributes.map((attr) => {
                    const currentVal = attrValues[attr.slug] ?? {};
                    const activeUnit = currentVal.unit || attr.options[0] || 'ft';
                    const customOption = attr.customLabel || 'Custom';

                    return (
                        <div key={attr.slug}>
                            <label className="block text-xs font-bold text-ink">
                                {attr.name}
                                {attr.isRequired && <span className="ml-1 text-primary">*</span>}
                            </label>

                            {attr.inputType === 'unit_input' && (
                                <div className="mt-1 flex items-center gap-1.5">
                                    <input
                                        type="text"
                                        value={currentVal.value ?? ''}
                                        onChange={(e) => {
                                            if (!currentVal.unit) {
                                                setUnitChoice(attr.slug, activeUnit);
                                            }
                                            setUnitValue(attr.slug, e.target.value);
                                        }}
                                        placeholder={
                                            activeUnit === 'ft' ? "e.g. 5' 9\"" : 'e.g. 69 in'
                                        }
                                        className="h-9 min-w-0 flex-1 rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:bg-surface focus:outline-none"
                                    />
                                    <div className="inline-flex h-9 shrink-0 items-center rounded-xl border border-ink/15 bg-surface-2 p-0.5">
                                        {attr.options.map((unitOption) => (
                                            <button
                                                key={unitOption}
                                                type="button"
                                                onClick={() => setUnitChoice(attr.slug, unitOption)}
                                                className={`h-full cursor-pointer rounded-lg px-2 text-2xs font-bold uppercase transition-all ${
                                                    activeUnit === unitOption
                                                        ? 'bg-ink text-white'
                                                        : 'text-subtle hover:text-ink'
                                                }`}
                                            >
                                                {unitOption}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {attr.inputType === 'select' && (
                                <div className="mt-1 space-y-1.5">
                                    <select
                                        value={currentVal.selected ?? ''}
                                        onChange={(e) => setSelectOption(attr.slug, e.target.value)}
                                        className="h-9 w-full cursor-pointer rounded-xl border border-ink/15 bg-surface-2 px-3 text-xs font-medium text-ink focus:border-primary focus:bg-surface focus:outline-none"
                                    >
                                        <option value="">Select {attr.name.toLowerCase()}...</option>
                                        {attr.options.map((optionLabel) => (
                                            <option key={optionLabel} value={optionLabel}>
                                                {optionLabel}
                                            </option>
                                        ))}
                                        {attr.allowCustom && (
                                            <option value={customOption}>{customOption}</option>
                                        )}
                                    </select>

                                    {attr.allowCustom && currentVal.selected === customOption && (
                                        <input
                                            type="text"
                                            value={currentVal.customValue ?? ''}
                                            onChange={(e) =>
                                                setSelectCustomValue(attr.slug, e.target.value)
                                            }
                                            placeholder={
                                                attr.placeholder ||
                                                `Enter custom ${attr.name.toLowerCase()}...`
                                            }
                                            className="h-8.5 w-full rounded-xl border border-primary/40 bg-surface-2 px-3 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:bg-surface focus:outline-none"
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <StudioBackgroundSelector
                value={studioBackground}
                onChange={onStudioBackgroundChange}
            />

            {advancedAttributes.length > 0 && (
                <div className="mt-3.5 border-t border-ink/10 pt-2">
                    <button
                        type="button"
                        onClick={() => setShowAdvancedSpecs((prev) => !prev)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-1.5 text-left text-xs font-bold text-subtle transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                        <span className="flex items-center gap-2">
                            <SlidersHorizontal size={13} className="text-primary" />
                            <span>Fine-Tuning: Facial Features &amp; Measurements</span>
                            <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-2xs font-normal text-subtle">
                                Optional
                            </span>
                        </span>
                        <ChevronDown
                            size={13}
                            className={`text-subtle transition-transform duration-200 ${
                                showAdvancedSpecs ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    {showAdvancedSpecs && (
                        <div className="mt-2.5 space-y-3 rounded-xl border border-ink/10 bg-surface-2/40 p-3">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {advancedAttributes
                                    .filter((attr) => attr.inputType !== 'multi_input')
                                    .map((attr) => {
                                        const currentVal = attrValues[attr.slug] ?? {};
                                        const customOption = attr.customLabel || 'Custom';

                                        return (
                                            <div key={attr.slug}>
                                                <label className="block text-2xs font-bold text-ink">
                                                    {attr.name}
                                                </label>
                                                <div className="mt-1 space-y-1.5">
                                                    <select
                                                        value={currentVal.selected ?? ''}
                                                        onChange={(e) =>
                                                            setSelectOption(attr.slug, e.target.value)
                                                        }
                                                        className="h-8.5 w-full cursor-pointer rounded-xl border border-ink/15 bg-surface px-2.5 text-xs font-medium text-ink focus:border-primary focus:outline-none"
                                                    >
                                                        <option value="">
                                                            Select {attr.name.toLowerCase()}...
                                                        </option>
                                                        {attr.options.map((optionLabel) => (
                                                            <option
                                                                key={optionLabel}
                                                                value={optionLabel}
                                                            >
                                                                {optionLabel}
                                                            </option>
                                                        ))}
                                                        {attr.allowCustom && (
                                                            <option value={customOption}>
                                                                {customOption}
                                                            </option>
                                                        )}
                                                    </select>

                                                    {attr.allowCustom &&
                                                        currentVal.selected === customOption && (
                                                            <input
                                                                type="text"
                                                                value={currentVal.customValue ?? ''}
                                                                onChange={(e) =>
                                                                    setSelectCustomValue(
                                                                        attr.slug,
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder={
                                                                    attr.placeholder ||
                                                                    `Enter custom ${attr.name.toLowerCase()}...`
                                                                }
                                                                className="h-8 w-full rounded-xl border border-primary/40 bg-surface px-2.5 text-xs text-ink placeholder:text-subtle/60 focus:border-primary focus:outline-none"
                                                            />
                                                        )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>

                            {advancedAttributes
                                .filter((attr) => attr.inputType === 'multi_input')
                                .map((attr) => {
                                    const currentVal = attrValues[attr.slug] ?? {};
                                    return (
                                        <div
                                            key={attr.slug}
                                            className="border-t border-ink/10 pt-2.5"
                                        >
                                            <label className="block text-2xs font-bold text-ink">
                                                {attr.name}
                                            </label>
                                            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                                                {attr.options.map((fieldLabel) => (
                                                    <div key={fieldLabel}>
                                                        <label className="block text-2xs font-semibold uppercase tracking-wider text-subtle">
                                                            {fieldLabel}
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentVal[fieldLabel] ?? ''}
                                                            onChange={(e) =>
                                                                setMultiFieldValue(
                                                                    attr.slug,
                                                                    fieldLabel,
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder={
                                                                attr.placeholder || 'in / cm'
                                                            }
                                                            className="mt-0.5 h-8 w-full rounded-xl border border-ink/15 bg-surface px-2.5 text-xs text-ink placeholder:text-subtle/50 focus:border-primary focus:outline-none"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
