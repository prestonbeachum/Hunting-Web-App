"use client";

import { useMemo } from "react";
import { useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import { calculateBudgetProgress, calculateGearProgress } from "@/lib/planner-config";

type BudgetLineEstimate = {
  label: string;
  amount: number;
  detail: string;
};

function estimateBudget(hunt: NonNullable<ReturnType<typeof usePlannerConfig>["activeHunt"]>) {
  const tripDays = hunt.startDate && hunt.endDate ? Math.max(1, Math.ceil((new Date(`${hunt.endDate}T12:00:00`).getTime() - new Date(`${hunt.startDate}T12:00:00`).getTime()) / (1000 * 60 * 60 * 24)) + 1) : 0;
  const hunters = Math.max(1, hunt.huntingPartners.length + 1);
  const flying = hunt.transportation === "Flying";
  const lodging = hunt.accommodation === "Airbnb" || hunt.accommodation === "Hotel" ? 180 * Math.max(1, tripDays) : 45 * Math.max(1, tripDays);
  const flights = flying ? 520 * hunters : 0;
  const rental = flying ? 380 : hunt.transportation === "Driving" && tripDays > 3 ? 220 : 0;
  const fuel = hunt.transportation === "Driving" ? Math.max(120, Math.round(tripDays * 35)) : 0;
  const food = Math.max(125, Math.round(tripDays * hunters * 28));
  const tags = hunt.species === "Elk" ? 740 : hunt.species === "Mule Deer" ? 420 : 360;
  const equipment = hunt.gearCategories.reduce((sum, category) => sum + category.items.reduce((itemSum, item) => itemSum + (Number(item.cost?.replace(/[^0-9.]/g, "")) || 0), 0), 0);

  return [
    { label: "Flights", amount: flights, detail: flights > 0 ? "Estimated" : "Not needed" },
    { label: "Rental", amount: rental, detail: rental > 0 ? "Estimated" : "Not needed" },
    { label: "Fuel", amount: fuel, detail: fuel > 0 ? "Estimated" : "Not needed" },
    { label: "Food", amount: food, detail: "Estimated" },
    { label: "Tags", amount: tags, detail: "Estimated" },
    { label: "Equipment", amount: equipment, detail: "Calculated from Gear" },
    { label: "Lodging", amount: lodging, detail: "Calculated from Travel" },
  ] satisfies BudgetLineEstimate[];
}

export default function BudgetPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({
    category: "",
    amount: "",
    paid: false,
    planned: true,
    notes: "",
  });

  const totals = useMemo(() => (activeHunt ? estimateBudget(activeHunt) : []), [activeHunt]);

  if (!activeHunt) return <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">Create a hunt first.</main>;

  const addExpense = () => {
    if (!draft.category.trim() || !draft.amount.trim()) {
      return;
    }

    const amount = Number(draft.amount);

    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      budgetLines: [
        ...hunt.budgetLines,
        {
          id: crypto.randomUUID(),
          label: draft.category.trim(),
          expected: Number.isFinite(amount) ? amount : 0,
          actual: draft.planned ? 0 : Number.isFinite(amount) ? amount : 0,
          paid: draft.paid ? Number.isFinite(amount) ? amount : 0 : 0,
          split: draft.notes.trim(),
        },
      ],
    }));

    setDraft({ category: "", amount: "", paid: false, planned: true, notes: "" });
    setModalOpen(false);
  };

  const estimatedTotal = totals.reduce((sum, line) => sum + line.amount, 0);
  const actualTotal = activeHunt.budgetLines.reduce((sum, line) => sum + line.actual, 0);

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.34fr_0.66fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Budget</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Automatic budget</h1>
        <p className="mt-3 text-sm text-stone-400">What will this cost? Estimates build from trip length, travel mode, accommodation, hunt species, and gear costs. Actual expenses stay editable below.</p>
        <button type="button" onClick={() => setModalOpen(true)} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Expense
        </button>
        <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Estimated total</p>
          <p className="mt-2 text-4xl font-semibold text-stone-50">${estimatedTotal}</p>
          <p className="mt-1 text-sm text-stone-400">{calculateBudgetProgress(activeHunt)}% of budget lines accounted for</p>
        </div>
        <div className="mt-4 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">Actual spend: ${actualTotal}</div>
        <div className="mt-4 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">Gear readiness: {calculateGearProgress(activeHunt)}%</div>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="mb-4 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">Finance only: no planning, gear, or travel editing here. Add expenses and compare them to the automatic estimate.</div>
        <div className="space-y-3">
          {totals.map((line) => (
            <article key={line.label} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-stone-50">{line.label}</p>
                  <p className="text-sm text-stone-400">{line.detail}</p>
                </div>
                <p className="text-2xl font-semibold text-stone-50">${line.amount}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Actual expenses</p>
          <div className="mt-4 space-y-3">
            {activeHunt.budgetLines.length === 0 ? <p className="text-sm text-stone-500">No actual expenses yet.</p> : null}
            {activeHunt.budgetLines.map((line) => (
              <article key={line.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-stone-50">{line.label}</p>
                    <p className="text-sm text-stone-400">{line.split || "No notes"}</p>
                  </div>
                  <p className="text-2xl font-semibold text-stone-50">${line.actual || line.expected}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title="Add Expense"
        subtitle="Track one finance item at a time."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={addExpense} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add expense
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Category">
            <input value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Flights" />
          </Field>
          <Field label="Amount">
            <input value={draft.amount} onChange={(event) => setDraft((current) => ({ ...current, amount: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="520" />
          </Field>
          <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-sm text-stone-200">
            <input type="checkbox" checked={draft.paid} onChange={(event) => setDraft((current) => ({ ...current, paid: event.target.checked }))} /> Paid
          </label>
          <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-sm text-stone-200">
            <input type="checkbox" checked={draft.planned} onChange={(event) => setDraft((current) => ({ ...current, planned: event.target.checked }))} /> Planned
          </label>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Deposit due next Friday" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-2 text-sm text-stone-300">
      <span className="block text-xs uppercase tracking-[0.24em] text-stone-400">{label}</span>
      {children}
    </label>
  );
}