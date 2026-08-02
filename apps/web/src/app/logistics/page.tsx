"use client";

import Link from "next/link";
import { usePlannerConfig } from "@/components/planner-provider";
import { formatDate } from "@/lib/readiness";

export default function LogisticsPage() {
  const { config } = usePlannerConfig();

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Planning timeline</p>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{config.currentHunt.title} workflow</h1>
            <p className="max-w-2xl text-sm text-stone-300 sm:text-base">
              The planning route shows the timeline, board, and field mode for the same configurable hunt data powering the dashboard.
            </p>
          </div>

          <Link
            href="/customize"
            className="inline-flex items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200 transition hover:bg-amber-400/20"
          >
            Open configurator
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-sm text-stone-400">Current hunt</p>
            <p className="mt-1 text-lg font-semibold text-stone-50">{config.currentHunt.title}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-sm text-stone-400">Season window</p>
            <p className="mt-1 text-lg font-semibold text-stone-50">
              {formatDate(config.currentHunt.startDate)} - {formatDate(config.currentHunt.endDate)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-sm text-stone-400">Status</p>
            <p className="mt-1 text-lg font-semibold text-stone-50">{config.currentHunt.mission}</p>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Timeline</p>
          <h2 className="text-2xl font-semibold text-stone-50">Almost like Apple Calendar mixed with Notion</h2>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {config.timelineRoadmap.map((year) => (
            <article key={year.year} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-stone-400">{year.year}</p>
              <div className="mt-4 space-y-3">
                {year.milestones.map((milestone) => (
                  <div key={milestone} className="rounded-2xl border border-white/10 bg-stone-950/70 px-4 py-3 text-sm text-stone-200">
                    {milestone}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Kanban board</p>
          <h2 className="text-2xl font-semibold text-stone-50">Every hunt moves through the same lanes</h2>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-6">
          {config.planningBoard.map((column) => (
            <article key={column.stage} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{column.stage}</p>
              <div className="mt-4 space-y-2">
                {column.hunts.map((hunt) => (
                  <div key={hunt} className="rounded-2xl border border-white/10 bg-stone-950/70 px-3 py-2 text-sm text-stone-200">
                    {hunt}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Expedition mode</p>
          <p className="mt-2 text-2xl font-semibold text-stone-50">The app drops noise when the hunt starts</p>
          <p className="mt-3 text-sm text-stone-400">{config.expeditionMode.summary}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {config.expeditionMode.checklist.map((item) => (
              <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-stone-200">
                {item}
              </span>
            ))}
          </div>
        </article>

        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">After the hunt</p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-50">{config.afterHuntArchive.title}</h2>
          <p className="mt-3 text-sm text-stone-400">
            It asks for the harvest, the photos, and the lessons before archiving the trip into a searchable memory.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {config.afterHuntArchive.prompts.map((prompt) => (
              <div key={prompt} className="rounded-2xl border border-white/10 bg-stone-900/80 p-4 text-sm text-stone-200">
                {prompt}
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}