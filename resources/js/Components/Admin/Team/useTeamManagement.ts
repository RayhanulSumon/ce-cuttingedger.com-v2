import React, { useState } from "react";
import { router, useForm } from "@inertiajs/react";
import { TeamMember } from "@/types/models";
import { TeamMemberFormData } from "./types";

export function useTeamManagement() {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
    const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

    const createForm = useForm<TeamMemberFormData>({
        name: "",
        email: "",
        role: "",
        bio: "",
        avatar: "/images/team/member-1.jpg",
        since_year: 2022,
        featured: true,
        sort_order: 0,
    });

    const editForm = useForm<TeamMemberFormData>({
        name: "",
        email: "",
        role: "",
        bio: "",
        avatar: "",
        since_year: 2022,
        featured: true,
        sort_order: 0,
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(route("admin.team.store"), {
            onSuccess: () => {
                setIsCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const openEdit = (m: TeamMember) => {
        setEditingMember(m);
        editForm.setData({
            name: m.name,
            email: m.email || "",
            role: m.role,
            bio: m.bio || "",
            avatar: m.avatar || "",
            since_year: Number(m.since_year) || 2022,
            featured: Boolean(m.featured),
            sort_order: Number(m.sort_order ?? 0),
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingMember) return;
        editForm.put(route("admin.team.update", editingMember.id), {
            onSuccess: () => {
                setEditingMember(null);
                editForm.reset();
            },
        });
    };

    const handleDelete = () => {
        if (!memberToDelete) return;
        router.delete(route("admin.team.destroy", memberToDelete.id), {
            onSuccess: () => setMemberToDelete(null),
        });
    };

    return {
        isCreateOpen,
        setIsCreateOpen,
        editingMember,
        setEditingMember,
        memberToDelete,
        setMemberToDelete,
        createForm,
        editForm,
        handleCreate,
        openEdit,
        handleUpdate,
        handleDelete,
    };
}
