import React, { useEffect, useMemo, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import { Capability } from "@/types/models";
import { CapabilityFormData, capabilityToForm, emptyCapabilityForm } from "./types";

export function useCapabilityManager(capabilities: Capability[]) {
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");
    const [openIds, setOpenIds] = useState<Record<number, boolean>>(() =>
        capabilities[0]?.id ? { [capabilities[0].id]: true } : {}
    );
    const [editing, setEditing] = useState<Capability | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [toDelete, setToDelete] = useState<Capability | null>(null);
    const [imageError, setImageError] = useState<string | null>(null);
    const [objectPreview, setObjectPreview] = useState<string | null>(null);

    const form = useForm<CapabilityFormData>(emptyCapabilityForm());

    useEffect(() => {
        return () => {
            if (objectPreview) URL.revokeObjectURL(objectPreview);
        };
    }, [objectPreview]);

    const resetImageState = () => {
        setImageError(null);
        if (objectPreview) URL.revokeObjectURL(objectPreview);
        setObjectPreview(null);
    };

    const openCreate = (parentId = "") => {
        setEditing(null);
        setShowAdvanced(false);
        resetImageState();
        form.setData(emptyCapabilityForm(parentId));
        form.clearErrors();
        setIsOpen(true);
    };

    const openEdit = (capability: Capability) => {
        setEditing(capability);
        setShowAdvanced(false);
        resetImageState();
        form.setData(capabilityToForm(capability));
        form.clearErrors();
        setIsOpen(true);
    };

    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setImageError("Please select a valid image file (JPG, PNG, WebP, AVIF, or GIF).");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            setImageError("Image must be 10 MB or smaller.");
            return;
        }
        setImageError(null);
        if (objectPreview) URL.revokeObjectURL(objectPreview);
        setObjectPreview(URL.createObjectURL(file));
        form.setData((prev) => ({ ...prev, image_file: file, remove_image: false }));
    };

    const clearImage = () => {
        resetImageState();
        form.setData((prev) => ({ ...prev, image_file: null, remove_image: Boolean(editing?.image) }));
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            ...(editing ? { _method: "PUT" } : {}),
            parent_id: data.parent_id || null,
            tag: data.parent_id ? null : data.tag || null,
        }));
        form.post(editing ? `/admin/capabilities/${editing.id}` : "/admin/capabilities", {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                resetImageState();
                setIsOpen(false);
            },
        });
    };

    const confirmDelete = () => {
        if (!toDelete) return;
        router.delete(`/admin/capabilities/${toDelete.id}`, {
            preserveScroll: true,
            onFinish: () => setToDelete(null),
        });
    };

    const toggleCategory = (id: number) =>
        setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

    const allExpanded =
        capabilities.length > 0 && capabilities.every((c) => Boolean(openIds[c.id]));

    const toggleAllCategories = () => {
        const next = !allExpanded;
        const updated: Record<number, boolean> = {};
        capabilities.forEach((c) => {
            updated[c.id] = next;
        });
        setOpenIds(updated);
    };

    const selectCategoryFilter = (value: number | "all") => {
        setCategoryFilter(value);
        if (value !== "all") setOpenIds((prev) => ({ ...prev, [value]: true }));
    };

    const filteredCapabilities = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return capabilities
            .filter((main) => categoryFilter === "all" || main.id === categoryFilter)
            .map((main) => {
                const children = main.children ?? [];
                if (!q) return { main, children };
                const mainMatches =
                    main.title.toLowerCase().includes(q) ||
                    (main.tag || "").toLowerCase().includes(q) ||
                    main.subtitle.toLowerCase().includes(q);
                if (mainMatches) return { main, children };
                const matchingChildren = children.filter(
                    (child) =>
                        child.title.toLowerCase().includes(q) ||
                        child.subtitle.toLowerCase().includes(q)
                );
                return matchingChildren.length > 0 ? { main, children: matchingChildren } : null;
            })
            .filter((entry): entry is { main: Capability; children: Capability[] } => entry !== null);
    }, [capabilities, categoryFilter, searchQuery]);

    const activePreview = objectPreview ?? (!form.data.remove_image ? editing?.image ?? null : null);

    return {
        searchQuery, setSearchQuery, categoryFilter, selectCategoryFilter, openIds,
        toggleCategory, allExpanded, toggleAllCategories, filteredCapabilities,
        editing, isOpen, setIsOpen, showAdvanced, setShowAdvanced, toDelete, setToDelete,
        imageError, activePreview, form, openCreate, openEdit, handleImageSelect,
        clearImage, submit, confirmDelete,
    };
}
