import React, { useState } from "react";
import { router, useForm } from "@inertiajs/react";
import { ClientAccountFormData, ClientAccountRecord } from "./types";

export function useClientAccounts(clientRoleId: number) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<ClientAccountRecord | null>(null);
    const [clientToDelete, setClientToDelete] = useState<ClientAccountRecord | null>(null);

    const createForm = useForm<ClientAccountFormData>({
        name: "",
        email: "",
        company: "",
        phone: "",
        role_id: clientRoleId,
        status: "active",
        email_verified: true,
        password: "",
    });

    const editForm = useForm<ClientAccountFormData>({
        name: "",
        email: "",
        company: "",
        phone: "",
        role_id: clientRoleId,
        status: "active",
        email_verified: true,
        password: "",
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(route("admin.client-accounts.store"), {
            onSuccess: () => {
                setIsCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const openEditModal = (client: ClientAccountRecord) => {
        setEditingClient(client);
        editForm.setData({
            name: client.name,
            email: client.email,
            company: client.company || "",
            phone: client.phone || "",
            role_id: clientRoleId,
            status: client.status,
            email_verified: !!client.email_verified,
            password: "",
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingClient) return;
        editForm.put(route("admin.client-accounts.update", editingClient.id), {
            onSuccess: () => {
                setEditingClient(null);
                editForm.reset();
            },
        });
    };

    const handleToggleStatus = (client: ClientAccountRecord) => {
        router.post(
            route("admin.client-accounts.toggle-status", client.id),
            {},
            { preserveScroll: true }
        );
    };

    const handleVerifyEmail = (client: ClientAccountRecord) => {
        router.post(
            route("admin.client-accounts.verify-email", client.id),
            {},
            { preserveScroll: true }
        );
    };

    const handleDelete = () => {
        if (!clientToDelete) return;
        router.delete(route("admin.client-accounts.destroy", clientToDelete.id), {
            preserveScroll: true,
            onSuccess: () => setClientToDelete(null),
        });
    };

    return {
        isCreateOpen,
        setIsCreateOpen,
        editingClient,
        setEditingClient,
        clientToDelete,
        setClientToDelete,
        createForm,
        editForm,
        handleCreate,
        openEditModal,
        handleUpdate,
        handleToggleStatus,
        handleVerifyEmail,
        handleDelete,
    };
}
