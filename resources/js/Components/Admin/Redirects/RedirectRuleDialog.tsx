import React, { useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { X } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { RedirectRule } from "./types";

interface RedirectRuleDialogProps {
    open: boolean;
    editingRule: RedirectRule | null;
    onClose: () => void;
}

export function RedirectRuleDialog({
    open,
    editingRule,
    onClose,
}: RedirectRuleDialogProps) {
    const ruleForm = useForm({
        source_path: "",
        target_url: "",
        status_code: 301,
        is_regex: false,
        is_active: true,
        notes: "",
    });

    useEffect(() => {
        if (!open) {
            return;
        }
        if (editingRule) {
            ruleForm.setData({
                source_path: editingRule.source_path,
                target_url: editingRule.target_url,
                status_code: editingRule.status_code,
                is_regex: editingRule.is_regex,
                is_active: editingRule.is_active,
                notes: editingRule.notes || "",
            });
        } else {
            ruleForm.reset();
            ruleForm.setData({
                source_path: "",
                target_url: "",
                status_code: 301,
                is_regex: false,
                is_active: true,
                notes: "",
            });
        }
        ruleForm.clearErrors();
    }, [open, editingRule]);

    if (!open) {
        return null;
    }

    const handleClose = () => {
        ruleForm.reset();
        onClose();
    };

    const submitRule = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingRule) {
            ruleForm.put(route("admin.redirects.update", editingRule.id), {
                onSuccess: handleClose,
            });
        } else {
            ruleForm.post(route("admin.redirects.store"), {
                onSuccess: handleClose,
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-2 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-2xl relative space-y-5 animate-in fade-in-50 zoom-in-95 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <div>
                        <h2 className="text-lg font-bold text-ink">
                            {editingRule ? "Edit Redirect Rule" : "Create Redirect Rule"}
                        </h2>
                        <p className="text-xs text-subtle mt-0.5">
                            Instantly redirect obsolete or campaign URLs to high-converting destinations.
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Close redirect rule modal"
                        onClick={handleClose}
                        className="p-1.5 rounded-lg text-faint hover:text-ink hover:bg-surface-2"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={submitRule} className="space-y-4">
                    <div>
                        <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                            Source Path (What visitors request) *
                        </label>
                        <Input
                            value={ruleForm.data.source_path}
                            onChange={(e) => ruleForm.setData("source_path", e.target.value)}
                            placeholder="/old-portfolio or /photo-editing"
                            className="bg-surface border-line text-xs text-ink"
                            required
                        />
                        {ruleForm.errors.source_path && (
                            <p className="text-xs text-danger mt-1">
                                {ruleForm.errors.source_path}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                            Target Destination URL *
                        </label>
                        <Input
                            value={ruleForm.data.target_url}
                            onChange={(e) => ruleForm.setData("target_url", e.target.value)}
                            placeholder="/case-studies or https://external-domain.com"
                            className="bg-surface border-line text-xs text-ink"
                            required
                        />
                        {ruleForm.errors.target_url && (
                            <p className="text-xs text-danger mt-1">
                                {ruleForm.errors.target_url}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                                HTTP Status Code
                            </label>
                            <select
                                value={ruleForm.data.status_code}
                                onChange={(e) =>
                                    ruleForm.setData("status_code", parseInt(e.target.value, 10))
                                }
                                className="w-full h-10 sm:h-9 rounded-md bg-surface border border-line text-xs text-ink px-3"
                            >
                                <option value={301}>301 Permanent (Preserves SEO equity)</option>
                                <option value={302}>302 Temporary (Campaign / Testing)</option>
                                <option value={410}>410 Gone (Permanently deleted asset)</option>
                                <option value={403}>403 Forbidden (Block bad crawlers)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                                Router Pattern
                            </label>
                            <label className="flex items-center gap-2 h-10 sm:h-9 px-3 rounded-md bg-surface-2 border border-line cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={ruleForm.data.is_regex}
                                    onChange={(e) =>
                                        ruleForm.setData("is_regex", e.target.checked)
                                    }
                                    className="rounded border-line-strong text-primary focus:ring-0"
                                />
                                <span className="text-xs text-ink-2">Regex Pattern</span>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs text-subtle uppercase mb-1 font-bold">
                            Notes / Campaign Reference
                        </label>
                        <Input
                            value={ruleForm.data.notes}
                            onChange={(e) => ruleForm.setData("notes", e.target.value)}
                            placeholder="e.g. 2024 print catalog QR code or Google Ads campaign"
                            className="bg-surface border-line text-xs text-ink"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-line">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            className="min-h-10 sm:min-h-9 text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={ruleForm.processing}
                            className="min-h-10 sm:min-h-9 bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold"
                        >
                            {editingRule ? "Update Rule" : "Create Redirect"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
