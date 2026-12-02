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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { ClientAccountFormData, ClientAccountRecord } from "./types";

interface ClientFormHandle {
    data: ClientAccountFormData;
    errors: Partial<Record<keyof ClientAccountFormData, string>>;
    processing: boolean;
    setData: <K extends keyof ClientAccountFormData>(
        key: K,
        value: ClientAccountFormData[K]
    ) => void;
}

interface ClientFormDialogProps {
    mode: "create" | "edit";
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: ClientFormHandle;
    onSubmit: (e: React.FormEvent) => void;
}

export function ClientAccountFormDialog({
    mode,
    open,
    onOpenChange,
    form,
    onSubmit,
}: ClientFormDialogProps) {
    const isCreate = mode === "create";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isCreate ? "Add New Client Account" : "Edit Client Account"}
                    </DialogTitle>
                    <DialogDescription>
                        {isCreate
                            ? "Create a client account with immediate access to the Client Portal and order studios."
                            : "Update client contact details, verification status, or reset password."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Full Name *</label>
                            <Input
                                value={form.data.name}
                                onChange={(e) => form.setData("name", e.target.value)}
                                placeholder={isCreate ? "Clara Vance" : undefined}
                                required
                            />
                            {form.errors.name && (
                                <p className="text-xs text-danger">{form.errors.name}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Email Address *
                            </label>
                            <Input
                                type="email"
                                value={form.data.email}
                                onChange={(e) => form.setData("email", e.target.value)}
                                placeholder={isCreate ? "clara@brand.com" : undefined}
                                required
                            />
                            {form.errors.email && (
                                <p className="text-xs text-danger">{form.errors.email}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Brand / Company
                            </label>
                            <Input
                                value={form.data.company}
                                onChange={(e) => form.setData("company", e.target.value)}
                                placeholder={isCreate ? "Vance Atelier" : undefined}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Phone / WhatsApp
                            </label>
                            <Input
                                value={form.data.phone}
                                onChange={(e) => form.setData("phone", e.target.value)}
                                placeholder={isCreate ? "+1 (555) 000-0000" : undefined}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Account Status
                            </label>
                            <Select
                                value={form.data.status}
                                onValueChange={(val) => form.setData("status", val)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="suspended">Suspended</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                {isCreate ? "Password *" : "Reset Password (optional)"}
                            </label>
                            <Input
                                type="password"
                                value={form.data.password}
                                onChange={(e) => form.setData("password", e.target.value)}
                                placeholder={
                                    isCreate
                                        ? "At least 8 characters"
                                        : "Leave blank to keep current"
                                }
                                autoComplete={isCreate ? undefined : "new-password"}
                                required={isCreate}
                            />
                            {form.errors.password && (
                                <p className="text-xs text-danger">{form.errors.password}</p>
                            )}
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-medium text-ink-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.data.email_verified}
                            onChange={(e) => form.setData("email_verified", e.target.checked)}
                            className="rounded border-line-strong text-primary focus:ring-primary"
                        />
                        <span>
                            {isCreate
                                ? "Mark email address as verified immediately"
                                : "Email address verified"}
                        </span>
                    </label>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing
                                ? isCreate
                                    ? "Creating..."
                                    : "Saving..."
                                : isCreate
                                  ? "Create Client"
                                  : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface DeleteClientDialogProps {
    client: ClientAccountRecord | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteClientDialog({
    client,
    onClose,
    onConfirm,
}: DeleteClientDialogProps) {
    return (
        <AlertDialog open={!!client} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete Client Account?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete{" "}
                        <span className="text-ink font-semibold">{client?.name}</span>? This
                        action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>Delete Client</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
