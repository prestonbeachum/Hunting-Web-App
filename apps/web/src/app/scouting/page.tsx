"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";

export default function ScoutingPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    coordinates: "",
    photo: "",
    notes: "",
    difficulty: "",
  });

  if (!activeHunt)
    return (
      <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">
        Create a hunt first.
      </main>
    );

  const addWaypoint = () => {
    if (!draft.name.trim()) {
      return;
    }

    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      scoutingAreas: [
        ...hunt.scoutingAreas,
        {
          id: crypto.randomUUID(),
          name: draft.name.trim(),
          coordinates: draft.coordinates.trim(),
          photos: draft.photo.trim() ? [draft.photo.trim()] : [],
          windNotes: draft.notes.trim(),
          difficulty: draft.difficulty.trim(),
        },
      ],
    }));

    setDraft({ name: "", coordinates: "", photo: "", notes: "", difficulty: "" });
    setModalOpen(false);
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.34fr_0.66fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Scouting</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Waypoint notebook</h1>
        <p className="mt-3 text-sm text-stone-400">Where am I hunting? Add waypoints, terrain notes, photos, and access details here.</p>
        <button type="button" onClick={() => setModalOpen(true)} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Waypoint
        </button>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="grid gap-3 md:grid-cols-2">
          {activeHunt.scoutingAreas.map((area) => (
            <article key={area.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
              <p className="text-lg font-semibold text-stone-50">{area.name}</p>
              <p className="text-sm text-stone-400">{area.coordinates || "No coordinates"}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-stone-500">{area.difficulty || "Unrated"}</p>
            </article>
          ))}
        </div>
        {activeHunt.scoutingAreas.length === 0 ? <p className="mt-4 text-stone-400">No waypoints yet.</p> : null}
      </section>

      <WorkspaceModal
        open={modalOpen}
        title="Add Waypoint"
        subtitle="Drop a new waypoint with the key details you need in the field."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={addWaypoint} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add waypoint
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Name">
            <input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Glassing knob" />
          </Field>
          <Field label="Coordinates">
            <input value={draft.coordinates} onChange={(event) => setDraft((current) => ({ ...current, coordinates: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="40.1234, -107.1234" />
          </Field>
          <Field label="Photo URL">
            <input value={draft.photo} onChange={(event) => setDraft((current) => ({ ...current, photo: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Optional" />
          </Field>
          <Field label="Difficulty">
            <input value={draft.difficulty} onChange={(event) => setDraft((current) => ({ ...current, difficulty: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Moderate" />
          </Field>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Access, wind, terrain, animals" />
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