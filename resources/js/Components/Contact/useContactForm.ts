import React, { useEffect, useMemo, useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import {
    ContactFieldName,
    ContactFormData,
    DEFAULT_CAPABILITY_OPTIONS,
    focusFirstInvalidField,
    validateContactField,
    validateContactSubmission,
} from './constants';

export function useContactForm() {
    const { url, props } = usePage<PageProps>();
    const { auth, settings, flash, capabilities_nav = [] } = props;

    const capabilityOptions = useMemo(
        () =>
            capabilities_nav.length > 0
                ? capabilities_nav.map((c) => c.title)
                : DEFAULT_CAPABILITY_OPTIONS,
        [capabilities_nav],
    );

    const query = new URLSearchParams(
        typeof window !== 'undefined' ? window.location.search : (url.split('?')[1] ?? ''),
    );
    const requestedService = query.get('service')?.trim() ?? '';
    const requestedCapability = query.get('capability')?.trim() ?? '';

    const matchedService = useMemo(() => {
        if (!requestedService) return capabilityOptions[0] ?? '2D Retouching';
        return (
            capabilityOptions.find(
                (o) =>
                    o.toLowerCase() === requestedService.toLowerCase() ||
                    o.toLowerCase().includes(requestedService.toLowerCase()),
            ) ??
            capabilityOptions[0] ??
            '2D Retouching'
        );
    }, [capabilityOptions, requestedService]);

    const initialMessage = requestedCapability
        ? `Interested in ${requestedCapability}. Please share turnaround and quote details for our upcoming batch.`
        : '';

    const [sampleCloudLink, setSampleCloudLink] = useState('');
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

    const { data, setData, post, processing, errors, clearErrors, reset } = useForm<ContactFormData>({
        name: auth?.user?.name ?? '',
        email: auth?.user?.email ?? '',
        phone: auth?.user?.phone ?? '',
        company: auth?.user?.company ?? '',
        service_interest: matchedService,
        message: initialMessage,
        honeypot: '',
    });

    const updateClientError = (field: string, value: string) => {
        const error = validateContactField(field, value);
        setClientErrors((prev) => {
            const next = { ...prev };
            if (error) next[field] = error;
            else delete next[field];
            return next;
        });
    };

    const getFieldError = (field: string): string | undefined =>
        touched[field] && clientErrors[field]
            ? clientErrors[field]
            : errors[field as keyof typeof errors];

    const handleBlur = (field: string) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        updateClientError(field, (data[field as keyof ContactFormData] as string) ?? '');
    };

    const handleFieldChange = (field: ContactFieldName, value: string) => {
        setData(field, value);
        if (errors[field]) clearErrors(field);
        if (touched[field]) updateClientError(field, value);
    };

    useEffect(() => {
        if (!requestedService && !requestedCapability) return;
        setData((prev) => ({
            ...prev,
            service_interest: requestedService ? matchedService : prev.service_interest,
            message: prev.message === '' && initialMessage ? initialMessage : prev.message,
        }));
    }, [requestedService, requestedCapability, matchedService, initialMessage, setData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const result = validateContactSubmission(data, touched);
        setTouched(result.touched);
        setClientErrors(result.errors);

        if (Object.keys(result.errors).length > 0) {
            focusFirstInvalidField(Object.keys(result.errors));
            return;
        }

        if (sampleCloudLink.trim()) {
            data.message = `${data.message}\n\n[Sample Assets / Reference Link]:\n${sampleCloudLink.trim()}`;
        }

        post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                reset('message');
                setSampleCloudLink('');
                setTouched({});
                setClientErrors({});
            },
            onError: (errs) => focusFirstInvalidField(Object.keys(errs)),
        });
    };

    return {
        settings,
        flash,
        capabilityOptions,
        data,
        setData,
        processing,
        errors,
        sampleCloudLink,
        setSampleCloudLink,
        getFieldError,
        handleBlur,
        handleFieldChange,
        handleSubmit,
    };
}
