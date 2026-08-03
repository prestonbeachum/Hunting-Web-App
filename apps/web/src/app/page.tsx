"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePlannerConfig } from "@/components/planner-provider";
import { WeatherPanel } from "@/components/weather-panel";
import {
  accommodationOptions,
  calculateBudgetProgress,
  calculateGearProgress,
  calculateMissionReady,
  calculateScoutingProgress,
  calculateTravelProgress,
  createEmptyHunt,
  speciesOptions,
  transportationOptions,
  type HuntProject,
} from "@/lib/planner-config";
import { formatDate, formatCountdown, progressToWidth } from "@/lib/readiness";

type HuntFormState = {
  name: string;
  species: HuntProject["species"];
  state: string;
  region: string;
  unit: string;
  startDate: string;
  endDate: string;
  huntingPartners: string;
  transportation: HuntProject["transportation"];
  accommodation: HuntProject["accommodation"];
};

const sectionClass = "rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25";

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-gradient-to-r from-amber-300 via-lime-200 to-emerald-400" style={{ width: progressToWidth(progress) }} />
    </div>
  );
}

function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel: string; onAction: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{title}</p>
      <button
        type="button"
        onClick={onAction}
        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-stone-200 transition hover:border-amber-400/30 hover:bg-amber-400/10"
      >
        Edit
      </button>
    </div>
  );
}

function Wizard({ onCreate }: { onCreate: (hunt: Omit<HuntProject, "id">) => void }) {
  const [form, setForm] = useState<HuntFormState>({
    name: "",
    species: "Mule Deer",
    state: "",
    region: "",
    unit: "",
    startDate: "",
    endDate: "",
    huntingPartners: "",
    transportation: "Driving",
    accommodation: "Campground",
  });

  return (
    <section className={sectionClass} id="wizard">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Welcome to Waypoint</p>
        <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">Create your first hunt</h1>
        <p className="max-w-2xl text-sm text-stone-300 sm:text-base">
          The workspace starts empty. Add one hunt and the dashboard, planning board, gear, budget, weather, and journal will all build from that record.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm text-stone-300">
          Hunt name
          <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          Species
          <select value={form.species} onChange={(event) => setForm((current) => ({ ...current, species: event.target.value as HuntFormState["species"] }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
            {speciesOptions.map((species) => (
              <option key={species} value={species} className="bg-stone-900">{species}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          State
          <input value={form.state} onChange={(event) => setForm((current) => ({ ...current, state: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          Region
          <input value={form.region} onChange={(event) => setForm((current) => ({ ...current, region: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          Unit
          <input value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          Hunting partners
          <input value={form.huntingPartners} onChange={(event) => setForm((current) => ({ ...current, huntingPartners: event.target.value }))} placeholder="Comma separated" className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          Start date
          <input type="date" value={form.startDate} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          End date
          <input type="date" value={form.endDate} onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
        </label>
        <label className="space-y-2 text-sm text-stone-300">
          Transportation
          <select value={form.transportation} onChange={(event) => setForm((current) => ({ ...current, transportation: event.target.value as HuntFormState["transportation"] }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
            {transportationOptions.map((option) => (
              <option key={option} value={option} className="bg-stone-900">{option}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm text-stone-300 md:col-span-2">
          Accommodation
          <select value={form.accommodation} onChange={(event) => setForm((current) => ({ ...current, accommodation: event.target.value as HuntFormState["accommodation"] }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
            {accommodationOptions.map((option) => (
              <option key={option} value={option} className="bg-stone-900">{option}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-stone-400">No JSON. No save button. The hunt becomes the workspace.</p>
        <button
          type="button"
          onClick={() => {
            onCreate({
              name: form.name.trim() || "Untitled hunt",
              species: form.species,
              state: form.state.trim(),
              region: form.region.trim(),
              unit: form.unit.trim(),
              startDate: form.startDate,
              endDate: form.endDate,
              huntingPartners: form.huntingPartners.split(",").map((item) => item.trim()).filter(Boolean),
              transportation: form.transportation,
              accommodation: form.accommodation,
              missionStatus: "Planning",
              gearCategories: [],
              scoutingAreas: [],
              budgetLines: [],
              travelDays: [],
              journalEntries: [],
              tasks: [],
              fitnessProgress: 0,
              shootingProgress: 0,
              applicationsComplete: 0,
              weather: { latitude: 0, longitude: 0, selectedDate: form.startDate },
            });
          }}
          className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20"
        >
          Create hunt
        </button>
      </div>
    </section>
  );
}

export default function Home() {
  const { workspace, activeHunt, huntSummaries, createHunt, updateHunt, deleteHunt, duplicateHunt, archiveHunt, selectHunt } = usePlannerConfig();
  const [editorOpen, setEditorOpen] = useState(false);
  const now = useMemo(() => new Date(), []);

  if (!activeHunt) {
    return <Wizard onCreate={(hunt) => createHunt(hunt)} />;
  }

  const updateActiveHunt = (updater: (hunt: HuntProject) => HuntProject) => updateHunt(activeHunt.id, updater);
  const missionReady = calculateMissionReady(activeHunt);
  const gearProgress = calculateGearProgress(activeHunt);
  const budgetProgress = calculateBudgetProgress(activeHunt);
  const travelProgress = calculateTravelProgress(activeHunt);
  const scoutingProgress = calculateScoutingProgress(activeHunt);
  const expeditionMode = Boolean(activeHunt.startDate && new Date(activeHunt.startDate).getTime() <= now.getTime());
  const daysRemaining = activeHunt.startDate ? formatCountdown(activeHunt.startDate, now) : "Live";

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className={sectionClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-amber-200/80">{workspace.appName}</p>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{activeHunt.name}</h1>
            <p className="max-w-2xl text-base text-stone-300 sm:text-lg">
              {workspace.appTagline} - {activeHunt.species} in {activeHunt.state || "Unknown state"}{activeHunt.region ? ` · ${activeHunt.region}` : ""}
            </p>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => duplicateHunt(activeHunt.id)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:border-amber-400/30 hover:bg-amber-400/10">Duplicate</button>
            <button type="button" onClick={() => archiveHunt(activeHunt.id)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:border-amber-400/30 hover:bg-amber-400/10">Archive</button>
            <button type="button" onClick={() => deleteHunt(activeHunt.id)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:border-rose-400/30 hover:bg-rose-400/10">Delete</button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-[28px] border border-white/10 bg-stone-900/80 p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Mission ready</p>
                <p className="mt-2 text-5xl font-semibold text-stone-50">{missionReady}%</p>
              </div>
              <div className="text-right text-sm text-stone-400">
                <p>{daysRemaining}</p>
                <p>{activeHunt.missionStatus}</p>
              </div>
            </div>
            <div className="mt-4"><ProgressBar progress={missionReady} /></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4"><p className="text-xs uppercase tracking-[0.22em] text-stone-400">Start</p><p className="mt-1 text-sm font-semibold text-stone-50">{activeHunt.startDate ? formatDate(activeHunt.startDate) : "Set start date"}</p></div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4"><p className="text-xs uppercase tracking-[0.22em] text-stone-400">End</p><p className="mt-1 text-sm font-semibold text-stone-50">{activeHunt.endDate ? formatDate(activeHunt.endDate) : "Set end date"}</p></div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4"><p className="text-xs uppercase tracking-[0.22em] text-stone-400">Partners</p><p className="mt-1 text-sm font-semibold text-stone-50">{activeHunt.huntingPartners.length ? activeHunt.huntingPartners.join(", ") : "Invite partners"}</p></div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4"><p className="text-xs uppercase tracking-[0.22em] text-stone-400">Travel</p><p className="mt-1 text-sm font-semibold text-stone-50">{activeHunt.transportation} / {activeHunt.accommodation}</p></div>
            </div>
          </div>

          <div className="space-y-4">
            <WeatherPanel
              label="Weather"
              latitude={activeHunt.weather.latitude}
              longitude={activeHunt.weather.longitude}
              selectedDate={activeHunt.weather.selectedDate || activeHunt.startDate || now.toISOString().slice(0, 10)}
              onDateChange={(value) => updateActiveHunt((hunt) => ({ ...hunt, weather: { ...hunt.weather, selectedDate: value } }))}
            />

            <div className="rounded-[26px] border border-white/10 bg-stone-950/70 p-4">
              <SectionHeader title="Today’s tasks" actionLabel="Edit" onAction={() => setEditorOpen((current) => !current)} />
              <div className="mt-4 space-y-2">
                {activeHunt.tasks.length === 0 ? <p className="text-sm text-stone-500">No tasks yet. Add your first one.</p> : null}
                {activeHunt.tasks.map((task, index) => (
                  <div key={`${task}-${index}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-sm text-stone-200">
                    <input
                      value={task}
                      onChange={(event) => updateActiveHunt((hunt) => ({ ...hunt, tasks: hunt.tasks.map((current, currentIndex) => (currentIndex === index ? event.target.value : current)) }))}
                      className="w-full bg-transparent outline-none"
                    />
                    <button type="button" onClick={() => updateActiveHunt((hunt) => ({ ...hunt, tasks: hunt.tasks.filter((_, currentIndex) => currentIndex !== index) }))} className="ml-3 text-xs uppercase tracking-[0.2em] text-stone-500 hover:text-rose-200">Delete</button>
                  </div>
                ))}
                {editorOpen ? (
                  <div className="flex gap-2">
                    <input id="new-task" placeholder="Add task" className="flex-1 rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById("new-task") as HTMLInputElement | null;
                        const value = input?.value.trim();
                        if (!value) return;
                        updateActiveHunt((hunt) => ({ ...hunt, tasks: [...hunt.tasks, value] }));
                        if (input) input.value = "";
                      }}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs uppercase tracking-[0.2em] text-stone-200"
                    >
                      Add
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <div className="grid gap-4 lg:grid-cols-[0.32fr_0.68fr]">
          <aside className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Hunts</p>
              <Link href="#wizard" className="text-xs uppercase tracking-[0.2em] text-emerald-200 hover:text-emerald-100">+ Hunt</Link>
            </div>
            <div className="mt-4 space-y-2">
              {huntSummaries.map((hunt) => (
                <button
                  key={hunt.id}
                  type="button"
                  onClick={() => selectHunt(hunt.id)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${hunt.id === activeHunt.id ? "border-amber-400/30 bg-amber-400/10" : "border-white/10 bg-stone-950/70 hover:border-white/20"}`}
                >
                  <p className="text-sm font-semibold text-stone-50">{hunt.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-400">{hunt.species} · {hunt.state || "No state"}</p>
                </button>
              ))}
            </div>
          </aside>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "Gear", progress: gearProgress, detail: activeHunt.gearCategories.length ? `${activeHunt.gearCategories.length} categories` : "Add gear categories", key: "gear" },
              { label: "Budget", progress: budgetProgress, detail: activeHunt.budgetLines.length ? `${activeHunt.budgetLines.length} lines` : "Add budget lines", key: "budget" },
              { label: "Training", progress: activeHunt.fitnessProgress, detail: "Fitness progress is derived", key: "training" },
              { label: "Travel", progress: travelProgress, detail: activeHunt.travelDays.length ? `${activeHunt.travelDays.length} days` : "Add travel days", key: "travel" },
              { label: "Scouting", progress: scoutingProgress, detail: activeHunt.scoutingAreas.length ? `${activeHunt.scoutingAreas.length} areas` : "Add scouting areas", key: "scouting" },
              { label: "Shooting", progress: activeHunt.shootingProgress, detail: `${activeHunt.shootingProgress}% derived`, key: "shooting" },
            ].map((card) => (
              <article key={card.key} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{card.label}</p>
                    <p className="mt-3 text-2xl font-semibold text-stone-50">{card.progress}%</p>
                    <p className="mt-1 text-sm text-stone-400">{card.detail}</p>
                  </div>
                  <button type="button" onClick={() => setEditorOpen((current) => !current)} className="text-xs uppercase tracking-[0.2em] text-stone-500 hover:text-amber-200">Edit</button>
                </div>
                <div className="mt-4"><ProgressBar progress={card.progress} /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="gear" className={sectionClass}>
        <SectionHeader title="Gear" actionLabel="Edit" onAction={() => setEditorOpen((current) => !current)} />
        {activeHunt.gearCategories.length === 0 ? <p className="mt-4 text-sm text-stone-500">No gear added. Add your first category and item.</p> : null}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {activeHunt.gearCategories.map((category) => (
            <article key={category.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <input
                  value={category.name}
                  onChange={(event) => updateActiveHunt((hunt) => ({
                    ...hunt,
                    gearCategories: hunt.gearCategories.map((group) => group.id === category.id ? { ...group, name: event.target.value } : group),
                  }))}
                  className="w-full rounded-xl border border-white/10 bg-stone-950/70 px-3 py-2 text-sm font-semibold text-stone-50 outline-none"
                />
                <span className="text-xs text-stone-500">{category.items.length} items</span>
              </div>
              <div className="mt-3 space-y-2">
                {category.items.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/10 bg-stone-950/70 p-3 text-sm text-stone-200">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-stone-50">{item.name}</p>
                        <p className="text-stone-400">{item.status}</p>
                      </div>
                      <button type="button" onClick={() => updateActiveHunt((hunt) => ({ ...hunt, gearCategories: hunt.gearCategories.map((group) => group.id === category.id ? { ...group, items: group.items.filter((gear) => gear.id !== item.id) } : group) }))} className="text-xs uppercase tracking-[0.2em] text-stone-500 hover:text-rose-200">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="scouting" className={sectionClass}>
        <SectionHeader title="Scouting" actionLabel="Edit" onAction={() => setEditorOpen((current) => !current)} />
        {activeHunt.scoutingAreas.length === 0 ? <p className="mt-4 text-sm text-stone-500">No scouting areas. Create your first waypoint.</p> : null}
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeHunt.scoutingAreas.map((area) => (
            <article key={area.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{area.name}</p>
              <div className="mt-3 space-y-1 text-sm text-stone-300">
                <p>{area.coordinates || "No coordinates"}</p>
                <p>{area.elevation || "No elevation"}</p>
                <p>{area.windNotes || "No wind notes"}</p>
                <p>{area.animalNotes || "No animal notes"}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="budget" className={sectionClass}>
        <SectionHeader title="Budget" actionLabel="Edit" onAction={() => setEditorOpen((current) => !current)} />
        {activeHunt.budgetLines.length === 0 ? <p className="mt-4 text-sm text-stone-500">No budget yet. Start planning your hunt.</p> : null}
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeHunt.budgetLines.map((line) => (
            <article key={line.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{line.label}</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">Expected ${line.expected}</p>
              <p className="text-sm text-stone-400">Actual ${line.actual} · Paid ${line.paid}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="travel" className={sectionClass}>
        <SectionHeader title="Travel" actionLabel="Edit" onAction={() => setEditorOpen((current) => !current)} />
        {activeHunt.travelDays.length === 0 ? <p className="mt-4 text-sm text-stone-500">No travel timeline yet. Add your trip days.</p> : null}
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {activeHunt.travelDays.map((day) => (
            <article key={day.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{day.label}</p>
              <div className="mt-3 space-y-1 text-sm text-stone-300">
                {day.stops.map((stop) => <p key={stop}>{stop}</p>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <SectionHeader title="Journal" actionLabel="Edit" onAction={() => setEditorOpen((current) => !current)} />
        {activeHunt.journalEntries.length === 0 ? <p className="mt-4 text-sm text-stone-500">No journal entries yet. Add your first expedition record.</p> : null}
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeHunt.journalEntries.map((entry) => (
            <article key={entry.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{entry.year} · {entry.state}</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">{entry.huntName}</p>
              <p className="mt-2 text-sm text-stone-400">{entry.lessonsLearned}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Expedition mode</p>
        <p className="mt-2 text-2xl font-semibold text-stone-50">{expeditionMode ? "Field mode active" : "Planning mode"}</p>
        <p className="mt-2 text-sm text-stone-400">
          {expeditionMode
            ? "Budget, training, and planning collapse away while offline checklist, weather, and GPS notes stay visible."
            : "The app stays in planning mode until the hunt start date is reached."}
        </p>
      </section>

      {editorOpen ? (
        <section className={sectionClass}>
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Editor</p>
          <p className="mt-2 text-sm text-stone-400">This release establishes the in-app workspace, autosave, multiple hunts, and derived metrics. Section-specific CRUD forms can be layered directly on these cards next.</p>
        </section>
      ) : null}
    </main>
  );
}