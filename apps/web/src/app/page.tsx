"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePlannerConfig } from "@/components/planner-provider";
import { HuntEditorDrawer, type HuntEditorSection } from "@/components/hunt-editor-drawer";
import { WeatherPanel } from "@/components/weather-panel";
import {
  calculateBudgetProgress,
  calculateGearProgress,
  calculateMissionReady,
  calculateScoutingProgress,
  calculateTravelProgress,
  summarizePreparation,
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

const sectionClass = "rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]";

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/6">
      <div className="h-full rounded-full bg-emerald-400" style={{ width: progressToWidth(progress) }} />
    </div>
  );
}

function SectionButton({ title, detail, progress, onEdit }: { title: string; detail: string; progress: number; onEdit: () => void }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-5 transition hover:border-white/20 hover:bg-stone-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-stone-50">{progress}%</p>
          <p className="mt-1 text-sm text-stone-400">{detail}</p>
        </div>
        <button type="button" onClick={onEdit} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-stone-200 hover:bg-white/10">
          Edit
        </button>
      </div>
      <div className="mt-4">
        <ProgressBar progress={progress} />
      </div>
    </article>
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
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Welcome to Waypoint</p>
          <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">Create your first hunt</h1>
          <p className="max-w-2xl text-sm text-stone-300 sm:text-base">
            The workspace starts empty. Add one hunt and the dashboard, preparation roadmap, gear, budget, weather, and journal all build from that record.
          </p>
          <div className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">
            The app is local-first. Nothing lives in JSON panels or hidden settings.
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-stone-300 md:col-span-2">
              Hunt name
              <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-950/70 px-4 py-3 text-stone-50 outline-none" />
            </label>
            <label className="space-y-2 text-sm text-stone-300">
              Species
              <input value={form.species} onChange={(event) => setForm((current) => ({ ...current, species: event.target.value as HuntFormState["species"] }))} className="w-full rounded-2xl border border-white/10 bg-stone-950/70 px-4 py-3 text-stone-50 outline-none" />
            </label>
            <label className="space-y-2 text-sm text-stone-300">
              State
              <input value={form.state} onChange={(event) => setForm((current) => ({ ...current, state: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-950/70 px-4 py-3 text-stone-50 outline-none" />
            </label>
            <label className="space-y-2 text-sm text-stone-300">
              Start date
              <input type="date" value={form.startDate} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-950/70 px-4 py-3 text-stone-50 outline-none" />
            </label>
            <label className="space-y-2 text-sm text-stone-300">
              End date
              <input type="date" value={form.endDate} onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-950/70 px-4 py-3 text-stone-50 outline-none" />
            </label>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-stone-400">Create now. Fine-tune later in the drawer.</p>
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
                  prepTasks: [],
                  tasks: [],
                  fitnessProgress: 0,
                  shootingProgress: 0,
                  applicationsComplete: 0,
                  weather: { latitude: 0, longitude: 0, selectedDate: form.startDate },
                });
              }}
              className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20"
            >
              Create hunt
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { workspace, activeHunt, huntSummaries, createHunt, updateHunt, deleteHunt, duplicateHunt, archiveHunt, selectHunt } = usePlannerConfig();
  const [editorSection, setEditorSection] = useState<HuntEditorSection | null>(null);
  const now = useMemo(() => new Date(), []);

  if (!activeHunt) {
    return <Wizard onCreate={(hunt) => createHunt(hunt)} />;
  }

  const prepSummary = summarizePreparation(activeHunt, now);
  const missionReady = calculateMissionReady(activeHunt);
  const gearProgress = calculateGearProgress(activeHunt);
  const budgetProgress = calculateBudgetProgress(activeHunt);
  const travelProgress = calculateTravelProgress(activeHunt);
  const scoutingProgress = calculateScoutingProgress(activeHunt);
  const expeditionMode = Boolean(activeHunt.startDate && new Date(activeHunt.startDate).getTime() <= now.getTime());
  const countdown = activeHunt.startDate ? formatCountdown(activeHunt.startDate, now) : "Live";

  const commitHunt = (nextHunt: HuntProject) => {
    updateHunt(activeHunt.id, () => nextHunt);
  };

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className={sectionClass}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{workspace.appName}</p>
              <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{activeHunt.name}</h1>
              <p className="max-w-2xl text-sm text-stone-300 sm:text-base">
                {workspace.appTagline} - {activeHunt.species} in {activeHunt.state || "Unknown state"}{activeHunt.region ? ` · ${activeHunt.region}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-sm text-stone-300">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{countdown} away</span>
              <span className={`rounded-full border px-3 py-1 ${expeditionMode ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100" : "border-amber-400/30 bg-amber-400/10 text-amber-100"}`}>
                {expeditionMode ? "Field mode" : "Planning mode"}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{activeHunt.missionStatus}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEditorSection("details")} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Edit hunt</button>
            <button type="button" onClick={() => duplicateHunt(activeHunt.id)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Duplicate</button>
            <button type="button" onClick={() => archiveHunt(activeHunt.id)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Archive</button>
            <button type="button" onClick={() => deleteHunt(activeHunt.id)} className="rounded-full border border-rose-400/30 bg-rose-400/10 px-4 py-2 text-sm text-rose-100 hover:bg-rose-400/20">Delete</button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Mission ready</p>
            <p className="mt-2 text-4xl font-semibold text-stone-50">{missionReady}%</p>
            <div className="mt-4"><ProgressBar progress={missionReady} /></div>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Next step</p>
            <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.next?.title ?? "Open the roadmap"}</p>
            <p className="mt-1 text-sm text-stone-400">{prepSummary.next ? `${prepSummary.next.phase} · ${formatDate(prepSummary.next.dueDate)}` : "Generate preparation tasks from your hunt dates"}</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Behind</p>
            <p className="mt-2 text-4xl font-semibold text-stone-50">{prepSummary.overdue.length}</p>
            <p className="mt-1 text-sm text-stone-400">prep tasks need attention</p>
          </div>
          <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Hunt start</p>
            <p className="mt-2 text-lg font-semibold text-stone-50">{activeHunt.startDate ? formatDate(activeHunt.startDate) : "Not set"}</p>
            <p className="mt-1 text-sm text-stone-400">{activeHunt.endDate ? formatDate(activeHunt.endDate) : "Add end date"}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.68fr_0.32fr]">
        <div className="space-y-6">
          <section className={sectionClass}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-stone-400">What needs attention</p>
                <p className="mt-1 text-sm text-stone-400">The app should tell you what to do today, this month, and what is slipping.</p>
              </div>
              <Link href="/preparation" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
                Open roadmap
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
                <p className="text-sm text-stone-400">Today</p>
                <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.next?.title ?? "Define the hunt"}</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
                <p className="text-sm text-stone-400">This month</p>
                <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.dueThisMonth.length ? prepSummary.dueThisMonth.length : "No upcoming tasks"}</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
                <p className="text-sm text-stone-400">Hunt date</p>
                <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.daysAway ? `${prepSummary.daysAway} days away` : "Set a start date"}</p>
              </div>
            </div>

            {prepSummary.overdue.length > 0 ? (
              <div className="mt-4 rounded-[22px] border border-amber-400/30 bg-amber-400/10 p-4 text-amber-50">
                <p className="text-sm uppercase tracking-[0.24em]">Attention</p>
                <p className="mt-1 text-sm">You have {prepSummary.overdue.length} overdue preparation tasks. Open the roadmap to edit, complete, or remove them.</p>
              </div>
            ) : (
              <div className="mt-4 rounded-[22px] border border-emerald-400/30 bg-emerald-400/10 p-4 text-emerald-50">
                <p className="text-sm uppercase tracking-[0.24em]">Good shape</p>
                <p className="mt-1 text-sm">Your preparation queue is clear right now.</p>
              </div>
            )}
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <SectionButton title="Gear" detail={activeHunt.gearCategories.length ? `${activeHunt.gearCategories.length} categories` : "Add categories and items"} progress={gearProgress} onEdit={() => setEditorSection("gear")} />
            <SectionButton title="Budget" detail={activeHunt.budgetLines.length ? `${activeHunt.budgetLines.length} budget lines` : "Build a YNAB-style plan"} progress={budgetProgress} onEdit={() => setEditorSection("budget")} />
            <SectionButton title="Scouting" detail={activeHunt.scoutingAreas.length ? `${activeHunt.scoutingAreas.length} scouting areas` : "Document units and waypoints"} progress={scoutingProgress} onEdit={() => setEditorSection("scouting")} />
            <SectionButton title="Travel" detail={activeHunt.travelDays.length ? `${activeHunt.travelDays.length} travel days` : "Plan the trip timeline"} progress={travelProgress} onEdit={() => setEditorSection("travel")} />
            <SectionButton title="Journal" detail={activeHunt.journalEntries.length ? `${activeHunt.journalEntries.length} entries` : "Capture lessons learned"} progress={activeHunt.journalEntries.length ? 100 : 0} onEdit={() => setEditorSection("journal")} />
            <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-5 transition hover:border-white/20 hover:bg-stone-900">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Preparation</p>
                  <p className="mt-2 text-2xl font-semibold text-stone-50">{prepSummary.totalIncomplete} tasks</p>
                  <p className="mt-1 text-sm text-stone-400">Generated from your hunt dates and editable on the Roadmap page.</p>
                </div>
                <Link href="/preparation" className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-stone-200 hover:bg-white/10">
                  Open
                </Link>
              </div>
            </article>
          </section>
        </div>

        <aside className="space-y-4">
          <WeatherPanel
            label="Weather"
            latitude={activeHunt.weather.latitude}
            longitude={activeHunt.weather.longitude}
            selectedDate={activeHunt.weather.selectedDate || activeHunt.startDate || now.toISOString().slice(0, 10)}
            onDateChange={(value) => updateHunt(activeHunt.id, (hunt) => ({ ...hunt, weather: { ...hunt.weather, selectedDate: value } }))}
          />

          <section className={sectionClass}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Hunts</p>
              <Link href="#wizard" className="text-xs uppercase tracking-[0.2em] text-emerald-200 hover:text-emerald-100">+ New</Link>
            </div>
            <div className="mt-4 space-y-2">
              {huntSummaries.map((hunt) => (
                <button
                  key={hunt.id}
                  type="button"
                  onClick={() => selectHunt(hunt.id)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${hunt.id === activeHunt.id ? "border-emerald-400/30 bg-emerald-400/10" : "border-white/10 bg-stone-900/70 hover:border-white/20"}`}
                >
                  <p className="text-sm font-semibold text-stone-50">{hunt.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-400">{hunt.species} · {hunt.state || "No state"}</p>
                </button>
              ))}
            </div>
          </section>

          <section className={sectionClass}>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Expedition mode</p>
            <p className="mt-2 text-xl font-semibold text-stone-50">{expeditionMode ? "Field mode active" : "Planning mode"}</p>
            <p className="mt-2 text-sm text-stone-400">
              {expeditionMode
                ? "Budget, training, and planning collapse away while offline checklist, weather, and GPS notes stay visible."
                : "The app stays in planning mode until the hunt start date is reached."}
            </p>
          </section>
        </aside>
      </section>

      <HuntEditorDrawer
        open={Boolean(editorSection)}
        section={editorSection}
        hunt={activeHunt}
        onSave={commitHunt}
        onClose={() => setEditorSection(null)}
      />
    </main>
  );
}