import React from "react";
import { CAPABILITY_ICON_NAMES } from "@/Components/Common/capabilityIcons";
import { Button } from "@/Components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/Components/ui/dialog";
import { Input } from "@/Components/ui/input";
import { cn } from "@/lib/utils";
import { Capability } from "@/types/models";
import { ChevronDown, ImagePlus, X } from "lucide-react";
import { CapabilityFormData } from "./types";

const FIELD_LABEL = "text-xs font-semibold text-ink-2 block mb-1.5";
const SELECT =
    "w-full h-10 rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-ring focus:ring-2 focus:ring-primary/15";

interface CapabilityFormHandle {
    data: CapabilityFormData;
    errors: Partial<Record<keyof CapabilityFormData, string>>;
    processing: boolean;
    setData: <K extends keyof CapabilityFormData>(key: K, value: CapabilityFormData[K]) => void;
}

interface CapabilityFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: Capability | null;
    capabilities: Capability[];
    form: CapabilityFormHandle;
    activePreview: string | null;
    imageError: string | null;
    showAdvanced: boolean;
    onToggleAdvanced: () => void;
    onImageSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onClearImage: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function CapabilityFormDialog({
    open,
    onOpenChange,
    editing,
    capabilities,
    form,
    activePreview,
    imageError,
    showAdvanced,
    onToggleAdvanced,
    onImageSelect,
    onClearImage,
    onSubmit,
}: CapabilityFormDialogProps) {
    const isSub = form.data.parent_id !== "";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {editing ? `Edit ${editing.title}` : isSub ? "Add Service" : "Add Category"}
                    </DialogTitle>
                    <DialogDescription>
                        Changes update the navigation menu, service pages, and AI chat immediately.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={FIELD_LABEL}>Category</label>
                            <select
                                className={SELECT}
                                value={form.data.parent_id}
                                onChange={(e) => form.setData("parent_id", e.target.value)}
                            >
                                <option value="">Main Category</option>
                                {capabilities
                                    .filter((main) => main.id !== editing?.id)
                                    .map((main) => (
                                        <option key={main.id} value={main.id}>
                                            {main.title}
                                        </option>
                                    ))}
                            </select>
                            {form.errors.parent_id && (
                                <p className="mt-1 text-xs text-danger">{form.errors.parent_id}</p>
                            )}
                        </div>
                        <div>
                            <label className={FIELD_LABEL}>Icon</label>
                            <select
                                className={SELECT}
                                value={form.data.icon}
                                onChange={(e) => form.setData("icon", e.target.value)}
                            >
                                {CAPABILITY_ICON_NAMES.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                        <div>
                            <label className={FIELD_LABEL}>Title *</label>
                            <Input
                                value={form.data.title}
                                onChange={(e) => form.setData("title", e.target.value)}
                                className="bg-surface border-line text-ink"
                                required
                            />
                            {form.errors.title && (
                                <p className="mt-1 text-xs text-danger">{form.errors.title}</p>
                            )}
                        </div>
                        {!isSub && (
                            <div>
                                <label className={FIELD_LABEL}>Short Tag</label>
                                <Input
                                    value={form.data.tag}
                                    onChange={(e) => form.setData("tag", e.target.value)}
                                    placeholder="2D"
                                    maxLength={20}
                                    className="bg-surface border-line text-ink"
                                />
                            </div>
                        )}
                    </div>

                    <div>
                        <label className={FIELD_LABEL}>Short Summary *</label>
                        <Input
                            value={form.data.subtitle}
                            onChange={(e) => form.setData("subtitle", e.target.value)}
                            className="bg-surface border-line text-ink"
                            required
                        />
                        {form.errors.subtitle && (
                            <p className="mt-1 text-xs text-danger">{form.errors.subtitle}</p>
                        )}
                    </div>

                    <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-xs font-bold text-ink block">Cover Image</span>
                                <p className="mt-0.5 text-xs text-subtle">
                                    Portrait 3:4 recommended · Auto-converted to WebP
                                </p>
                            </div>
                            {activePreview && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={onClearImage}
                                    className="h-8 text-xs text-danger hover:bg-danger-soft hover:text-danger"
                                >
                                    <X className="mr-1 h-3.5 w-3.5" />
                                    Remove
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center gap-4">
                            {activePreview ? (
                                <img
                                    src={activePreview}
                                    alt="Capability preview"
                                    className="aspect-[3/4] w-16 shrink-0 rounded-lg border border-line object-cover bg-surface"
                                />
                            ) : (
                                <div className="grid aspect-[3/4] w-16 shrink-0 place-items-center rounded-lg border border-dashed border-line-strong bg-surface text-faint">
                                    <ImagePlus className="h-5 w-5" />
                                </div>
                            )}

                            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-xs transition-colors hover:border-primary hover:text-primary">
                                <ImagePlus className="h-4 w-4 text-primary" />
                                <span>{activePreview ? "Replace image" : "Upload image"}</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                                    className="sr-only"
                                    onChange={onImageSelect}
                                />
                            </label>
                        </div>

                        {(imageError || form.errors.image_file) && (
                            <p className="text-xs text-danger">
                                {imageError || form.errors.image_file}
                            </p>
                        )}
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(e) => form.setData("is_active", e.target.checked)}
                            className="h-4 w-4 rounded border-line-strong accent-[var(--color-primary)]"
                        />
                        Show on the website
                    </label>

                    <div className="overflow-hidden rounded-xl border border-line bg-surface-2">
                        <button
                            type="button"
                            onClick={onToggleAdvanced}
                            className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-semibold text-ink-2 hover:bg-surface-2"
                        >
                            <span>Advanced &amp; SEO (Optional)</span>
                            <ChevronDown
                                className={cn(
                                    "h-4 w-4 text-faint transition-transform",
                                    showAdvanced ? "rotate-180" : ""
                                )}
                            />
                        </button>

                        {showAdvanced && (
                            <div className="space-y-3 border-t border-line bg-surface p-4">
                                <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
                                    <div>
                                        <label className={FIELD_LABEL}>URL Slug</label>
                                        <Input
                                            value={form.data.slug}
                                            onChange={(e) => form.setData("slug", e.target.value)}
                                            placeholder="auto-generated-from-title"
                                            className="bg-surface border-line text-ink"
                                        />
                                        {form.errors.slug && (
                                            <p className="mt-1 text-xs text-danger">
                                                {form.errors.slug}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={FIELD_LABEL}>Order</label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={form.data.sort_order}
                                            onChange={(e) =>
                                                form.setData("sort_order", Number(e.target.value))
                                            }
                                            className="bg-surface border-line text-ink"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className={FIELD_LABEL}>Search Title</label>
                                        <Input
                                            value={form.data.meta_title}
                                            onChange={(e) =>
                                                form.setData("meta_title", e.target.value)
                                            }
                                            className="bg-surface border-line text-ink"
                                        />
                                    </div>
                                    <div>
                                        <label className={FIELD_LABEL}>Search Description</label>
                                        <Input
                                            value={form.data.meta_description}
                                            onChange={(e) =>
                                                form.setData("meta_description", e.target.value)
                                            }
                                            className="bg-surface border-line text-ink"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 border-t border-line pt-3">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="min-h-10 sm:min-h-9 cursor-pointer text-xs text-muted hover:bg-surface-2 hover:text-ink"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="min-h-10 sm:min-h-9 cursor-pointer bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                        >
                            {form.processing ? "Saving..." : editing ? "Save Changes" : "Create"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
