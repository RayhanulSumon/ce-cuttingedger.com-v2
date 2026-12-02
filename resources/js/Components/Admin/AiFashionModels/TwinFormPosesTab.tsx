import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { INPUT_CLASS, LABEL_CLASS } from './constants';
import type { TwinFormMediaState, TwinFormValues, TwinPosePreset } from './types';

interface TwinFormPosesTabProps {
    values: TwinFormValues;
    media: TwinFormMediaState;
    formErrors: Record<string, string>;
    onFieldChange: <K extends keyof TwinFormValues>(key: K, value: TwinFormValues[K]) => void;
    onPoseFieldChange: (idx: number, field: keyof TwinPosePreset, val: string) => void;
    onPoseFileChange: (idx: number, e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function TwinFormPosesTab({
    values,
    media,
    formErrors,
    onFieldChange,
    onPoseFieldChange,
    onPoseFileChange,
}: TwinFormPosesTabProps) {
    return (
        <div className="space-y-4">
            <div className="space-y-2.5 rounded-xl border border-line bg-surface-2 p-3.5">
                <div>
                    <span className="block text-xs font-bold text-ink">
                        6 Pose Presets (Optional)
                    </span>
                    <p className="mt-0.5 text-2xs text-subtle">
                        Transparent PNG/WebP · 3:4 or 9:16 (900×1200 px)
                    </p>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {media.poses.map((pose, idx) => {
                        const meta = media.poseMeta[idx];
                        const poseErr = formErrors[`pose_images.${idx}`];
                        return (
                            <div
                                key={pose.id || idx}
                                className="space-y-1.5 rounded-xl border border-line bg-surface p-2.5"
                            >
                                <div className="flex items-center justify-between text-2xs">
                                    <span className="font-bold text-primary">
                                        {pose.code}: {pose.shortName}
                                    </span>
                                    {pose.imageUrl && (
                                        <span className="text-2xs font-semibold text-success">
                                            Custom Set
                                        </span>
                                    )}
                                </div>
                                <input
                                    type="text"
                                    value={pose.title}
                                    onChange={(e) =>
                                        onPoseFieldChange(idx, 'title', e.target.value)
                                    }
                                    placeholder="Pose title"
                                    className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-ring focus:outline-none"
                                />
                                <input
                                    key={`twin-pose-file-${idx}`}
                                    type="file"
                                    accept="image/png,image/webp,.png,.webp"
                                    onChange={(e) => onPoseFileChange(idx, e)}
                                    className="block w-full text-2xs text-muted file:mr-2 file:cursor-pointer file:rounded file:border-0 file:bg-surface-2 file:px-2.5 file:py-1 file:text-2xs file:font-semibold file:text-ink hover:file:bg-surface-3"
                                />
                                {meta?.valid && (
                                    <p
                                        className={`flex items-center gap-1 text-2xs font-medium ${
                                            meta.warning ? 'text-warning' : 'text-success'
                                        }`}
                                    >
                                        {meta.warning ? (
                                            <AlertTriangle className="h-3 w-3 shrink-0" />
                                        ) : (
                                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                                        )}
                                        <span>
                                            {meta.width}×{meta.height} px ·{' '}
                                            {meta.warning ? 'Solid background' : 'Transparent'}
                                        </span>
                                    </p>
                                )}
                                {poseErr && (
                                    <p className="text-2xs font-semibold text-danger">{poseErr}</p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                    <label className={LABEL_CLASS}>Custom Order Price</label>
                    <input
                        type="text"
                        value={values.customOrderPrice}
                        onChange={(e) => onFieldChange('customOrderPrice', e.target.value)}
                        className={INPUT_CLASS}
                    />
                </div>
                <div>
                    <label className={LABEL_CLASS}>Downloads Count</label>
                    <input
                        type="number"
                        min={0}
                        value={values.downloadCount}
                        onChange={(e) => onFieldChange('downloadCount', Number(e.target.value))}
                        className={INPUT_CLASS}
                    />
                </div>
                <div>
                    <label className={LABEL_CLASS}>Sort Order</label>
                    <input
                        type="number"
                        value={values.sortOrder}
                        onChange={(e) => onFieldChange('sortOrder', Number(e.target.value))}
                        className={INPUT_CLASS}
                    />
                </div>
                <div>
                    <label className={LABEL_CLASS}>Listed Date</label>
                    <input
                        type="text"
                        value={values.listedAt}
                        onChange={(e) => onFieldChange('listedAt', e.target.value)}
                        className={INPUT_CLASS}
                    />
                </div>
            </div>
        </div>
    );
}
