"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";

const statusOptions = ["Need", "Need Soon", "Owned", "Packed"] as const;

type GearDraft = {
  id: string | null;
  category: string;
  name: string;
  cost: string;
  weight: string;
  status: string;
  priority: string;
  notes: string;
  owned: boolean;
};

function emptyDraft(): GearDraft {
  return {
    id: null,
    category: "",
    name: "",
    cost: "",
    weight: "",
    status: "Need",
    priority: "Normal",
    notes: "",
    owned: false,
  };
}

function parseNumber(value: string) {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function matches(value: string, query: string) {
  return value.toLowerCase().includes(query.trim().toLowerCase());
}

export default function GearPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [draft, setDraft] = useState<GearDraft>(emptyDraft());

  const filteredCategories = useMemo(() => {
    if (!activeHunt) {
      return [];
    }

    return activeHunt.gearCategories
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => {
          const haystack = [category.name, item.name, item.status, item.weight, item.cost, item.notes].filter(Boolean).join(" ");
          const statusMatches = statusFilter === "All" || item.status === statusFilter;
          return statusMatches && (!query.trim() || matches(haystack, query));
        }),
      }))
      .filter((category) => category.items.length > 0 || !query.trim());
  }, [activeHunt, query, statusFilter]);

  if (!activeHunt) {
    return (
      <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">
        Create a hunt first.
      </main>
    );
  }

  const openCreateModal = () => {
    setDraft(emptyDraft());
    setModalOpen(true);
  };

  const openEditModal = (categoryName: string, item: (typeof activeHunt.gearCategories)[number]["items"][number]) => {
    setDraft({
      id: item.id,
      category: categoryName,
      name: item.name,
      cost: item.cost ?? "",
      weight: item.weight ?? "",
      status: item.status,
      priority: item.notes?.includes("Priority:") ? item.notes.split("Priority:").pop()?.trim() ?? "Normal" : "Normal",
      notes: item.notes ?? "",
      owned: item.owned,
    });
    setModalOpen(true);
  };

  const saveGearItem = () => {
    if (!draft.name.trim()) {
      return;
    }

    const gearItem = {
      id: draft.id ?? crypto.randomUUID(),
      name: draft.name.trim(),
      status: draft.status.trim() || "Need",
      weight: draft.weight.trim(),
      cost: draft.cost.trim(),
      notes: [draft.priority.trim() ? `Priority: ${draft.priority.trim()}` : null, draft.notes.trim()].filter(Boolean).join("\n"),
      owned: draft.owned || draft.status.toLowerCase().includes("owned"),
    };

    updateHunt(activeHunt.id, (hunt) => {
      const categoryName = draft.category.trim() || "General";
      const categoryIndex = hunt.gearCategories.findIndex((category) => category.name.toLowerCase() === categoryName.toLowerCase());

      if (categoryIndex >= 0) {
        const category = hunt.gearCategories[categoryIndex];
        const nextItems = draft.id ? category.items.map((item) => (item.id === draft.id ? gearItem : item)) : [...category.items, gearItem];
        return {
          ...hunt,
          gearCategories: hunt.gearCategories.map((entry, index) => (index === categoryIndex ? { ...entry, items: nextItems } : entry)),
        };
      }

      return {
        ...hunt,
        gearCategories: [...hunt.gearCategories, { id: crypto.randomUUID(), name: categoryName, items: [gearItem] }],
      };
    });

    setModalOpen(false);
  };

  const deleteGearItem = (categoryId: string, itemId: string) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      gearCategories: hunt.gearCategories
        .map((category) => (category.id === categoryId ? { ...category, items: category.items.filter((item) => item.id !== itemId) } : category))
        .filter((category) => category.items.length > 0),
    }));
  };

  const duplicateGearItem = (categoryName: string, item: (typeof activeHunt.gearCategories)[number]["items"][number]) => {
    updateHunt(activeHunt.id, (hunt) => {
      const targetCategoryIndex = hunt.gearCategories.findIndex((category) => category.name.toLowerCase() === categoryName.toLowerCase());
      const copy = { ...item, id: crypto.randomUUID(), name: `${item.name} Copy` };

      if (targetCategoryIndex >= 0) {
        return {
          ...hunt,
          gearCategories: hunt.gearCategories.map((category, index) => (index === targetCategoryIndex ? { ...category, items: [...category.items, copy] } : category)),
        };
      }

      return hunt;
    });
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.36fr_0.64fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Gear</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Gear collection</h1>
        <p className="mt-3 text-sm text-stone-400">What am I taking? Manage categories, item ownership, weights, costs, and notes from one workspace.</p>
        <button type="button" onClick={openCreateModal} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Gear
        </button>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <SummaryStat label="Categories" value={activeHunt.gearCategories.length} detail="user-created buckets" />
          <SummaryStat label="Items" value={activeHunt.gearCategories.reduce((count, category) => count + category.items.length, 0)} detail="tracked gear items" />
        </div>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Collection</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-50">Gear items</h2>
          </div>
          <button type="button" onClick={openCreateModal} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
            Add Gear
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search gear" className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
            <option value="All" className="bg-stone-900">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status} className="bg-stone-900">{status}</option>
            ))}
          </select>
        </div>

        <div className="mt-6 space-y-4">
          {filteredCategories.length === 0 ? <p className="text-stone-400">No gear items match the current search.</p> : null}
          {filteredCategories.map((category) => (
            <section key={category.id} className="rounded-[28px] border border-white/10 bg-stone-900/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{category.name}</p>
                  <p className="text-sm text-stone-500">{category.items.length} items visible</p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {category.items.map((item) => (
                  <article key={item.id} className="rounded-[24px] border border-white/10 bg-stone-950/70 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-stone-50">{item.name}</p>
                        <p className="text-sm text-stone-400">{item.status}</p>
                        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-stone-500">{item.owned ? "Owned" : "Need"}</p>
                      </div>
                      <p className="text-2xl font-semibold text-stone-50">{item.cost || "—"}</p>
                    </div>
                    <div className="mt-3 text-sm text-stone-300">
                      <p>{item.weight || "No weight entered"}</p>
                      <p className="mt-1 text-stone-400">{item.notes || "No notes"}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" onClick={() => openEditModal(category.name, item)} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">
                        Edit
                      </button>
                      <button type="button" onClick={() => duplicateGearItem(category.name, item)} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">
                        Duplicate
                      </button>
                      <button type="button" onClick={() => deleteGearItem(category.id, item.id)} className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-rose-100 hover:bg-rose-400/20">
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title={draft.id ? "Edit Gear" : "Add Gear"}
        subtitle="Add one piece of equipment without leaving the workspace."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={saveGearItem} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Save item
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
            <input value={draft.cost} onChange={(event) => setDraft((current) => ({ ...current, cost: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="120" />
          </Field>
          <Field label="Weight">
            <input value={draft.weight} onChange={(event) => setDraft((current) => ({ ...current, weight: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="24 oz" />
          </Field>
          <Field label="Status">
            <input value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Need" />
          </Field>
          <Field label="Priority">
            <input value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Normal" />
          </Field>
          <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-sm text-stone-200">
            <input type="checkbox" checked={draft.owned} onChange={(event) => setDraft((current) => ({ ...current, owned: event.target.checked }))} /> Owned
          </label>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Why it matters" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
  );
}

function SummaryStat({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-sm text-stone-400">{detail}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-2 text-sm text-stone-300">
      <span className="block text-xs uppercase tracking-[0.24em] text-stone-400">{label}</span>
      {children}
    </label>
  );
}
