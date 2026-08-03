"use client";

import Link from "next/link";
import { useState } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import { calculateMissionReady } from "@/lib/planner-config";
import { formatDate } from "@/lib/readiness";

const stages = ["Research", "Applied", "Drawn", "Booked", "Packed", "Completed"];

function Lane({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
      <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{title}</p>
      <div className="mt-4 space-y-2">
        {items.length === 0 ? <p className="text-sm text-stone-500">Empty for now.</p> : null}
        {items.map((item) => (
          <div key={item} className="rounded-2xl border border-white/10 bg-stone-950/70 px-3 py-2 text-sm text-stone-200">
            {item}
          </div>
        ))}
      </div>
    </article>
  );
}

export default function LogisticsPage() {
  const { workspace, activeHunt, huntSummaries, selectHunt, updateHunt } = usePlannerConfig();
  const [itemDraft, setItemDraft] = useState("");
  const [itemModalOpen, setItemModalOpen] = useState(false);

  if (!activeHunt) {
    return (
      <main className="pb-8">
        <section className="rounded-[36px] border border-white/10 bg-stone-950/70 p-8 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Planning</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">No hunts yet</h1>
          <p className="mt-3 max-w-2xl text-sm text-stone-300 sm:text-base">Create a hunt from the overview and this route will populate with your timeline, board, and field-mode workflow.</p>
          <Link href="/new-hunt" className="mt-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20">
            New Hunt
          </Link>
        </section>
      </main>
    );
  }

  const missionReady = calculateMissionReady(activeHunt);
  const planningItems = activeHunt.tasks;
  const stageNotes: Record<string, string[]> = {
    Research: activeHunt.scoutingAreas.map((area) => area.name),
    Applied: planningItems.slice(0, 2),
    Drawn: planningItems.slice(2, 4),
    Booked: activeHunt.travelDays.map((day) => day.label),
    Packed: planningItems.slice(4),
    Completed: activeHunt.journalEntries.map((entry) => `${entry.year} ${entry.huntName}`),
  };

  const addPlanningItem = () => {
    const value = itemDraft.trim();

    if (!value) {
      return;
    }

    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      tasks: [...hunt.tasks, value],
    }));
    setItemDraft("");
    setItemModalOpen(false);
  };

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Planning workspace</p>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{activeHunt.name} workflow</h1>
            <p className="max-w-2xl text-sm text-stone-300 sm:text-base">Planning answers what needs to be decided: state, unit, lodging, flights, partners, regulations, public land, and backup plans.</p>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setItemModalOpen(true)} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20">
              Add Planning Item
            </button>
            <Link href="/" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-stone-200 transition hover:border-amber-400/30 hover:bg-amber-400/10">
              Back to overview
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-sm text-stone-400">Current hunt</p>
            <p className="mt-1 text-lg font-semibold text-stone-50">{activeHunt.name}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-sm text-stone-400">Dates</p>
            <p className="mt-1 text-lg font-semibold text-stone-50">
              {activeHunt.startDate ? formatDate(activeHunt.startDate) : "Set start"} - {activeHunt.endDate ? formatDate(activeHunt.endDate) : "Set end"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-sm text-stone-400">Mission ready</p>
            <p className="mt-1 text-lg font-semibold text-stone-50">{missionReady}%</p>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Decision backlog</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-50">What still needs to be decided</h2>
          </div>
          <button type="button" onClick={() => setItemModalOpen(true)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
            Add Planning Item
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {planningItems.length === 0 ? <p className="text-sm text-stone-500">Add a decision, reservation, or research item to start the plan.</p> : null}
          {planningItems.map((item, index) => (
            <article key={`${item}-${index}`} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Decision</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">{item}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.36fr_0.64fr]">
        <aside className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Hunt switcher</p>
          <div className="mt-4 space-y-2">
            {huntSummaries.map((hunt) => (
              <button
                key={hunt.id}
                type="button"
                onClick={() => selectHunt(hunt.id)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${hunt.id === activeHunt.id ? "border-amber-400/30 bg-amber-400/10" : "border-white/10 bg-stone-900/80 hover:border-white/20"}`}
              >
                <p className="text-sm font-semibold text-stone-50">{hunt.name}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-stone-400">{hunt.species} · {hunt.state || "No state"}</p>
              </button>
            ))}
            {huntSummaries.length === 0 ? <p className="text-sm text-stone-500">No other hunts yet.</p> : null}
          </div>

          <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Workspace</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">{workspace.hunts.length} hunts</p>
            <p className="mt-1 text-sm text-stone-400">{activeHunt.species} · {activeHunt.state}</p>
          </div>
        </aside>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stages.map((stage) => (
            <Lane key={stage} title={stage} items={stageNotes[stage] ?? []} />
          ))}
        </div>
      </section>

      <WorkspaceModal
        open={itemModalOpen}
        title="Add Planning Item"
        subtitle="Capture one decision or booking without leaving the planning workspace."
        onClose={() => setItemModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setItemModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={addPlanningItem} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add item
            </button>
          </div>
        )}
      >
        <label className="space-y-2 text-sm text-stone-300">
          <span className="block text-xs uppercase tracking-[0.24em] text-stone-400">Item</span>
          <input value={itemDraft} onChange={(event) => setItemDraft(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Choose unit, book Airbnb, compare flights" />
        </label>
      </WorkspaceModal>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Mission mode</p>
          <p className="mt-2 text-2xl font-semibold text-stone-50">
            {activeHunt.startDate && new Date(activeHunt.startDate).getTime() <= Date.now() ? "Field mode active" : "Planning mode"}
          </p>
          <p className="mt-3 text-sm text-stone-400">
            {activeHunt.startDate && new Date(activeHunt.startDate).getTime() <= Date.now()
              ? "Budget, training, and planning collapse away while the field checklist and weather stay visible."
              : "This hunt is still in planning. The dashboard remains in operations mode until the start date arrives."}
          </p>
        </article>

        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Workspace stats</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Hunts</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{workspace.hunts.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Scouting areas</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{activeHunt.scoutingAreas.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Journal entries</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{activeHunt.journalEntries.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Ready score</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{missionReady}%</p>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}