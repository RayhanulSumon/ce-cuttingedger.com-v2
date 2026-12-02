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
import { TeamMember } from "@/types/models";
import { Edit, ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";

interface TeamColumnsCallbacks {
    onEdit: (member: TeamMember) => void;
    onDelete: (member: TeamMember) => void;
}

export function buildTeamColumns({
    onEdit,
    onDelete,
}: TeamColumnsCallbacks): Column<TeamMember>[] {
    return [
        {
            header: "CREW MEMBER",
            cell: (m) => (
                <div className="flex items-center gap-3">
                    <img
                        src={m.avatar}
                        alt={m.name}
                        className="w-9 h-9 rounded-full object-cover bg-surface-2 border border-line"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80";
                        }}
                    />
                    <div>
                        <div className="font-semibold text-ink">{m.name}</div>
                        <div className="text-xs text-subtle">{m.role}</div>
                    </div>
                </div>
            ),
        },
        {
            header: "TENURE",
            cell: (m) => <span className="text-xs text-subtle">Since {m.since_year}</span>,
        },
        {
            header: "STATUS",
            cell: (m) =>
                m.featured ? (
                    <Badge variant="accent">FEATURED</Badge>
                ) : (
                    <Badge variant="outline">CREW</Badge>
                ),
        },
        {
            header: "ORDER",
            cell: (m) => <span className="text-xs text-subtle">#{m.sort_order}</span>,
        },
        {
            header: "",
            className: "text-right",
            cell: (m) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${m.name}`}
                            className="h-8 w-8 text-subtle hover:text-ink"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <a
                                href={`/team/${m.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="gap-2 cursor-pointer"
                            >
                                <ExternalLink className="w-3.5 h-3.5 text-primary-ink" />
                                <span>View Live Single Page</span>
                            </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(m)} className="gap-2">
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Operative</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(m)}
                            className="gap-2 text-danger focus:text-danger"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Purge Operative</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];
}
