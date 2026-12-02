import React from 'react';
import { UserCheck, UserPlus } from 'lucide-react';
import { OrderSuccessCard } from '@/Components/Common/OrderSuccessCard';
import { AiFashionModelPoseReferenceSection } from './AiFashionModelPoseReferenceSection';
import { StudioBackgroundSelector } from './StudioBackgroundSelector';
import { FacePhotoUploadCard } from './AiFashionModelOrder/FacePhotoUploadCard';
import { ModelAttributesSection } from './AiFashionModelOrder/ModelAttributesSection';
import { OrderSummarySidebar } from './AiFashionModelOrder/OrderSummarySidebar';
import { StudioModelPicker } from './AiFashionModelOrder/StudioModelPicker';
import { useAiFashionModelOrder } from './AiFashionModelOrder/useAiFashionModelOrder';
import type { AiFashionModelOrderConfiguratorProps } from './AiFashionModelOrder/types';

export { TWIN_STAGE_BACKGROUND } from './AiFashionModelOrder/constants';
export type { AiFashionModelOrderConfiguratorProps } from './AiFashionModelOrder/types';

/**
 * Shared Customize Your AI fashion model & Licensing configurator component.
 * Rendered identically on both the public frontend (/ai-fashion-models/order)
 * and inside the Client Portal (/portal/capabilities/ai-fashion-models).
 */
export function AiFashionModelOrderConfigurator(props: AiFashionModelOrderConfiguratorProps) {
    const { embedded = false, onBuyCredits } = props;
    const state = useAiFashionModelOrder(props);

    if (state.successMessage) {
        return (
            <OrderSuccessCard
                title="AI fashion model Order Submitted"
                message={state.successMessage}
                onReset={() => state.setSuccessMessage(null)}
                resetLabel="Submit Another AI fashion model Order"
                inPortal={embedded}
            />
        );
    }

    return (
        <form onSubmit={state.handleSubmit} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
                {/* STEP 1: Select Reference Model or Preset Model */}
                <section
                    ref={state.step1Ref}
                    className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4"
                >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 01
                            </span>
                            <h2 className="mt-0.5 text-base font-bold text-ink sm:text-lg">
                                {state.mode === 'custom'
                                    ? 'Choose Model Starting Point'
                                    : 'Select AI fashion model Model'}
                            </h2>
                        </div>

                        {state.mode === 'custom' ? (
                            <div className="inline-flex rounded-full border border-ink/15 bg-surface-2 p-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        state.setShowStudioModels(false);
                                        state.handleSelectTwin(null);
                                    }}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all ${
                                        !state.showStudioModels
                                            ? 'bg-ink text-white shadow-xs'
                                            : 'text-subtle hover:text-ink'
                                    }`}
                                >
                                    <UserPlus size={13} />
                                    Use My Model
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        state.setShowStudioModels(true);
                                        state.setIsPickingStudioModel(!state.activeTwin);
                                    }}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all ${
                                        state.showStudioModels
                                            ? 'bg-ink text-white shadow-xs'
                                            : 'text-subtle hover:text-ink'
                                    }`}
                                >
                                    <UserCheck size={13} />
                                    Use Our Model
                                </button>
                            </div>
                        ) : (
                            state.activeTwin && (
                                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                                    {state.activeTwin.name.split(' — ')[0]}
                                </span>
                            )
                        )}
                    </div>

                    {state.mode === 'custom' && !state.showStudioModels && (
                        <FacePhotoUploadCard
                            inputRef={state.customModelInputRef}
                            customModelFile={state.customModelFile}
                            customModelPreview={state.customModelPreview}
                            errorMessage={state.resolvedFacePhotoError}
                            onSelectFile={state.handleCustomModelSelected}
                            onRemoveFile={state.handleRemoveCustomModel}
                        />
                    )}

                    {(state.mode !== 'custom' || state.showStudioModels) && (
                        <StudioModelPicker
                            twins={state.twins}
                            activeTwin={state.activeTwin}
                            mode={state.mode}
                            isPickingStudioModel={state.isPickingStudioModel}
                            selectedPoses={state.selectedPoses}
                            onSetPicking={state.setIsPickingStudioModel}
                            onSelectTwin={state.handleSelectTwin}
                            onTogglePose={state.togglePose}
                        />
                    )}

                    {state.errors?.ai_fashion_model_id && (
                        <p className="mt-3 text-xs font-semibold text-danger">
                            {state.errors.ai_fashion_model_id}
                        </p>
                    )}
                </section>

                {/* STEP 2: Camera Poses & Reference Pose Thumbnails */}
                <AiFashionModelPoseReferenceSection
                    stepLabel="Step 02"
                    selectedPoses={state.selectedPoses}
                    onTogglePose={state.togglePose}
                    onSetSelectedPoses={state.setSelectedPoses}
                    poseFiles={state.poseFiles}
                    poseErrors={state.poseErrors}
                    onSetPoseFiles={state.handleSetPoseFiles}
                    onReassignPoseFile={state.handleReassignPoseFile}
                    onBulkAddFiles={state.handleBulkAddFiles}
                    isReferenceRequired={state.mode === 'custom' && !state.showStudioModels}
                    referenceError={state.resolvedReferenceError}
                    cloudLink={state.cloudLink}
                    onCloudLinkChange={state.setCloudLink}
                    instructions={state.instructions}
                    onInstructionsChange={state.setInstructions}
                    sectionRef={state.poseSectionRef}
                    demoTwin={state.activeTwin || state.twins[0]}
                />

                {/* STEP 3: Model Traits & Measurements (Use My Model) or Studio Background (Use Our Model) */}
                {state.showTraitsStep && (
                    <ModelAttributesSection
                        twinAttributes={state.twinAttributes}
                        attrValues={state.attrValues}
                        onAttrValuesChange={state.setAttrValues}
                        studioBackground={state.studioBackground}
                        onStudioBackgroundChange={state.setStudioBackground}
                    />
                )}

                {state.mode === 'custom' && !state.showTraitsStep && (
                    <section className="rounded-2xl border border-ink/10 bg-surface p-3.5 shadow-xs sm:p-4">
                        <div className="mb-1">
                            <span className="text-2xs font-bold uppercase tracking-[0.2em] text-primary">
                                Step 03
                            </span>
                        </div>
                        <StudioBackgroundSelector
                            value={state.studioBackground}
                            onChange={state.setStudioBackground}
                        />
                    </section>
                )}
            </div>

            <OrderSummarySidebar
                submitCardRef={state.submitCardRef}
                embedded={embedded}
                mode={state.mode}
                activeTwin={state.activeTwin}
                customModelFile={state.customModelFile}
                customModelPreview={state.customModelPreview}
                selectedPoses={state.selectedPoses}
                poseFiles={state.poseFiles}
                uploadedPoseCount={state.uploadedPoseEntries.length}
                studioBackground={state.studioBackground}
                authUser={state.auth?.user}
                clientUser={state.clientUser}
                name={state.name}
                email={state.email}
                company={state.company}
                phone={state.phone}
                errors={state.errors}
                isSubmitting={state.isSubmitting}
                onNameChange={state.setName}
                onEmailChange={state.setEmail}
                onCompanyChange={state.setCompany}
                onPhoneChange={state.setPhone}
                onBeforeNavigate={state.saveDraft}
                onBuyCredits={onBuyCredits}
            />
        </form>
    );
}
