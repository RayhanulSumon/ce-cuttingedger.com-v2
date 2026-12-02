import React from "react";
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
import { Plus } from "lucide-react";
import { formatPermissionLabel, formatRoleLabel, RoleRecord } from "./types";

function togglePermission(current: string[], perm: string): string[] {
    return current.includes(perm)
        ? current.filter((p) => p !== perm)
        : [...current, perm];
}

interface CreateRoleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    permissions: string[];
    name: string;
    selectedPermissions: string[];
    processing: boolean;
    onNameChange: (name: string) => void;
    onPermissionsChange: (next: string[]) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function CreateRoleDialog({
    open,
    onOpenChange,
    permissions,
    name,
    selectedPermissions,
    processing,
    onNameChange,
    onPermissionsChange,
    onSubmit,
}: CreateRoleDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Spatie Role</DialogTitle>
                    <DialogDescription>
                        Define a custom role and select the permissions it grants.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Role Name *</label>
                        <Input
                            value={name}
                            onChange={(e) => onNameChange(e.target.value)}
                            placeholder="e.g. Studio Manager"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-ink-2 block">
                            Assign Permissions
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {permissions.map((perm) => (
                                <label
                                    key={perm}
                                    className="flex items-center gap-2 p-2.5 rounded-xl border border-line hover:bg-surface-2 text-xs font-medium text-ink cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedPermissions.includes(perm)}
                                        onChange={() =>
                                            onPermissionsChange(
                                                togglePermission(selectedPermissions, perm)
                                            )
                                        }
                                        className="rounded border-line-strong text-primary focus:ring-primary"
                                    />
                                    <span>{formatPermissionLabel(perm)}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <Plus className="w-4 h-4 mr-1" />
                            Create Role
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface EditRoleDialogProps {
    role: RoleRecord | null;
    onClose: () => void;
    permissions: string[];
    selectedPermissions: string[];
    processing: boolean;
    onPermissionsChange: (next: string[]) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function EditRoleDialog({
    role,
    onClose,
    permissions,
    selectedPermissions,
    processing,
    onPermissionsChange,
    onSubmit,
}: EditRoleDialogProps) {
    return (
        <Dialog open={!!role} onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Edit Permissions: {formatRoleLabel(role?.name)}
                    </DialogTitle>
                    <DialogDescription>
                        Toggle the Spatie permissions assigned to this role.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {permissions.map((perm) => (
                            <label
                                key={perm}
                                className="flex items-center gap-2 p-2.5 rounded-xl border border-line hover:bg-surface-2 text-xs font-medium text-ink cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    disabled={role?.name === "super_admin"}
                                    checked={
                                        role?.name === "super_admin" ||
                                        selectedPermissions.includes(perm)
                                    }
                                    onChange={() =>
                                        onPermissionsChange(
                                            togglePermission(selectedPermissions, perm)
                                        )
                                    }
                                    className="rounded border-line-strong text-primary focus:ring-primary"
                                />
                                <span>{formatPermissionLabel(perm)}</span>
                            </label>
                        ))}
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            Save Permissions
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
