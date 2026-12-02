import { TeamMember } from "@/types/models";

export interface TeamIndexProps {
    team: TeamMember[];
}

export interface TeamMemberFormData {
    name: string;
    email: string;
    role: string;
    bio: string;
    avatar: string;
    since_year: number;
    featured: boolean;
    sort_order: number;
}
