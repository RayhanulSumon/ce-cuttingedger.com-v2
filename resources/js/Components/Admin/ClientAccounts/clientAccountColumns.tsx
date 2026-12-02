import React from "react";
import { Link } from "@inertiajs/react";
import { Column } from "@/Components/Admin/UI/AdminDataTable";
import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import {
    Building2,
    CheckCircle2,
    Clock,
    Coins,
    Edit,
    MoreHorizontal,
    Phone,
    ShoppingBag,
    Trash2,
    UserCheck,
    UserX,
} from "lucide-react";
import { ClientAccountRecord } from "./types";

interface ClientAccountColumnsCallbacks {
    onEdit: (client: ClientAccountRecord) => void;
    onVerifyEmail: (client: ClientAccountRecord) => void;
    onToggleStatus: (client: ClientAccountRecord) => void;
    onDelete: (client: ClientAccountRecord) => void;
}

export function buildClientAccountColumns({
    onEdit,
    onVerifyEmail,
    onToggleStatus,
    onDelete,
}: ClientAccountColumnsCallbacks): Column<ClientAccountRecord>[] {
    return [
        {
            header: "Client",
            cell: (client) => (
                <div className="flex items-center gap-3">
                    {client.avatar ? (
                        <img
                            src={client.avatar}
                            alt={client.name}
                            className="w-9 h-9 rounded-full object-cover border border-line"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                            {client.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <div className="font-bold text-ink flex items-center gap-1.5">
                            <span>{client.name}</span>
                            {client.google_linked && (
                                <span className="text-2xs font-semibold px-1.5 py-0.5 rounded bg-info-soft text-info border border-info/25">
                                    Google
                                </span>
                            )}
                        </div>
                        <div className="text-xs text-subtle">{client.email}</div>
                    </div>
                </div>
            ),
        },
        {
            header: "Brand / Phone",
            cell: (client) => (
                <div className="space-y-0.5 text-xs">
                    {client.company ? (
                        <div className="font-semibold text-ink flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-faint" />
                            <span>{client.company}</span>
                        </div>
                    ) : (
                        <span className="text-faint">—</span>
                    )}
                    {client.phone && (
                        <div className="text-subtle flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-faint" />
                            <span>{client.phone}</span>
                        </div>
                    )}
                </div>
            ),
        },
        {
            header: "Email Verification",
            cell: (client) =>
                client.email_verified ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-success-soft text-success border border-success/25">
                        <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                        Verified
                    </span>
                ) : (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-warning-soft text-warning border border-warning/25">
                            <Clock className="w-3.5 h-3.5 text-warning" />
                            Unverified
                        </span>
                        <button
                            type="button"
                            onClick={() => onVerifyEmail(client)}
                            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                            Verify Now
                        </button>
                    </div>
                ),
        },
        {
            header: "Account Credits",
            cell: (client) => {
                const balance = client.credits_balance ?? 0;
                return (
                    <Link
                        href={`/admin/credit-purchases?search=${encodeURIComponent(client.email)}`}
                        className="block space-y-1 text-xs group"
                    >
                        <div className="font-bold text-ink tabular-nums flex items-center gap-1.5 group-hover:text-primary transition-colors">
                            <Coins className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span>{balance.toLocaleString()} Credits</span>
                        </div>
                        <div className="text-2xs text-subtle">
                            {client.active_plan_name || "No active plan"}
                        </div>
                        {client.credits_expires_at_formatted && (
                            <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-semibold border ${
                                    client.is_credits_expired
                                        ? "bg-danger-soft text-danger border-danger/25"
                                        : "bg-success-soft text-success border-success/25"
                                }`}
                            >
                                {client.is_credits_expired
                                    ? `Expired ${client.credits_expires_at_formatted}`
                                    : `Expires ${client.credits_expires_at_formatted}`}
                            </span>
                        )}
                    </Link>
                );
            },
        },
        {
            header: "Orders",
            cell: (client) => (
                <Link
                    href={`/admin/orders?search=${encodeURIComponent(client.email)}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-2 hover:bg-surface-3 text-xs font-bold text-ink transition-colors"
                >
                    <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                    <span>{client.orders_count ?? 0} Orders</span>
                </Link>
            ),
        },
        {
            header: "Status",
            cell: (client) => (
                <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        client.status === "active"
                            ? "bg-success-soft text-success border border-success/25"
                            : "bg-danger-soft text-danger border border-danger/25"
                    }`}
                >
                    <span
                        className={`w-1.5 h-1.5 rounded-full ${
                            client.status === "active" ? "bg-success" : "bg-danger"
                        }`}
                    />
                    <span className="capitalize">{client.status}</span>
                </span>
            ),
        },
        {
            header: "Joined",
            cell: (client) => (
                <span className="text-xs text-subtle">{client.created_at || "—"}</span>
            ),
        },
        {
            header: "",
            className: "text-right",
            cell: (client) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${client.name}`}
                            className="h-8 w-8 text-subtle hover:text-ink"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(client)} className="gap-2">
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Client</span>
                        </DropdownMenuItem>
                        {!client.email_verified && (
                            <DropdownMenuItem
                                onClick={() => onVerifyEmail(client)}
                                className="gap-2 text-success"
                            >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Mark Email Verified</span>
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => onToggleStatus(client)} className="gap-2">
                            {client.status === "active" ? (
                                <>
                                    <UserX className="w-3.5 h-3.5 text-warning" />
                                    <span>Suspend Client</span>
                                </>
                            ) : (
                                <>
                                    <UserCheck className="w-3.5 h-3.5 text-success" />
                                    <span>Activate Client</span>
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(client)}
                            className="gap-2 text-danger focus:text-danger"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Client</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];
}
