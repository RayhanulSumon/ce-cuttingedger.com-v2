import React from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/Components/ui/alert-dialog";
import { Button } from "@/Components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/ui/dialog";
import { Input } from "@/Components/ui/input";
import { Switch } from "@/Components/ui/switch";
import { PricingPlan } from "@/types/models";
import { PlanFormState } from "./types";

interface PlanFormHandle {
    data: PlanFormState;
    processing: boolean;
    setData: <K extends keyof PlanFormState>(key: K, value: PlanFormState[K]) => void;
}

interface PricingPlanFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingPlan: PricingPlan | null;
    form: PlanFormHandle;
    featuresText: string;
    onFeaturesTextChange: (value: string) => void;
    preview: { totalCredits: number; price: number; rate: string };
    onSubmit: (e: React.FormEvent) => void;
}

export function PricingPlanFormDialog({
    open,
    onOpenChange,
    editingPlan,
    form,
    featuresText,
    onFeaturesTextChange,
    preview,
    onSubmit,
}: PricingPlanFormDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {editingPlan ? `Edit ${editingPlan.name}` : "Create Studio Credit Plan"}
                    </DialogTitle>
                    <DialogDescription>
                        Configure credit quantities, bonus credits, USD price, and card display
                        copy.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Plan Name</label>
                            <Input
                                value={form.data.name}
                                onChange={(e) => form.setData("name", e.target.value)}
                                placeholder="e.g. Studio Credit Pack"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Badge Label</label>
                            <Input
                                value={form.data.badge}
                                onChange={(e) => form.setData("badge", e.target.value)}
                                placeholder="e.g. Most Popular"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Base Credits</label>
                            <Input
                                type="number"
                                min={10}
                                max={500000}
                                value={form.data.base_credits}
                                onChange={(e) =>
                                    form.setData("base_credits", Number(e.target.value) || 0)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Bonus Credits
                            </label>
                            <Input
                                type="number"
                                min={0}
                                max={500000}
                                value={form.data.bonus_credits}
                                onChange={(e) =>
                                    form.setData("bonus_credits", Number(e.target.value) || 0)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Price (USD)</label>
                            <Input
                                type="number"
                                step="0.01"
                                min={1}
                                max={500000}
                                value={form.data.price_amount}
                                onChange={(e) =>
                                    form.setData("price_amount", Number(e.target.value) || 0)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Validity (Days)
                            </label>
                            <Input
                                type="number"
                                min={1}
                                max={3650}
                                value={form.data.validity_days}
                                onChange={(e) =>
                                    form.setData("validity_days", Number(e.target.value) || 1)
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs">
                        <span className="text-muted">
                            Total Credits:{" "}
                            <strong className="text-ink">
                                {preview.totalCredits.toLocaleString()}
                            </strong>
                        </span>
                        <span className="text-muted">
                            Validity:{" "}
                            <strong className="text-ink">{form.data.validity_days} days</strong>
                        </span>
                        <span className="text-muted">
                            Effective Rate:{" "}
                            <strong className="text-primary">${preview.rate} / credit</strong>
                        </span>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Short Headline</label>
                        <Input
                            value={form.data.headline}
                            onChange={(e) => form.setData("headline", e.target.value)}
                            placeholder="Built for growing fashion and e-commerce brands..."
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                CTA Button Text
                            </label>
                            <Input
                                value={form.data.cta_text}
                                onChange={(e) => form.setData("cta_text", e.target.value)}
                                placeholder="Buy Studio Plan"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Display Order
                            </label>
                            <Input
                                type="number"
                                value={form.data.sort_order}
                                onChange={(e) =>
                                    form.setData("sort_order", Number(e.target.value) || 0)
                                }
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">
                            Bullet Features (one per line)
                        </label>
                        <textarea
                            rows={3}
                            value={featuresText}
                            onChange={(e) => onFeaturesTextChange(e.target.value)}
                            placeholder={
                                "500 studio credits never expire\nUse across 2D, 3D, DTP & Try-On"
                            }
                            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink focus:border-ring focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-surface-2 border border-line">
                        <div>
                            <span className="text-xs font-semibold text-ink block">
                                Highlight as Popular Plan
                            </span>
                            <span className="text-2xs text-subtle block">
                                Adds primary border emphasis on /pricing.
                            </span>
                        </div>
                        <Switch
                            checked={form.data.is_popular}
                            onCheckedChange={(val) => form.setData("is_popular", val)}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="bg-primary hover:bg-primary-hover text-primary-foreground"
                        >
                            {form.processing
                                ? "Saving..."
                                : editingPlan
                                  ? "Save Changes"
                                  : "Publish Credit Plan"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface DeletePricingPlanDialogProps {
    plan: PricingPlan | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeletePricingPlanDialog({
    plan,
    onClose,
    onConfirm,
}: DeletePricingPlanDialogProps) {
    return (
        <AlertDialog open={!!plan} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete Credit Plan?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Remove <span className="font-semibold text-ink">{plan?.name}</span> from{" "}
                        <code className="font-mono">/pricing</code>? Existing client purchases will
                        keep their historical credit snapshot unchanged.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>Delete Plan</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
