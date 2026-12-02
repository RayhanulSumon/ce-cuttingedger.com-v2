import { Project } from '@/types/models';
import { SectionProps } from '../shared';

export interface TileAction {
    label: string;
    href: string;
}

export interface Tile {
    id: string;
    kind: 'photo' | 'color';
    image?: string;
    bg?: string;
    fg?: string;
    label: string;
    title: string;
    description: string;
    actions: TileAction[];
}

export interface Photo {
    image: string;
    label: string;
    title: string;
    description: string;
    actions: TileAction[];
}

export interface LaneConfig {
    direction: -1 | 1;
    speedPxPerSec: number;
    seedFraction: number;
    staggerDelay: number;
}

export interface LaneState {
    offset: number;
    loopHeight: number;
    factor: number;
    seeded: boolean;
}

export interface ShowcaseProps extends SectionProps {
    projects: Project[];
}
