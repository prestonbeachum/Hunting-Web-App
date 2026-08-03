"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";

export default function GearPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({
    category: "",
    name: "",
    cost: "",
    weight: "",
    status: "Need",
    notes: "",
  });

  if (!activeHunt)
    return (
      <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">
        Create a hunt first.
      </main>
    );

  const addGear = () => {
    if (!draft.name.trim()) {
      return;
    }

    updateHunt(activeHunt.id, (hunt) => {
      const categoryName = draft.category.trim() || "General";
      const gearItem = {
        id: crypto.randomUUID(),
        name: draft.name.trim(),
        status: draft.status,
        weight: draft.weight.trim(),
        cost: draft.cost.trim(),
        notes: draft.notes.trim(),
        owned: draft.status.toLowerCase().includes("owned"),
      };
      const existing = hunt.gearCategories.find((category) => category.name.toLowerCase() === categoryName.toLowerCase());

      if (existing) {
        return {
          ...hunt,
          gearCategories: hunt.gearCategories.map((category) => (category.id === existing.id ? { ...category, items: [...category.items, gearItem] } : category)),
        };
      }

      return {
        ...hunt,
        gearCategories: [...hunt.gearCategories, { id: crypto.randomUUID(), name: categoryName, items: [gearItem] }],
      };
    });

    setDraft({ category: "", name: "", cost: "", weight: "", status: "Need", notes: "" });
    setModalOpen(false);
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.36fr_0.64fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Gear</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">{activeHunt.name}</h1>
        <p className="mt-3 text-sm text-stone-400">What am I taking? Manage categories, items, purchase status, weight, cost, notes, and ownership from one workspace.</p>
        <button type="button" onClick={() => setModalOpen(true)} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Gear
        </button>
        <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">One click opens a compact add form, then the item lands in its category.</div>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Current categories</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {activeHunt.gearCategories.map((category) => (
            <article key={category.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{category.name}</p>
              <p className="mt-2 text-3xl font-semibold text-stone-50">{category.items.length}</p>
              <p className="mt-1 text-sm text-stone-400">items</p>
            </article>
          ))}
        </div>
        <div className="mt-4 space-y-3">
          {activeHunt.gearCategories.length === 0 ? <p className="text-stone-400">No gear yet.</p> : null}
          {activeHunt.gearCategories.map((category) => (
            <article key={category.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
              <p className="text-lg font-semibold text-stone-50">{category.name}</p>
              <p className="text-sm text-stone-400">{category.items.length} items</p>
            </article>
          ))}
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title="Add Gear"
        subtitle="Add one piece of equipment without leaving the workspace."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={addGear} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add item
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Category">
            <input value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Optics" />
          </Field>
          <Field label="Item name">
            <input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Binocular harness" />
          </Field>
          <Field label="Cost">
            <input value={draft.cost} onChange={(event) => setDraft((current) => ({ ...current, cost: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="$120" />
          </Field>
          <Field label="Weight">
            <input value={draft.weight} onChange={(event) => setDraft((current) => ({ ...current, weight: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="24 oz" />
          </Field>
          <Field label="Status">
            <input value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Need" />
          </Field>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Why it matters" />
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