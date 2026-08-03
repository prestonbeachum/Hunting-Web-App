"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { usePlannerConfig } from "@/components/planner-provider";
import { WorkspaceModal } from "@/components/workspace-modal";
import { createEmptyHunt, speciesOptions, type HuntProject } from "@/lib/planner-config";

type HuntDraft = Pick<HuntProject, "name" | "species" | "state" | "startDate" | "endDate">;

export default function NewHuntPage() {
  const router = useRouter();
  const { createHunt } = usePlannerConfig();
  const [draft, setDraft] = useState<HuntDraft>({
    name: "",
    species: "Mule Deer",
    state: "",
    startDate: "",
    endDate: "",
  });

  const finish = () => {
    const huntId = createHunt({
      ...createEmptyHunt("draft"),
      ...draft,
      region: "",
      unit: "",
      huntingPartners: [],
      transportation: "Driving",
      accommodation: "Campground",
      missionStatus: "Planning",
      gearCategories: [],
      scoutingAreas: [],
      budgetLines: [],
      travelDays: [],
      journalEntries: [],
      prepTasks: [],
      tasks: [],
      fitnessProgress: 0,
      shootingProgress: 0,
      applicationsComplete: 0,
      weather: { latitude: 0, longitude: 0, selectedDate: draft.startDate },
    });

    router.push(`/logistics`);
    router.refresh();
    return huntId;
  };

  const ready = Boolean(draft.name.trim() && draft.state.trim() && draft.startDate && draft.endDate);

  return (
    <main className="pb-8">
      <WorkspaceModal
        open
        title="New Hunt"
        subtitle="Create the hunt in under a minute. Everything else can be added later."
        onClose={() => router.back()}
        className="max-w-3xl"
        actions={(
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-stone-400">Only the core hunt record is required now. Prep, gear, budget, and travel will fill in from this base.</p>
            <button
              type="button"
              onClick={finish}
              disabled={!ready}
              className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Create hunt
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Hunt name">
            <Input value={draft.name} onChange={(value) => setDraft((current) => ({ ...current, name: value }))} placeholder="2026 Wyoming elk" />
          </Field>
          <Field label="Species">
            <select
              value={draft.species}
              onChange={(event) => setDraft((current) => ({ ...current, species: event.target.value as HuntProject["species"] }))}
              className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none"
            >
              {speciesOptions.map((species) => (
                <option key={species} value={species} className="bg-stone-900">
                  {species}
                </option>
              ))}
            </select>
          </Field>
          <Field label="State">
            <Input value={draft.state} onChange={(value) => setDraft((current) => ({ ...current, state: value }))} placeholder="Wyoming" />
          </Field>
          <Field label="Start date">
            <Input type="date" value={draft.startDate} onChange={(value) => setDraft((current) => ({ ...current, startDate: value }))} />
          </Field>
          <Field label="End date">
            <Input type="date" value={draft.endDate} onChange={(value) => setDraft((current) => ({ ...current, endDate: value }))} />
          </Field>
        </div>

        <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">
          Optional fields like unit, partners, flights, gear, and budget are available after the hunt is created.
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

function Input({ value, onChange, type = "text", placeholder }: { value: string; onChange: (value: string) => void; type?: "text" | "date"; placeholder?: string }) {
  return <input type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />;
}