import React from 'react';
import { SeoHead } from '@/Components/Common/SeoHead';
import { ContactFormCard } from '@/Components/Contact/ContactFormCard';
import { ContactOverview } from '@/Components/Contact/ContactOverview';
import { useContactForm } from '@/Components/Contact/useContactForm';

export default function Contact() {
    const {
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
    } = useContactForm();

    return (
        <>
            <SeoHead
                title="Contact Studio — Cutting Edger"
                description="Connect directly with a Cutting Edger project manager for custom volume pricing, SLA turnaround, or a quick discovery call."
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Contact', url: '/contact' },
                ]}
            />

            <section className="relative bg-page pt-20 pb-12 sm:pt-24 sm:pb-16">
                <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10">
                        <ContactOverview settings={settings} />

                        <ContactFormCard
                            flashSuccess={flash?.success}
                            capabilityOptions={capabilityOptions}
                            data={data}
                            processing={processing}
                            serviceInterestError={errors.service_interest}
                            sampleCloudLink={sampleCloudLink}
                            onSampleCloudLinkChange={setSampleCloudLink}
                            onServiceSelect={(service) => setData('service_interest', service)}
                            onHoneypotChange={(value) => setData('honeypot', value)}
                            getFieldError={getFieldError}
                            onBlur={handleBlur}
                            onFieldChange={handleFieldChange}
                            onSubmit={handleSubmit}
                        />
                    </div>
                </div>
            </section>
        </>
    );
}
