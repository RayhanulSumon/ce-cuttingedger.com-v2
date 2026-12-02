import { Capability } from "@/types/models";

export interface CapabilitiesIndexProps {
    capabilities: Capability[];
}

export interface CapabilityFormData {
    parent_id: string;
    title: string;
    slug: string;
    tag: string;
    subtitle: string;
    icon: string;
    image_file: File | null;
    remove_image: boolean;
    meta_title: string;
    meta_description: string;
    is_active: boolean;
    sort_order: number;
}

export const emptyCapabilityForm = (parentId = ""): CapabilityFormData => ({
    parent_id: parentId,
    title: "",
    slug: "",
    tag: "",
    subtitle: "",
    icon: "Layers",
    image_file: null,
    remove_image: false,
    meta_title: "",
    meta_description: "",
    is_active: true,
    sort_order: 0,
});

export const capabilityToForm = (capability: Capability): CapabilityFormData => ({
    parent_id: capability.parent_id ? String(capability.parent_id) : "",
    title: capability.title,
    slug: capability.slug,
    tag: capability.tag ?? "",
    subtitle: capability.subtitle,
    icon: capability.icon,
    image_file: null,
    remove_image: false,
    meta_title: capability.meta_title ?? "",
    meta_description: capability.meta_description ?? "",
    is_active: capability.is_active,
    sort_order: capability.sort_order,
});
