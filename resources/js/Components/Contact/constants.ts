export type ContactFieldName = 'name' | 'email' | 'phone' | 'company' | 'message';

export interface ContactFormData {
    name: string;
    email: string;
    phone: string;
    company: string;
    service_interest: string;
    message: string;
    honeypot: string;
}

export const FIELD_LABEL_CLASS = 'block text-2xs sm:text-xs font-semibold text-ink';

export const getInputClass = (hasError?: boolean): string =>
    `w-full min-h-10 rounded-xl border px-3.5 py-2 text-xs sm:text-sm text-ink placeholder:text-faint transition-all duration-150 ${
        hasError
            ? 'border-danger/60 bg-danger-soft/25 text-ink focus:bg-surface focus:border-danger focus:ring-2 focus:ring-danger/20 focus:outline-none'
            : 'border-ink/12 bg-surface-2/70 hover:border-ink/25 hover:bg-surface-2 focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none'
    }`;

export const FIELD_ANCHORS: Record<string, { id: string; label: string }> = {
    name: { id: 'contact-name', label: 'Name' },
    email: { id: 'contact-email', label: 'Work Email' },
    phone: { id: 'contact-phone', label: 'Phone' },
    company: { id: 'contact-company', label: 'Company' },
    message: { id: 'contact-message', label: 'Project details' },
};

export const DEFAULT_CAPABILITY_OPTIONS = [
    'AI fashion models',
    'Virtual Try-On',
    '2D Retouching',
    '3D CGI & Modeling',
];

export function validateContactField(field: string, value: string): string | null {
    switch (field) {
        case 'name':
            if (!value.trim()) return 'The name field is required.';
            if (value.trim().length > 255) return 'Name must be 255 characters or fewer.';
            return null;
        case 'email':
            if (!value.trim()) return 'The email field is required.';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                return 'Please enter a valid email address.';
            }
            if (value.trim().length > 255) return 'Email must be 255 characters or fewer.';
            return null;
        case 'message':
            if (!value.trim()) return 'The message field is required.';
            if (value.trim().length > 5000) return 'Message must be 5000 characters or fewer.';
            return null;
        case 'phone': {
            if (!value.trim()) return null;
            if (!/^\+?[0-9\s().-]{7,25}$/.test(value.trim())) {
                return 'Please enter a valid phone number (e.g. +1 (555) 000-0000).';
            }
            const phoneDigits = value.replace(/\D/g, '');
            if (phoneDigits.length < 7 || phoneDigits.length > 15) {
                return 'Phone number must be between 7 and 15 digits.';
            }
            return null;
        }
        case 'company':
            if (value.trim() && value.trim().length > 255) {
                return 'Company must be 255 characters or fewer.';
            }
            return null;
        default:
            return null;
    }
}

export function focusFirstInvalidField(fieldKeys: string[]): void {
    const firstField = fieldKeys[0];
    if (firstField && FIELD_ANCHORS[firstField]) {
        const el = document.getElementById(FIELD_ANCHORS[firstField].id);
        if (el) {
            el.focus();
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
}

export function validateContactSubmission(
    data: ContactFormData,
    prevTouched: Record<string, boolean>,
): { touched: Record<string, boolean>; errors: Record<string, string> } {
    const touched: Record<string, boolean> = { ...prevTouched };
    const errors: Record<string, string> = {};

    (['name', 'email', 'message'] as ContactFieldName[]).forEach((field) => {
        touched[field] = true;
        const err = validateContactField(field, data[field] ?? '');
        if (err) {
            errors[field] = err;
        }
    });

    if (data.phone) {
        const phoneErr = validateContactField('phone', data.phone);
        if (phoneErr) errors.phone = phoneErr;
    }
    if (data.company) {
        const companyErr = validateContactField('company', data.company);
        if (companyErr) errors.company = companyErr;
    }

    return { touched, errors };
}
