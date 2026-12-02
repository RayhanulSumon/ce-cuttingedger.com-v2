import React from 'react';
import { UserCheck, UserPlus } from 'lucide-react';
import { AssetGalleryPickerModal } from '@/Components/Services/AssetGalleryPickerModal';
import { OrderSuccessCard } from '@/Components/Common/OrderSuccessCard';
import { CustomModelUploadPanel } from './TryOnOrder/CustomModelUploadPanel';
import { StudioModelSelector } from './TryOnOrder/StudioModelSelector';
import { TryOnGarmentsSection } from './TryOnOrder/TryOnGarmentsSection';
import { TryOnOrderSummarySidebar } from './TryOnOrder/TryOnOrderSummarySidebar';
import { useTryOnOrder } from './TryOnOrder/useTryOnOrder';
import type { TryOnOrderConfiguratorProps } from './TryOnOrder/types';

export { TRY_ON_STAGE_BACKGROUND } from './TryOnOrder/constants';
export type { BuiltModelAsset, TryOnOrderConfiguratorProps } from './TryOnOrder/types';

/**
 * Shared Virtual Try-On Order Configurator component.
 * Rendered identically on both the public frontend (/virtual-try-on/order)
 * and inside the Client Portal (/portal/capabilities/2d/virtual-try-on).
 */
export function TryOnOrderConfigurator(props: TryOnOrderConfiguratorProps) {
    const {
        aiFashionModels = [],
        myBuiltModels = [],
        onBuyCredits,
        embedded = false,
    } = props;
    const state = useTryOnOrder(props);

    if (state.successMessage) {
        return (
            <OrderSuccessCard
                title="Virtual Try-On Order Submitted"
                message={state.successMessage}
                onReset={() => state.setSuccessMessage(null)}
                resetLabel="Submit Another Try-On Order"
                inPortal={embedded}
            />
        );
    }

    const selectedGalleryUrl = (() => {
        const target = state.galleryTarget;
        if (!target) return null;
        if (target.type === 'model') return state.modelImageUrl;
        return state.garmentTiles.find((t) => t.key === target.key)?.existingUrl ?? null;
    })();

    return (
        <form onSubmit={state.handleSubmit} className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
                {/* STEP 1: Select Model Source (Our Model vs Your Model) */}
                <section className="rounded-3xl border border-ink/10 bg-surface p-5 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.12)] sm:p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 01
                            </span>
                            <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                                Choose Model Source
                            </h2>
                        </div>

                        <div
                            role="tablist"
                            aria-label="Model Source"
                            className="inline-flex rounded-full border border-ink/15 bg-surface-2 p-1"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={state.modelSource === 'our_model'}
                                onClick={() => state.setModelSource('our_model')}
                                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                                    state.modelSource === 'our_model'
                                        ? 'bg-ink text-white shadow-xs'
                                        : 'text-subtle hover:text-ink'
                                }`}
                            >
                                <UserCheck size={13} />
                                Use Our Model
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={state.modelSource === 'custom_model'}
                                onClick={() => state.setModelSource('custom_model')}
                                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                                    state.modelSource === 'custom_model'
                                        ? 'bg-ink text-white shadow-xs'
                                        : 'text-subtle hover:text-ink'
                                }`}
                            >
                                <UserPlus size={13} />
                                Use My Model
                            </button>
                        </div>
                    </div>

                    {state.modelSource === 'our_model' ? (
                        <StudioModelSelector
                            looks={state.looks}
                            aiFashionModels={aiFashionModels}
                            activeTwin={state.activeTwin}
                            activeLook={state.activeLook}
                            isModelPickerOpen={state.isModelPickerOpen}
                            onSetPickerOpen={state.setIsModelPickerOpen}
                            onSelectLook={state.handleSelectLook}
                            onSelectTwin={state.handleSelectTwin}
                        />
                    ) : (
                        <CustomModelUploadPanel
                            inputRef={state.customModelInputRef}
                            myBuiltModels={myBuiltModels}
                            modelFile={state.modelFile}
                            modelPreview={state.modelPreview}
                            modelImageUrl={state.modelImageUrl}
                            errorMessage={state.errors?.model_file}
                            onModelFileChange={state.handleModelFileChange}
                            onModelImageUrlChange={state.setModelImageUrl}
                            onOpenGallery={() => state.setGalleryTarget({ type: 'model' })}
                        />
                    )}
                </section>

                {/* STEP 2: Labeled Garment & Styling Reference Grid */}
                <TryOnGarmentsSection
                    garmentTiles={state.garmentTiles}
                    filledCount={state.filledGarmentTiles.length}
                    cloudLink={state.cloudLink}
                    instructions={state.instructions}
                    garmentError={
                        state.errors?.garment_top ||
                        state.errors?.garment_bottom ||
                        state.errors?.garment_shoes
                    }
                    onSetTileFile={state.handleSetTileFile}
                    onSetTileSublabel={state.handleSetTileSublabel}
                    onAddCustomTile={state.handleAddCustomTile}
                    onRemoveCustomTile={state.handleRemoveCustomTile}
                    onPickFromGallery={(key, label) =>
                        state.setGalleryTarget({ type: 'tile', key, label })
                    }
                    onCloudLinkChange={state.setCloudLink}
                    onInstructionsChange={state.setInstructions}
                />
            </div>

            <TryOnOrderSummarySidebar
                submitCardRef={state.submitCardRef}
                embedded={embedded}
                modelSource={state.modelSource}
                activeTwin={state.activeTwin}
                activeLook={state.activeLook}
                modelFile={state.modelFile}
                modelPreview={state.modelPreview}
                modelImageUrl={state.modelImageUrl}
                filledGarmentTiles={state.filledGarmentTiles}
                variants={state.variants}
                totalCredits={state.totalCredits}
                authUser={state.auth?.user}
                clientUser={state.clientUser}
                name={state.name}
                email={state.email}
                company={state.company}
                phone={state.phone}
                errors={state.errors}
                isSubmitting={state.isSubmitting}
                onVariantsChange={state.setVariants}
                onNameChange={state.setName}
                onEmailChange={state.setEmail}
                onCompanyChange={state.setCompany}
                onPhoneChange={state.setPhone}
                onBeforeNavigate={state.saveDraft}
                onBuyCredits={onBuyCredits}
            />

            <AssetGalleryPickerModal
                open={state.galleryTarget !== null}
                onClose={() => state.setGalleryTarget(null)}
                assets={myBuiltModels}
                selectedUrl={selectedGalleryUrl}
                title={
                    state.galleryTarget?.type === 'tile'
                        ? `Pick "${state.galleryTarget.label}" from Asset Gallery`
                        : 'Select Model from Asset Gallery'
                }
                onSelect={(asset) => {
                    if (!state.galleryTarget) return;
                    if (state.galleryTarget.type === 'model') {
                        state.handleModelFileChange(null);
                        state.setModelImageUrl(asset.url);
                    } else {
                        state.handleSetTileExistingUrl(
                            state.galleryTarget.key,
                            asset.url,
                            asset.service_name
                        );
                    }
                }}
            />
        </form>
    );
}
