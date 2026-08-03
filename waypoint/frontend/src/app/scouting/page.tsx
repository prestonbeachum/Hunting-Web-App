"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import type { ScoutingArea } from "@/lib/planner-config";

type WaypointDraft = {
  id: string | null;
  name: string;
  coordinates: string;
  elevation: string;
  photo: string;
  difficulty: string;
  notes: string;
  accessNotes: string;
  water: string;
  distance: string;
  windNotes: string;
  animalNotes: string;
};

function emptyDraft(): WaypointDraft {
  return {
    id: null,
    name: "",
    coordinates: "",
    elevation: "",
    photo: "",
    difficulty: "",
    notes: "",
    accessNotes: "",
    water: "",
    distance: "",
    windNotes: "",
    animalNotes: "",
  };
}

function matchesWaypoint(area: ScoutingArea, query: string) {
  if (!query.trim()) {
    return true;
  }

  const haystack = [area.name, area.coordinates, area.elevation, area.difficulty, area.windNotes, area.animalNotes, area.accessNotes, area.water, area.distance, area.photos?.join(" "), area.waypoints?.join(" ")].filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

function sortWaypoints(items: ScoutingArea[]) {
  return items.slice().sort((left, right) => left.name.localeCompare(right.name));
}

function WaypointCard({ area, onEdit, onDelete, onDuplicate }: { area: ScoutingArea; onEdit: () => void; onDelete: () => void; onDuplicate: () => void }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-stone-50">{area.name}</p>
          <p className="text-sm text-stone-400">{area.coordinates || "No coordinates"}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-stone-500">{area.difficulty || "Unrated"}</p>
        </div>
        <button type="button" onClick={onEdit} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">
          Edit
        </button>
      </div>
      <p className="mt-3 text-sm text-stone-300">{area.windNotes || area.animalNotes || area.accessNotes || area.water || area.distance || "No notes yet"}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onDuplicate} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">Duplicate</button>
        <button type="button" onClick={onDelete} className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-rose-100 hover:bg-rose-400/20">Delete</button>
      </div>
    </article>
  );
}

export default function ScoutingPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<WaypointDraft>(emptyDraft());

  const filteredAreas = useMemo(() => {
    if (!activeHunt) {
      return [];
    }

    return sortWaypoints(activeHunt.scoutingAreas.filter((area) => matchesWaypoint(area, query)));
  }, [activeHunt, query]);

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

  const openEditModal = (area: ScoutingArea) => {
    setDraft({
      id: area.id,
      name: area.name,
      coordinates: area.coordinates ?? "",
      elevation: area.elevation ?? "",
      photo: area.photos?.[0] ?? "",
      difficulty: area.difficulty ?? "",
      notes: area.windNotes ?? "",
      accessNotes: area.accessNotes ?? "",
      water: area.water ?? "",
      distance: area.distance ?? "",
      windNotes: area.windNotes ?? "",
      animalNotes: area.animalNotes ?? "",
    });
    setModalOpen(true);
  };

  const saveWaypoint = () => {
    if (!draft.name.trim()) {
      return;
    }

    const waypoint: ScoutingArea = {
      id: draft.id ?? crypto.randomUUID(),
      name: draft.name.trim(),
      coordinates: draft.coordinates.trim(),
      elevation: draft.elevation.trim(),
      photos: draft.photo.trim() ? [draft.photo.trim()] : [],
      windNotes: draft.windNotes.trim() || draft.notes.trim(),
      animalNotes: draft.animalNotes.trim(),
      accessNotes: draft.accessNotes.trim(),
      water: draft.water.trim(),
      distance: draft.distance.trim(),
      difficulty: draft.difficulty.trim(),
      waypoints: [],
    };

    updateHunt(activeHunt.id, (hunt) => {
      const nextAreas = draft.id ? hunt.scoutingAreas.map((area) => (area.id === draft.id ? waypoint : area)) : [...hunt.scoutingAreas, waypoint];
      return {
        ...hunt,
        scoutingAreas: nextAreas,
      };
    });

    setModalOpen(false);
  };

  const deleteWaypoint = (areaId: string) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      scoutingAreas: hunt.scoutingAreas.filter((area) => area.id !== areaId),
    }));
  };

  const duplicateWaypoint = (area: ScoutingArea) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      scoutingAreas: [
        ...hunt.scoutingAreas,
        {
          ...area,
          id: crypto.randomUUID(),
          name: `${area.name} Copy`,
        },
      ],
    }));
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.34fr_0.66fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Scouting</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Waypoint notebook</h1>
        <p className="mt-3 text-sm text-stone-400">Where am I hunting? Add waypoints, terrain notes, photos, access details, and difficulty to a searchable waypoint collection.</p>
        <button type="button" onClick={openCreateModal} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Waypoint
        </button>
        <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">No scouting areas yet. Click Add Waypoint to begin marking glassing locations, trailheads, parking, or water sources.</div>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Collection</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-50">Waypoints</h2>
          </div>
          <button type="button" onClick={openCreateModal} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
            Add Waypoint
          </button>
        </div>

        <div className="mt-4">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search waypoints" className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {filteredAreas.length === 0 ? <p className="text-stone-400">No waypoints match the current search.</p> : null}
          {filteredAreas.map((area) => (
            <WaypointCard key={area.id} area={area} onEdit={() => openEditModal(area)} onDelete={() => deleteWaypoint(area.id)} onDuplicate={() => duplicateWaypoint(area)} />
          ))}
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title={draft.id ? "Edit Waypoint" : "Add Waypoint"}
        subtitle="Drop a new waypoint with the key details you need in the field."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={saveWaypoint} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Save waypoint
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
          <Field label="Elevation">
            <input value={draft.elevation} onChange={(event) => setDraft((current) => ({ ...current, elevation: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="8,420 ft" />
          </Field>
          <Field label="Photo URL">
            <input value={draft.photo} onChange={(event) => setDraft((current) => ({ ...current, photo: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Optional" />
          </Field>
          <Field label="Difficulty">
            <input value={draft.difficulty} onChange={(event) => setDraft((current) => ({ ...current, difficulty: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Moderate" />
          </Field>
          <Field label="Access notes">
            <input value={draft.accessNotes} onChange={(event) => setDraft((current) => ({ ...current, accessNotes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Trailhead, gate, hike in" />
          </Field>
          <Field label="Water">
            <input value={draft.water} onChange={(event) => setDraft((current) => ({ ...current, water: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Creek nearby" />
          </Field>
          <Field label="Distance">
            <input value={draft.distance} onChange={(event) => setDraft((current) => ({ ...current, distance: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="2.4 miles" />
          </Field>
          <Field label="Wind notes">
            <input value={draft.windNotes} onChange={(event) => setDraft((current) => ({ ...current, windNotes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Thermals, ridge, morning wind" />
          </Field>
          <Field label="Animal notes">
            <input value={draft.animalNotes} onChange={(event) => setDraft((current) => ({ ...current, animalNotes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Bedding, feed, movement" />
          </Field>
          <Field label="General notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Optional notes" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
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
