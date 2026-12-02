export interface UserRecord {
    id: number;
    name: string;
    email: string;
    role_id: number;
    role_name?: string;
    permissions?: string[];
    status: string;
    last_login_at?: string;
    created_at?: string;
}

export interface RoleRecord {
    id: number;
    name: string;
    permissions?: string[];
}

export interface UsersIndexProps {
    users: UserRecord[];
    roles: RoleRecord[];
    permissions: string[];
}

export function formatRoleLabel(name?: string): string {
    if (name === "super_admin") return "Super Admin";
    if (name === "admin") return "Studio Admin";
    if (!name) return "Admin";
    return name
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

export function formatPermissionLabel(perm: string): string {
    return perm
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}
