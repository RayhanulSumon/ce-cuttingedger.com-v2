import React from "react";
import { Button } from "@/Components/ui/button";
import { CheckCircle2, Trash2 } from "lucide-react";
import { formatPermissionLabel, formatRoleLabel, RoleRecord } from "./types";

interface RolesGridProps {
    roles: RoleRecord[];
    permissions: string[];
    onEditRole: (role: RoleRecord) => void;
    onDeleteRole: (role: RoleRecord) => void;
}

export function RolesGrid({
    roles,
    permissions,
    onEditRole,
    onDeleteRole,
}: RolesGridProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {roles.map((role) => {
                const isCore = role.name === "super_admin" || role.name === "admin";
                return (
                    <div
                        key={role.id}
                        className="bg-surface rounded-2xl border border-line p-6 flex flex-col justify-between shadow-2xs"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-3 mb-3">
                                <div>
                                    <h3 className="text-base font-extrabold text-ink">
                                        {formatRoleLabel(role.name)}
                                    </h3>
                                    <span className="text-xs text-faint">
                                        guard: web · slug: {role.name}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEditRole(role)}
                                    >
                                        Edit Permissions
                                    </Button>
                                    {!isCore && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Delete ${formatRoleLabel(role.name)} role`}
                                            onClick={() => onDeleteRole(role)}
                                            className="text-danger hover:text-danger"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5 mt-4">
                                {permissions.map((perm) => {
                                    const enabled =
                                        role.name === "super_admin" ||
                                        (role.permissions || []).includes(perm);
                                    return (
                                        <span
                                            key={perm}
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                                                enabled
                                                    ? "bg-success-soft text-success border-success/25"
                                                    : "bg-surface-2 text-faint border-line"
                                            }`}
                                        >
                                            {enabled && (
                                                <CheckCircle2 className="w-3 h-3 text-success" />
                                            )}
                                            {formatPermissionLabel(perm)}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
