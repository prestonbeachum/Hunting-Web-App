"use client";

import { useMemo, useState } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import { buildBudgetBreakdown, calculateBudgetProgress, calculateGearProgress } from "@/lib/planner-config";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

type ExpenseDraft = {
  id: string | null;
  category: string;
  amount: string;
  actual: string;
  paid: string;
  notes: string;
};

function emptyDraft(): ExpenseDraft {
  return {
    id: null,
    category: "",
    amount: "",
    actual: "",
    paid: "",
    notes: "",
  };
}

function parseNumber(value: string) {
  if (!value.trim()) {
    return 0;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function BreakdownCard({ label, amount, formula, source, inputs }: { label: string; amount: number | null; formula: string; source: string; inputs: string[] }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-stone-50">{label}</p>
          <p className="text-xs uppercase tracking-[0.22em] text-stone-400">{source}</p>
        </div>
        <p className="text-2xl font-semibold text-stone-50">{amount === null ? "Not set" : currency.format(amount)}</p>
      </div>
      <p className="mt-3 text-sm text-stone-300">{formula}</p>
      <ul className="mt-3 space-y-1 text-xs text-stone-400">
        {inputs.map((input) => (
          <li key={input}>{input}</li>
        ))}
      </ul>
    </article>
  );
}

export default function BudgetPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<ExpenseDraft>(emptyDraft());

  const breakdown = useMemo(() => (activeHunt ? buildBudgetBreakdown(activeHunt) : []), [activeHunt]);
  const estimatedTotal = breakdown.reduce((sum, line) => sum + (line.amount ?? 0), 0);
  const actualTotal = activeHunt ? activeHunt.budgetLines.reduce((sum, line) => sum + (line.actual || line.expected || 0), 0) : 0;

  if (!activeHunt) {
    return <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">Create a hunt first.</main>;
  }

  const openAddExpense = () => {
    setDraft(emptyDraft());
    setModalOpen(true);
  };

  const openEditExpense = (lineId: string) => {
    const line = activeHunt.budgetLines.find((entry) => entry.id === lineId);

    if (!line) {
      return;
    }

    setDraft({
      id: line.id,
      category: line.label,
      amount: line.expected.toString(),
      actual: line.actual.toString(),
      paid: line.paid.toString(),
      notes: line.split,
    });
    setModalOpen(true);
  };

  const saveExpense = () => {
    if (!draft.category.trim()) {
      return;
    }

    const expense = {
      id: draft.id ?? crypto.randomUUID(),
      label: draft.category.trim(),
      expected: parseNumber(draft.amount),
      actual: parseNumber(draft.actual),
      paid: parseNumber(draft.paid),
      split: draft.notes.trim(),
    };

    updateHunt(activeHunt.id, (hunt) => {
      const nextBudgetLines = draft.id ? hunt.budgetLines.map((line) => (line.id === draft.id ? expense : line)) : [...hunt.budgetLines, expense];
      return {
        ...hunt,
        budgetLines: nextBudgetLines,
      };
    });

    setModalOpen(false);
  };

  const deleteExpense = (lineId: string) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      budgetLines: hunt.budgetLines.filter((line) => line.id !== lineId),
    }));
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.34fr_0.66fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Budget</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Traceable budget</h1>
        <p className="mt-3 text-sm text-stone-400">Every dollar on this page comes from hunt setup, travel reservations, gear entries, or actual expenses. Nothing is estimated behind the scenes.</p>
        <button type="button" onClick={openAddExpense} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Expense
        </button>
        <div className="mt-6 grid gap-3">
          <SummaryStat label="Estimated total" value={currency.format(estimatedTotal)} detail={`${calculateBudgetProgress(activeHunt)}% of budget categories have complete inputs`} />
          <SummaryStat label="Actual spend" value={currency.format(actualTotal)} detail="Sum of user-entered expense records" />
          <SummaryStat label="Gear readiness" value={`${calculateGearProgress(activeHunt)}%`} detail="Based on owned gear items" />
        </div>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="mb-4 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">Breakdown with formulas</div>
        <div className="space-y-3">
          {breakdown.map((line) => (
            <BreakdownCard key={line.label} label={line.label} amount={line.amount} formula={line.formula} source={line.source} inputs={line.inputs} />
          ))}
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Actual expenses</p>
              <h2 className="mt-1 text-2xl font-semibold text-stone-50">What you actually spent</h2>
            </div>
            <button type="button" onClick={openAddExpense} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Add Expense
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {activeHunt.budgetLines.length === 0 ? <p className="text-sm text-stone-500">No actual expenses yet. Add one to compare against the traceable breakdown.</p> : null}
            {activeHunt.budgetLines.map((line) => (
              <article key={line.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-stone-50">{line.label}</p>
                    <p className="text-sm text-stone-400">{line.split || "No notes"}</p>
                  </div>
                  <p className="text-2xl font-semibold text-stone-50">{currency.format(line.actual || line.expected)}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => openEditExpense(line.id)} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">Edit</button>
                  <button type="button" onClick={() => deleteExpense(line.id)} className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-rose-100 hover:bg-rose-400/20">Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title={draft.id ? "Edit Expense" : "Add Expense"}
        subtitle="Track one finance item at a time."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={saveExpense} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Save expense
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Category">
            <input value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Flights" />
          </Field>
          <Field label="Planned amount">
            <input value={draft.amount} onChange={(event) => setDraft((current) => ({ ...current, amount: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="520" />
          </Field>
          <Field label="Actual amount">
            <input value={draft.actual} onChange={(event) => setDraft((current) => ({ ...current, actual: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="520" />
          </Field>
          <Field label="Paid amount">
            <input value={draft.paid} onChange={(event) => setDraft((current) => ({ ...current, paid: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="0" />
          </Field>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Where the number came from" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
  );
}

function SummaryStat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-sm text-stone-400">{detail}</p>
    </div>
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
