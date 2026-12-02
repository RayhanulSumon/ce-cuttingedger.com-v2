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
import { formatRoleLabel, RoleRecord, UserRecord } from "./types";

interface UserFormData {
    name: string;
    email: string;
    role_id: number;
    status: string;
    password: string;
}

interface UserFormHandle {
    data: UserFormData;
    processing: boolean;
    setData: <K extends keyof UserFormData>(key: K, value: UserFormData[K]) => void;
}

interface CreateUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    roles: RoleRecord[];
    form: UserFormHandle;
    onSubmit: (e: React.FormEvent) => void;
}

export function CreateUserDialog({
    open,
    onOpenChange,
    roles,
    form,
    onSubmit,
}: CreateUserDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Admin User</DialogTitle>
                    <DialogDescription>
                        Create an internal administrator account and assign a Spatie role.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Full Name *</label>
                        <Input
                            value={form.data.name}
                            onChange={(e) => form.setData("name", e.target.value)}
                            placeholder="Elena Rostova"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Work Email *</label>
                        <Input
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData("email", e.target.value)}
                            placeholder="elena@cuttingedger.com"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Assigned Spatie Role
                            </label>
                            <Select
                                value={form.data.role_id ? String(form.data.role_id) : ""}
                                onValueChange={(val) => form.setData("role_id", Number(val))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map((r) => (
                                        <SelectItem key={r.id} value={String(r.id)}>
                                            {formatRoleLabel(r.name)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Status</label>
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
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Password *</label>
                        <Input
                            type="password"
                            value={form.data.password}
                            onChange={(e) => form.setData("password", e.target.value)}
                            placeholder="At least 8 characters"
                            required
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
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? "Creating..." : "Create Admin"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface EditUserDialogProps {
    user: UserRecord | null;
    onClose: () => void;
    roles: RoleRecord[];
    form: UserFormHandle;
    onSubmit: (e: React.FormEvent) => void;
}

export function EditUserDialog({
    user,
    onClose,
    roles,
    form,
    onSubmit,
}: EditUserDialogProps) {
    return (
        <Dialog open={!!user} onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Admin User</DialogTitle>
                    <DialogDescription>
                        Modify administrator Spatie role, status, or reset password.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Full Name *</label>
                        <Input
                            value={form.data.name}
                            onChange={(e) => form.setData("name", e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">Work Email *</label>
                        <Input
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData("email", e.target.value)}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">
                                Assigned Spatie Role
                            </label>
                            <Select
                                value={form.data.role_id ? String(form.data.role_id) : ""}
                                onValueChange={(val) => form.setData("role_id", Number(val))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map((r) => (
                                        <SelectItem key={r.id} value={String(r.id)}>
                                            {formatRoleLabel(r.name)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-ink-2">Status</label>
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
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-ink-2">
                            Reset Password (leave blank to retain)
                        </label>
                        <Input
                            type="password"
                            value={form.data.password}
                            onChange={(e) => form.setData("password", e.target.value)}
                            placeholder="Leave blank to keep current"
                            autoComplete="new-password"
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface DeleteUserDialogProps {
    user: UserRecord | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteUserDialog({ user, onClose, onConfirm }: DeleteUserDialogProps) {
    return (
        <AlertDialog open={!!user} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete Admin User?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete{" "}
                        <span className="text-ink font-semibold">{user?.name}</span>? This
                        action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>Delete Admin</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
