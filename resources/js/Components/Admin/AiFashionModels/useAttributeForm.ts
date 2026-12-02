import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import type { AiFashionModelAttributeItem, AttributeFormValues } from './types';

function createDefaultAttributeValues(sortOrder: number): AttributeFormValues {
    return {
        name: '',
        inputType: 'select',
        optionsText: 'Option 1, Option 2, Option 3',
        allowCustom: true,
        customLabel: 'Custom',
        placeholder: 'Enter custom value...',
        isRequired: true,
        isActive: true,
        sortOrder,
    };
}

export function useAttributeForm(attributesCount: number) {
    const [isOpen, setIsOpen] = useState(false);
    const [editingAttr, setEditingAttr] = useState<AiFashionModelAttributeItem | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [values, setValues] = useState<AttributeFormValues>(() => createDefaultAttributeValues(1));

    const updateField = <K extends keyof AttributeFormValues>(
        key: K,
        value: AttributeFormValues[K],
    ) => {
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    const openCreate = () => {
        setEditingAttr(null);
        setValues(createDefaultAttributeValues(attributesCount + 1));
        setIsOpen(true);
    };

    const openEdit = (attr: AiFashionModelAttributeItem) => {
        setEditingAttr(attr);
        setValues({
            name: attr.name,
            inputType: attr.inputType,
            optionsText: attr.options.join(', '),
            allowCustom: attr.allowCustom,
            customLabel: attr.customLabel || 'Custom',
            placeholder: attr.placeholder || '',
            isRequired: attr.isRequired ?? true,
            isActive: attr.isActive ?? true,
            sortOrder: attr.sortOrder ?? 1,
        });
        setIsOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        const parsedOptions = values.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

        const url = editingAttr?.id
            ? `/admin/ai-fashion-models/attributes/${editingAttr.id}`
            : '/admin/ai-fashion-models/attributes';

        router.post(
            url,
            {
                name: values.name,
                input_type: values.inputType,
                options: parsedOptions,
                allow_custom: values.allowCustom,
                custom_label: values.customLabel,
                placeholder: values.placeholder,
                is_required: values.isRequired,
                is_active: values.isActive,
                sort_order: values.sortOrder,
            },
            {
                preserveScroll: true,
                onSuccess: () => setIsOpen(false),
                onFinish: () => setIsSaving(false),
            },
        );
    };

    return {
        isOpen,
        setIsOpen,
        editingAttr,
        isSaving,
        values,
        updateField,
        openCreate,
        openEdit,
        handleSubmit,
    };
}
