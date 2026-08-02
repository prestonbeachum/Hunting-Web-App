"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePlannerConfig } from "@/components/planner-provider";
import type { PlannerConfig } from "@/lib/planner-config";

export default function CustomizePage() {
  const { config, setConfig, resetConfig } = usePlannerConfig();
  const [draft, setDraft] = useState(JSON.stringify(config, null, 2));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(JSON.stringify(config, null, 2));
  }, [config]);

  const applyDraft = (value: string) => {
    setDraft(value);

    try {
      const parsed = JSON.parse(value) as PlannerConfig;
      setConfig(parsed);
      setError(null);
    } catch {
      setError("Fix the JSON syntax to update the planner.");
    }
  };

  const formatJson = () => {
    try {
      const formatted = JSON.stringify(JSON.parse(draft) as PlannerConfig, null, 2);
      setDraft(formatted);
      setError(null);
      setConfig(JSON.parse(formatted) as PlannerConfig);
    } catch {
      setError("The current JSON cannot be formatted until it is valid.");
    }
  };

  const copyJson = async () => {
    await navigator.clipboard.writeText(draft);
  };

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Configuration</p>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">Edit every label, percentage, and date</h1>
            <p className="max-w-2xl text-sm text-stone-300 sm:text-base">
              This editor controls the entire planner. Rename sections, reorder arrays, add or delete items, change hunt dates, and the dashboard updates immediately.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                resetConfig();
                setError(null);
              }}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 transition hover:border-amber-400/30 hover:bg-amber-400/10"
            >
              Reset defaults
            </button>
            <Link
              href="/"
              className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100 transition hover:bg-emerald-400/20"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-stone-400">JSON editor</p>
              <p className="mt-2 text-xl font-semibold text-stone-50">The whole config lives in one document</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={formatJson}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10"
              >
                Format
              </button>
              <button
                type="button"
                onClick={copyJson}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10"
              >
                Copy
              </button>
            </div>
          </div>

          <textarea
            value={draft}
            onChange={(event) => applyDraft(event.target.value)}
            spellCheck={false}
            className="mt-4 min-h-[720px] w-full rounded-[24px] border border-white/10 bg-stone-950/80 px-4 py-4 font-mono text-sm text-stone-100 outline-none transition focus:border-amber-300/50"
          />

          {error ? <p className="mt-3 text-sm text-rose-200">{error}</p> : <p className="mt-3 text-sm text-stone-400">Valid JSON updates the app instantly.</p>}
        </article>

        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">What changes live</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">App name</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{config.appName}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Current hunt</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{config.currentHunt.title}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Weather date</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{config.weather.selectedDate}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
              <p className="text-sm text-stone-400">Dashboard cards</p>
              <p className="mt-1 text-lg font-semibold text-stone-50">{config.dashboardCards.length}</p>
            </div>
          </div>

          <div className="mt-6 space-y-3 text-sm text-stone-300">
            <p>Use the JSON editor to add, delete, or reorder anything in the planner.</p>
            <p>Update percentages, dates, labels, hunt names, card text, and section copy without touching code.</p>
            <p>Weather comes from Open-Meteo for the selected day and the configured coordinates.</p>
          </div>

          <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Default shape</p>
            <p className="mt-2 text-sm text-stone-300">
              The current config starts from the built-in default, but whatever you save in the editor becomes the new live state in this browser.
            </p>
            <p className="mt-3 text-xs uppercase tracking-[0.24em] text-stone-500">Reset returns to the default planner data</p>
          </div>
        </article>
      </section>
    </main>
  );
}