import React from "react";
import { Column } from "@/Components/Admin/UI/AdminDataTable";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { Edit, MoreHorizontal, Trash2, UserCheck, UserX } from "lucide-react";
import { formatPermissionLabel, formatRoleLabel, UserRecord } from "./types";

interface UserColumnsCallbacks {
    onEdit: (user: UserRecord) => void;
    onToggleStatus: (user: UserRecord) => void;
    onDelete: (user: UserRecord) => void;
}

export function buildUserColumns({
    onEdit,
    onToggleStatus,
    onDelete,
}: UserColumnsCallbacks): Column<UserRecord>[] {
    return [
        {
            header: "Admin User",
            cell: (user) => (
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div className="font-bold text-ink">{user.name}</div>
                        <div className="text-xs text-subtle">{user.email}</div>
                    </div>
                </div>
            ),
        },
        {
            header: "Spatie Role",
            cell: (user) => {
                const isSuper = user.role_name === "super_admin";
                return (
                    <Badge variant={isSuper ? "accent" : "success"}>
                        {formatRoleLabel(user.role_name)}
                    </Badge>
                );
            },
        },
        {
            header: "Permissions",
            cell: (user) => (
                <div className="flex flex-wrap gap-1 max-w-xs">
                    {user.role_name === "super_admin" ? (
                        <span className="text-xs font-semibold text-primary">
                            All Permissions (Super Admin)
                        </span>
                    ) : (user.permissions || []).length > 0 ? (
                        (user.permissions || []).slice(0, 4).map((p) => (
                            <span
                                key={p}
                                className="px-2 py-0.5 rounded-md bg-surface-2 text-ink-2 text-2xs font-medium"
                            >
                                {formatPermissionLabel(p)}
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-faint">No permissions</span>
                    )}
                    {(user.permissions || []).length > 4 &&
                        user.role_name !== "super_admin" && (
                            <span className="px-2 py-0.5 rounded-md bg-surface-2 text-muted text-2xs font-bold">
                                +{(user.permissions || []).length - 4} more
                            </span>
                        )}
                </div>
            ),
        },
        {
            header: "Status",
            cell: (user) => (
                <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        user.status === "active"
                            ? "bg-success-soft text-success border border-success/25"
                            : "bg-danger-soft text-danger border border-danger/25"
                    }`}
                >
                    <span
                        className={`w-1.5 h-1.5 rounded-full ${
                            user.status === "active" ? "bg-success" : "bg-danger"
                        }`}
                    />
                    <span className="capitalize">{user.status}</span>
                </span>
            ),
        },
        {
            header: "Last Login",
            cell: (user) => (
                <span className="text-xs text-subtle">
                    {user.last_login_at || "Never"}
                </span>
            ),
        },
        {
            header: "",
            className: "text-right",
            cell: (user) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${user.name}`}
                            className="h-8 w-8 text-subtle hover:text-ink"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onClick={() => onEdit(user)}
                            className="gap-2"
                        >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Admin & Role</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onToggleStatus(user)}
                            className="gap-2"
                        >
                            {user.status === "active" ? (
                                <>
                                    <UserX className="w-3.5 h-3.5 text-warning" />
                                    <span>Suspend Access</span>
                                </>
                            ) : (
                                <>
                                    <UserCheck className="w-3.5 h-3.5 text-success" />
                                    <span>Activate Access</span>
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(user)}
                            className="gap-2 text-danger focus:text-danger"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Admin</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];
}
