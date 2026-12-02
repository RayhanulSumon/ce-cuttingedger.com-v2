import type { FormDataConvertible } from '@inertiajs/core';
import { checkIsUpcoming } from './constants';
import type { AdminAiFashionModelItem, TwinFormValues, TwinModalTab, TwinPosePreset } from './types';

export function createInitialTwinFormValues(nextIndex: number): TwinFormValues {
    return {
        isUpcomingModel: false,
        name: '',
        lookNumber: nextIndex,
        archetype: 'Female',
        description: '',
        presetPrice: '$149',
        customOrderPrice: '$290',
        lifetimePrice: '$490',
        downloadCount: 0,
        listedAt: new Date().toISOString().slice(0, 10),
        sortOrder: nextIndex,
        isFeaturedOnHome: false,
        isActive: true,
        isCopyrightSold: false,
    };
}

export function twinToFormValues(twin: AdminAiFashionModelItem): TwinFormValues {
    const upcoming = checkIsUpcoming(twin);
    return {
        isUpcomingModel: upcoming,
        name: twin.name,
        lookNumber: twin.lookNumber,
        archetype: twin.archetype || (upcoming ? 'Upcoming' : 'Female'),
        description: twin.description,
        presetPrice: twin.presetPrice,
        customOrderPrice: twin.customOrderPrice,
        lifetimePrice: twin.lifetimePrice,
        downloadCount: twin.downloadCount,
        listedAt: twin.listedAt,
        sortOrder: twin.sortOrder ?? twin.lookNumber,
        isFeaturedOnHome: upcoming ? false : (twin.isFeaturedOnHome ?? true),
        isActive: twin.isActive ?? true,
        isCopyrightSold: upcoming ? false : twin.isCopyrightSold,
    };
}

function serializePose(pose: TwinPosePreset): Record<string, FormDataConvertible> {
    const serialized: Record<string, FormDataConvertible> = {
        id: pose.id,
        code: pose.code,
        title: pose.title,
        angle: pose.angle,
        lens: pose.lens,
        yStartFrac: pose.yStartFrac,
        yEndFrac: pose.yEndFrac,
        backdrop: pose.backdrop,
    };
    if (pose.shortName !== undefined) serialized.shortName = pose.shortName;
    if (pose.imageUrl !== undefined) serialized.imageUrl = pose.imageUrl;
    if (pose.xPadFrac !== undefined) serialized.xPadFrac = pose.xPadFrac;
    if (pose.mirror !== undefined) serialized.mirror = pose.mirror;
    if (pose.tiltDeg !== undefined) serialized.tiltDeg = pose.tiltDeg;
    return serialized;
}

export function buildTwinSubmitPayload(
    values: TwinFormValues,
    options: {
        modelImageFile: File | null;
        sourceZipFile: File | null;
        removeSourceZip: boolean;
        poses: TwinPosePreset[];
        defaultPoses: TwinPosePreset[];
        poseFiles: Record<number, File | null>;
    },
): Record<string, FormDataConvertible> {
    if (values.isUpcomingModel) {
        return {
            name: values.name,
            look_number: values.lookNumber,
            archetype: 'Upcoming',
            description: values.description.trim() || 'Upcoming AI fashion model model preview.',
            preset_price: 'Upcoming',
            custom_order_price: values.customOrderPrice || '$290',
            lifetime_price: values.lifetimePrice || '$490',
            download_count: 0,
            listed_at: values.listedAt,
            sort_order: values.sortOrder,
            is_featured_on_home: false,
            is_active: values.isActive,
            is_copyright_sold: false,
            model_image: options.modelImageFile,
            poses: options.defaultPoses.map(serializePose),
        };
    }

    const validPoseFiles: Record<string, File> = {};
    Object.entries(options.poseFiles).forEach(([idx, file]) => {
        if (file instanceof File) {
            validPoseFiles[idx] = file;
        }
    });

    return {
        name: values.name,
        look_number: values.lookNumber,
        archetype: values.archetype,
        description: values.description,
        preset_price: values.presetPrice,
        custom_order_price: values.customOrderPrice,
        lifetime_price: values.lifetimePrice,
        download_count: values.downloadCount,
        listed_at: values.listedAt,
        sort_order: values.sortOrder,
        is_featured_on_home: values.isFeaturedOnHome,
        is_active: values.isActive,
        is_copyright_sold: values.isCopyrightSold,
        model_image: options.modelImageFile,
        source_zip: options.sourceZipFile,
        remove_source_zip: options.removeSourceZip,
        poses: options.poses.map(serializePose),
        pose_images: validPoseFiles,
    };
}

export function extractSubmitErrors(
    errors: Record<string, string>,
    isUpcomingModel: boolean,
): { flatErrors: Record<string, string>; targetTab: TwinModalTab | null } {
    const flatErrors: Record<string, string> = {};
    Object.entries(errors).forEach(([k, v]) => {
        if (typeof v === 'string') flatErrors[k] = v;
    });

    if (
        flatErrors.name ||
        flatErrors.look_number ||
        flatErrors.description ||
        flatErrors.model_image ||
        flatErrors.source_zip
    ) {
        return { flatErrors, targetTab: 'basic' };
    }
    if (!isUpcomingModel && Object.keys(flatErrors).some((key) => key.startsWith('pose_images'))) {
        return { flatErrors, targetTab: 'poses' };
    }
    return { flatErrors, targetTab: null };
}
