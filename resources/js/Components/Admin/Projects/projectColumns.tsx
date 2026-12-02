import React from 'react';
import { Edit, ExternalLink, MoreHorizontal, Trash2 } from 'lucide-react';
import { Column } from '@/Components/Admin/UI/AdminDataTable';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { Project } from '@/types/models';
import { FALLBACK_COVER_IMAGE } from './types';

interface ProjectColumnHandlers {
    onEdit: (project: Project) => void;
    onDelete: (project: Project) => void;
}

/** Column definitions for the admin projects table. */
export function buildProjectColumns({
    onEdit,
    onDelete,
}: ProjectColumnHandlers): Column<Project>[] {
    return [
        {
            header: 'FLAGSHIP PROJECT',
            cell: (project) => (
                <div className="flex items-center gap-3">
                    <img
                        src={project.cover_image}
                        alt={project.title}
                        className="h-10 w-10 rounded-lg border border-line bg-surface-2 object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = FALLBACK_COVER_IMAGE;
                        }}
                    />
                    <div>
                        <div className="font-semibold text-ink">{project.title}</div>
                        <div className="text-xs text-subtle">
                            {project.client_name} • {project.year}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            header: 'DISCIPLINE',
            cell: (project) => (
                <Badge variant="secondary">
                    {project.category?.name || 'Unassigned'}
                </Badge>
            ),
        },
        {
            header: 'STATUS',
            cell: (project) => (
                <div className="flex flex-wrap gap-1">
                    {project.featured && <Badge variant="accent">FEATURED</Badge>}
                    {project.is_concept ? (
                        <span className="rounded border border-warning/25 bg-warning-soft px-2 py-0.5 text-2xs font-bold text-warning">
                            CONCEPT
                        </span>
                    ) : (
                        <Badge variant="outline">CLIENT WORK</Badge>
                    )}
                </div>
            ),
        },
        {
            header: 'ORDER',
            cell: (project) => (
                <span className="text-xs text-subtle">#{project.sort_order}</span>
            ),
        },
        {
            header: '',
            className: 'text-right',
            cell: (project) => (
                <div className="flex items-center justify-end gap-1">
                    {project.live_url && (
                        <a
                            href={project.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live site for ${project.title}`}
                            className="p-1.5 text-subtle transition-colors hover:text-ink"
                        >
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    )}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Actions for ${project.title}`}
                                className="h-8 w-8 text-subtle hover:text-ink"
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem
                                onClick={() => onEdit(project)}
                                className="gap-2"
                            >
                                <Edit className="h-3.5 w-3.5" />
                                <span>Edit Project</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onDelete(project)}
                                className="gap-2 text-danger focus:text-danger"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Purge Project</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ];
}
