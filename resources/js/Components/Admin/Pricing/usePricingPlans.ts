import React, { useMemo, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import { PricingPlan } from "@/types/models";
import { DEFAULT_PLAN_FORM_STATE, PlanFormState } from "./types";

export function usePricingPlans(plansCount: number) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
    const [planToDelete, setPlanToDelete] = useState<PricingPlan | null>(null);
    const [featuresText, setFeaturesText] = useState(
        DEFAULT_PLAN_FORM_STATE.features.join("\n")
    );

    const form = useForm<PlanFormState>(DEFAULT_PLAN_FORM_STATE);

    const preview = useMemo(() => {
        const base = Math.max(0, Number(form.data.base_credits) || 0);
        const bonus = Math.max(0, Number(form.data.bonus_credits) || 0);
        const totalCredits = base + bonus;
        const price = Math.max(0, Number(form.data.price_amount) || 0);
        const rate = totalCredits > 0 ? price / totalCredits : 0;
        return { totalCredits, price, rate: rate.toFixed(2) };
    }, [form.data.base_credits, form.data.bonus_credits, form.data.price_amount]);

    const openCreate = () => {
        setEditingPlan(null);
        form.setData({ ...DEFAULT_PLAN_FORM_STATE, sort_order: plansCount + 1 });
        setFeaturesText(DEFAULT_PLAN_FORM_STATE.features.join("\n"));
        form.clearErrors();
        setModalOpen(true);
    };

    const openEdit = (plan: PricingPlan) => {
        const features = Array.isArray(plan.features) ? plan.features : [];
        setEditingPlan(plan);
        form.setData({
            name: plan.name,
            badge: plan.badge || (plan.is_popular ? "Most Popular" : "Credit Pack"),
            headline: plan.headline,
            base_credits: plan.base_credits ?? 500,
            bonus_credits: plan.bonus_credits ?? 0,
            price_amount: plan.price_amount ?? 250,
            validity_days: plan.validity_days ?? 90,
            cta_text: plan.cta_text,
            features,
            is_popular: Boolean(plan.is_popular),
            sort_order: plan.sort_order ?? 0,
        });
        setFeaturesText(features.join("\n"));
        form.clearErrors();
        setModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsedFeatures = featuresText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);

        form.transform((data) => ({
            ...data,
            features: parsedFeatures,
        }));

        if (editingPlan) {
            form.put(route("admin.pricing.update", editingPlan.id), {
                onSuccess: () => {
                    setModalOpen(false);
                    setEditingPlan(null);
                },
            });
            return;
        }

        form.post(route("admin.pricing.store"), {
            onSuccess: () => {
                setModalOpen(false);
            },
        });
    };

    const handleDelete = () => {
        if (!planToDelete) return;
        router.delete(route("admin.pricing.destroy", planToDelete.id), {
            onSuccess: () => setPlanToDelete(null),
        });
    };

    return {
        modalOpen,
        setModalOpen,
        editingPlan,
        planToDelete,
        setPlanToDelete,
        featuresText,
        setFeaturesText,
        form,
        preview,
        openCreate,
        openEdit,
        handleSubmit,
        handleDelete,
    };
}
