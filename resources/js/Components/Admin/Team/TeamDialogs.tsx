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
import { Textarea } from "@/Components/ui/textarea";
import { TeamMember } from "@/types/models";
import { TeamMemberFormData } from "./types";

interface TeamFormHandle {
    data: TeamMemberFormData;
    processing: boolean;
    setData: <K extends keyof TeamMemberFormData>(key: K, value: TeamMemberFormData[K]) => void;
}

interface TeamMemberFormDialogProps {
    mode: "create" | "edit";
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: TeamFormHandle;
    onSubmit: (e: React.FormEvent) => void;
}

export function TeamMemberFormDialog({
    mode,
    open,
    onOpenChange,
    form,
    onSubmit,
}: TeamMemberFormDialogProps) {
    const isCreate = mode === "create";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isCreate ? "Commission Crew Member" : "Edit Operative Profile"}
                    </DialogTitle>
                    <DialogDescription>
                        {isCreate
                            ? "Profile details, title, and studio tenure."
                            : "Revise credentials, role title, and biography."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs uppercase text-subtle">Full Name</label>
                            <Input
                                value={form.data.name}
                                onChange={(e) => form.setData("name", e.target.value)}
                                placeholder={isCreate ? "e.g. Liam Vance" : undefined}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs uppercase text-subtle">Role / Title</label>
                            <Input
                                value={form.data.role}
                                onChange={(e) => form.setData("role", e.target.value)}
                                placeholder={
                                    isCreate ? "e.g. Principal Creative Technologist" : undefined
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs uppercase text-subtle">
                            Email Address (Private / Internal)
                        </label>
                        <Input
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData("email", e.target.value)}
                            placeholder="e.g. operative@cuttingedger.com"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs uppercase text-subtle">Tenure Year</label>
                            <Input
                                type="number"
                                value={form.data.since_year}
                                onChange={(e) => form.setData("since_year", Number(e.target.value))}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs uppercase text-subtle">Sort Order</label>
                            <Input
                                type="number"
                                value={form.data.sort_order}
                                onChange={(e) => form.setData("sort_order", Number(e.target.value))}
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs uppercase text-subtle">
                            Avatar Asset Path / URL
                        </label>
                        <Input
                            value={form.data.avatar}
                            onChange={(e) => form.setData("avatar", e.target.value)}
                            placeholder={
                                isCreate
                                    ? "https://... or /images/team/member-1.jpg"
                                    : undefined
                            }
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs uppercase text-subtle">Biography</label>
                        <Textarea
                            value={form.data.bio}
                            onChange={(e) => form.setData("bio", e.target.value)}
                            placeholder={isCreate ? "Short profile background..." : undefined}
                            required
                        />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-surface-2 border border-line">
                        <div>
                            <span className="text-xs font-semibold text-ink block">
                                Featured Crew Member
                            </span>
                            <span className="text-2xs text-subtle block">
                                Display in featured team strips across the site.
                            </span>
                        </div>
                        <Switch
                            checked={form.data.featured}
                            onCheckedChange={(val) => form.setData("featured", val)}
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
                            {form.processing
                                ? isCreate
                                    ? "Adding..."
                                    : "Saving..."
                                : isCreate
                                  ? "Add to Crew"
                                  : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface DeleteTeamMemberDialogProps {
    member: TeamMember | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteTeamMemberDialog({
    member,
    onClose,
    onConfirm,
}: DeleteTeamMemberDialogProps) {
    return (
        <AlertDialog open={!!member} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Purge Operative?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you certain you wish to remove{" "}
                        <span className="text-ink font-semibold">{member?.name}</span> from the
                        studio roster?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>Purge Operative</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
