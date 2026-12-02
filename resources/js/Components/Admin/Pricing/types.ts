import { PricingPlan } from "@/types/models";

export interface PricingIndexProps {
    plans: PricingPlan[];
    pendingCreditOrdersCount?: number;
    totalCreditOrdersCount?: number;
}

export interface PlanFormState {
    name: string;
    badge: string;
    headline: string;
    base_credits: number;
    bonus_credits: number;
    price_amount: number;
    validity_days: number;
    cta_text: string;
    features: string[];
    is_popular: boolean;
    sort_order: number;
}

export const DEFAULT_PLAN_FORM_STATE: PlanFormState = {
    name: "",
    badge: "Credit Pack",
    headline: "",
    base_credits: 500,
    bonus_credits: 0,
    price_amount: 250,
    validity_days: 90,
    cta_text: "Buy Plan",
    features: ["Valid for 90 days from activation", "Use across 2D, 3D, DTP & Try-On"],
    is_popular: false,
    sort_order: 0,
};
