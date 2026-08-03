"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePlannerConfig } from "@/components/planner-provider";
import { WeatherPanel } from "@/components/weather-panel";
import {
  calculateBudgetProgress,
  calculateGearProgress,
  calculateMissionReady,
  calculateScoutingProgress,
  calculateTravelProgress,
  summarizePreparation,
} from "@/lib/planner-config";
import { formatDate, formatCountdown, progressToWidth } from "@/lib/readiness";

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/6">
      <div className="h-full rounded-full bg-emerald-400" style={{ width: progressToWidth(progress) }} />
    </div>
  );
}

function SummaryCard({ label, value, detail, href }: { label: string; value: string | number; detail: string; href?: string }) {
  const content = (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-5 transition hover:border-white/20 hover:bg-stone-900">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-sm text-stone-400">{detail}</p>
    </article>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

export default function Home() {
  const { workspace, activeHunt, huntSummaries } = usePlannerConfig();
  const now = useMemo(() => new Date(), []);

  if (!activeHunt) {
    return (
      <main className="pb-8">
        <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Mission Control</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">No hunt selected</h1>
          <p className="mt-3 max-w-2xl text-sm text-stone-300 sm:text-base">Create a hunt to start seeing readiness, preparation, budget, weather, and travel state in one place.</p>
          <Link href="/new-hunt" className="mt-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
            New Hunt
          </Link>
        </section>
      </main>
    );
  }

  const prepSummary = summarizePreparation(activeHunt, now);
  const missionReady = calculateMissionReady(activeHunt);
  const gearProgress = calculateGearProgress(activeHunt);
  const budgetProgress = calculateBudgetProgress(activeHunt);
  const travelProgress = calculateTravelProgress(activeHunt);
  const scoutingProgress = calculateScoutingProgress(activeHunt);
  const countdown = activeHunt.startDate ? formatCountdown(activeHunt.startDate, now) : "Live";

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] lg:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Mission Control</p>
              <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{activeHunt.name}</h1>
              <p className="max-w-2xl text-sm text-stone-300 sm:text-base">
                {workspace.appTagline} - {activeHunt.species} in {activeHunt.state || "Unknown state"}{activeHunt.region ? ` · ${activeHunt.region}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-sm text-stone-300">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{countdown} away</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{activeHunt.missionStatus}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{activeHunt.startDate ? formatDate(activeHunt.startDate) : "No start date"}</span>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-stone-900/70 p-5 lg:min-w-72">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Where to go next</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/preparation" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
                Preparation
              </Link>
              <Link href="/logistics" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
                Planning
              </Link>
              <Link href="/gear" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
                Gear
              </Link>
              <Link href="/travel" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
                Travel
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Mission ready</p>
            <p className="mt-2 text-4xl font-semibold text-stone-50">{missionReady}%</p>
            <div className="mt-4"><ProgressBar progress={missionReady} /></div>
          </div>
          <SummaryCard label="Next step" value={prepSummary.next?.title ?? "Open the roadmap"} detail={prepSummary.next ? `${prepSummary.next.phase} · ${formatDate(prepSummary.next.dueDate)}` : "Generated from your hunt dates"} href="/preparation" />
          <SummaryCard label="Budget" value={`${budgetProgress}%`} detail={`${activeHunt.budgetLines.length} lines accounted for`} href="/budget" />
          <SummaryCard label="Countdown" value={countdown} detail={activeHunt.endDate ? `${formatDate(activeHunt.endDate)} end date` : "Add an end date"} />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.68fr_0.32fr]">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Readout</p>
                <p className="mt-1 text-sm text-stone-400">Overview only. All edits happen in the relevant workspace.</p>
              </div>
              <Link href="/new-hunt" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
                New Hunt
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <SummaryCard label="Preparation" value={prepSummary.overdue.length} detail="overdue tasks" href="/preparation" />
              <SummaryCard label="Gear" value={gearProgress} detail="gear readiness" href="/gear" />
              <SummaryCard label="Travel" value={travelProgress} detail="trip readiness" href="/travel" />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <SummaryCard label="Scouting" value={scoutingProgress} detail="mapped and annotated" href="/scouting" />
              <SummaryCard label="Budget" value={budgetProgress} detail="planned spend covered" href="/budget" />
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            <article className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Today</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.next?.title ?? "Set the next hunt milestone"}</p>
            </article>
            <article className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">This month</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.dueThisMonth.length ? `${prepSummary.dueThisMonth.length} tasks` : "No due tasks"}</p>
            </article>
            <article className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Behind</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">{prepSummary.overdue.length} tasks</p>
            </article>
          </section>
        </div>

        <aside className="space-y-4">
          <WeatherPanel hunt={activeHunt} readOnly />

          <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Recent activity</p>
            <div className="mt-3 space-y-2">
              {huntSummaries.slice(-3).map((hunt) => (
                <div key={hunt.id} className="rounded-2xl border border-white/10 bg-stone-900/70 px-4 py-3 text-sm text-stone-300">
                  {hunt.name} · {hunt.species}
                </div>
              ))}
              {huntSummaries.length === 0 ? <p className="text-sm text-stone-500">No history yet.</p> : null}
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}