import React, { useState } from "react";
import { router, useForm } from "@inertiajs/react";
import { RoleRecord, UserRecord } from "./types";

export function useUserManagement(roles: RoleRecord[]) {
    const [activeSection, setActiveSection] = useState<"staff" | "roles">("staff");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
    const [userToDelete, setUserToDelete] = useState<UserRecord | null>(null);
    const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);

    const createForm = useForm({
        name: "",
        email: "",
        role_id: roles[0]?.id || 1,
        status: "active",
        password: "",
    });

    const editForm = useForm({
        name: "",
        email: "",
        role_id: roles[0]?.id || 1,
        status: "active",
        password: "",
    });

    const createRoleForm = useForm({
        name: "",
        permissions: [] as string[],
    });

    const editRoleForm = useForm({
        permissions: [] as string[],
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(route("admin.users.store"), {
            onSuccess: () => {
                setIsCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const openEditModal = (user: UserRecord) => {
        setEditingUser(user);
        editForm.setData({
            name: user.name,
            email: user.email,
            role_id: user.role_id,
            status: user.status,
            password: "",
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        editForm.put(route("admin.users.update", editingUser.id), {
            onSuccess: () => {
                setEditingUser(null);
                editForm.reset();
            },
        });
    };

    const handleToggleStatus = (user: UserRecord) => {
        router.post(route("admin.users.toggle-status", user.id), {}, { preserveScroll: true });
    };

    const handleDelete = () => {
        if (!userToDelete) return;
        router.delete(route("admin.users.destroy", userToDelete.id), {
            preserveScroll: true,
            onSuccess: () => setUserToDelete(null),
        });
    };

    const handleCreateRole = (e: React.FormEvent) => {
        e.preventDefault();
        createRoleForm.post(route("admin.roles.store"), {
            onSuccess: () => {
                setIsCreateRoleOpen(false);
                createRoleForm.reset();
            },
        });
    };

    const openEditRoleModal = (role: RoleRecord) => {
        setEditingRole(role);
        editRoleForm.setData("permissions", role.permissions || []);
    };

    const handleUpdateRole = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingRole) return;
        editRoleForm.put(route("admin.roles.update", editingRole.id), {
            onSuccess: () => setEditingRole(null),
        });
    };

    const handleDeleteRole = (role: RoleRecord) => {
        router.delete(route("admin.roles.destroy", role.id), {
            preserveScroll: true,
        });
    };

    return {
        activeSection,
        setActiveSection,
        isCreateOpen,
        setIsCreateOpen,
        editingUser,
        setEditingUser,
        userToDelete,
        setUserToDelete,
        isCreateRoleOpen,
        setIsCreateRoleOpen,
        editingRole,
        setEditingRole,
        createForm,
        editForm,
        createRoleForm,
        editRoleForm,
        handleCreate,
        openEditModal,
        handleUpdate,
        handleToggleStatus,
        handleDelete,
        handleCreateRole,
        openEditRoleModal,
        handleUpdateRole,
        handleDeleteRole,
    };
}
