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
import { PricingPlan } from "@/types/models";
import { Coins, Edit, MoreHorizontal, Trash2 } from "lucide-react";

interface PricingColumnsCallbacks {
    onEdit: (plan: PricingPlan) => void;
    onDelete: (plan: PricingPlan) => void;
}

export function buildPricingColumns({
    onEdit,
    onDelete,
}: PricingColumnsCallbacks): Column<PricingPlan>[] {
    return [
        {
            header: "PLAN & BADGE",
            cell: (plan) => (
                <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-ink">{plan.name}</span>
                        <span className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-2xs font-semibold text-muted">
                            {plan.badge || "Credit Pack"}
                        </span>
                    </div>
                    <div className="text-xs text-subtle max-w-md truncate">{plan.headline}</div>
                </div>
            ),
        },
        {
            header: "STUDIO CREDITS",
            cell: (plan) => {
                const base = plan.base_credits ?? 0;
                const bonus = plan.bonus_credits ?? 0;
                const total = base + bonus;
                return (
                    <div className="text-xs space-y-0.5">
                        <div className="font-bold text-ink tabular-nums flex items-center gap-1.5">
                            <Coins className="w-3.5 h-3.5 text-primary" />
                            <span>{total.toLocaleString()} Total Credits</span>
                        </div>
                        <div className="text-2xs text-subtle tabular-nums">
                            {base.toLocaleString()} base
                            {bonus > 0 ? ` + ${bonus.toLocaleString()} bonus` : ""} · Valid{" "}
                            {plan.validity_days ?? 90} days
                        </div>
                    </div>
                );
            },
        },
        {
            header: "PRICE & EFFECTIVE RATE",
            cell: (plan) => {
                const total = Math.max(1, (plan.base_credits ?? 0) + (plan.bonus_credits ?? 0));
                const priceAmount = plan.price_amount ?? 0;
                const rate =
                    priceAmount > 0
                        ? `$${(priceAmount / total).toFixed(2)} / credit`
                        : plan.billing_cycle;
                return (
                    <div className="text-xs space-y-0.5">
                        <div className="font-extrabold text-primary tabular-nums">
                            {priceAmount > 0 ? `$${priceAmount.toLocaleString()}` : plan.price}
                        </div>
                        <div className="text-2xs text-subtle tabular-nums">{rate}</div>
                    </div>
                );
            },
        },
        {
            header: "STATUS",
            cell: (plan) =>
                plan.is_popular ? (
                    <Badge className="bg-primary text-primary-foreground">MOST POPULAR</Badge>
                ) : (
                    <Badge variant="outline" className="text-muted border-line-strong">
                        STANDARD
                    </Badge>
                ),
        },
        {
            header: "ORDER",
            cell: (plan) => <span className="text-xs text-subtle">#{plan.sort_order}</span>,
        },
        {
            header: "",
            className: "text-right",
            cell: (plan) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${plan.name}`}
                            className="h-8 w-8 text-subtle hover:text-ink"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onClick={() => onEdit(plan)}
                            className="gap-2 cursor-pointer"
                        >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Plan</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(plan)}
                            className="gap-2 text-danger focus:text-danger cursor-pointer"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Plan</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];
}
