"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { PrepEditorDrawer } from "@/components/prep-editor-drawer";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import {
  generatePreparationTasks,
  groupPreparationTasksByYear,
  summarizePreparation,
  type HuntProject,
  type PrepTask,
} from "@/lib/planner-config";
import { formatDate } from "@/lib/readiness";

type PrepView = "timeline" | "calendar";

type CustomTaskDraft = {
  title: string;
  phase: string;
  dueDate: string;
  notes: string;
};

function groupPreparationTasksByMonth(tasks: PrepTask[]) {
  const groups = new Map<string, PrepTask[]>();

  tasks
    .slice()
    .sort((left, right) => new Date(`${left.dueDate}T12:00:00`).getTime() - new Date(`${right.dueDate}T12:00:00`).getTime())
    .forEach((task) => {
      const date = new Date(`${task.dueDate}T12:00:00`);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const existing = groups.get(key) ?? [];
      groups.set(key, [...existing, task]);
    });

  return Array.from(groups.entries())
    .map(([key, items]) => {
      const [year, month] = key.split("-");
      const label = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(Number(year), Number(month) - 1, 1));

      return { key, label, items };
    })
    .sort((left, right) => left.key.localeCompare(right.key));
}

function MetricCard({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-sm text-stone-400">{detail}</p>
    </article>
  );
}

export default function PreparationPage() {
  const { activeHunt, huntSummaries, selectHunt, updateHunt } = usePlannerConfig();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState<PrepView>("timeline");
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskDraft, setTaskDraft] = useState<CustomTaskDraft>({
    title: "",
    phase: "Custom",
    dueDate: "",
    notes: "",
  });
  const now = useMemo(() => new Date(), []);

  useEffect(() => {
    if (!activeHunt) {
      return;
    }

    if (activeHunt.prepTasks.length === 0 && activeHunt.startDate) {
      updateHunt(activeHunt.id, (hunt) => ({
        ...hunt,
        prepTasks: generatePreparationTasks(hunt),
      }));
    }
  }, [activeHunt, updateHunt]);

  if (!activeHunt) {
    return (
      <main className="pb-8">
        <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Preparation</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">No hunt selected</h1>
          <p className="mt-3 max-w-2xl text-sm text-stone-300 sm:text-base">Create or select a hunt to generate the roadmap timeline.</p>
          <Link href="/new-hunt" className="mt-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
            New Hunt
          </Link>
        </section>
      </main>
    );
  }

  const summary = summarizePreparation(activeHunt, now);
  const timelineGroups = groupPreparationTasksByYear(activeHunt.prepTasks);
  const calendarGroups = groupPreparationTasksByMonth(activeHunt.prepTasks);

  const commitHunt = (nextHunt: HuntProject) => {
    updateHunt(activeHunt.id, () => nextHunt);
  };

  const openTaskModal = () => {
    setTaskDraft({
      title: "",
      phase: "Custom",
      dueDate: activeHunt.startDate || new Date().toISOString().slice(0, 10),
      notes: "",
    });
    setTaskModalOpen(true);
  };

  const addCustomTask = () => {
    if (!taskDraft.title.trim() || !taskDraft.dueDate) {
      return;
    }

    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      prepTasks: [
        ...hunt.prepTasks,
        {
          id: `custom-${crypto.randomUUID()}`,
          title: taskDraft.title.trim(),
          phase: taskDraft.phase.trim() || "Custom",
          dueDate: taskDraft.dueDate,
          complete: false,
          generated: false,
          notes: taskDraft.notes.trim(),
        },
      ],
    }));
    setTaskModalOpen(false);
  };

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Preparation roadmap</p>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{activeHunt.name}</h1>
            <p className="max-w-2xl text-sm text-stone-300 sm:text-base">The roadmap is generated from the hunt dates and adapts to the hunt itself. Switch between a timeline and a calendar view.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
              <button type="button" onClick={() => setView("timeline")} className={`rounded-full px-4 py-2 text-sm transition ${view === "timeline" ? "bg-emerald-400/10 text-emerald-100" : "text-stone-300 hover:text-white"}`}>
                Timeline
              </button>
              <button type="button" onClick={() => setView("calendar")} className={`rounded-full px-4 py-2 text-sm transition ${view === "calendar" ? "bg-emerald-400/10 text-emerald-100" : "text-stone-300 hover:text-white"}`}>
                Calendar
              </button>
            </div>
            <button type="button" onClick={openTaskModal} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add Custom Task
            </button>
            <button
              type="button"
              onClick={() => {
                updateHunt(activeHunt.id, (hunt) => ({
                  ...hunt,
                  prepTasks: generatePreparationTasks(hunt),
                }));
              }}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10"
            >
              Regenerate roadmap
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Days away" value={summary.daysAway || "-"} detail={activeHunt.startDate ? `Hunt starts ${formatDate(activeHunt.startDate)}` : "Set a hunt start date"} />
          <MetricCard label="Due this month" value={summary.dueThisMonth.length} detail="Tasks that need attention now" />
          <MetricCard label="Overdue" value={summary.overdue.length} detail="Behind schedule tasks" />
          <MetricCard label="Roadmap items" value={activeHunt.prepTasks.length} detail="Generated and custom tasks" />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.72fr_0.28fr]">
        <div className="space-y-6">
          {(view === "timeline" ? timelineGroups : calendarGroups).length === 0 ? (
            <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
              <h2 className="text-2xl font-semibold text-stone-50">No roadmap yet</h2>
              <p className="mt-2 text-sm text-stone-400">Set a hunt start date to generate the preparation engine.</p>
            </section>
          ) : null}

          {view === "timeline"
            ? timelineGroups.map((group) => (
                <section key={group.year} className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{group.year}</p>
                      <h2 className="mt-1 text-2xl font-semibold text-stone-50">{group.items.length} items</h2>
                    </div>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <div className="mt-5 grid gap-3">
                    {group.items.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setDrawerOpen(true);
                        }}
                        className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4 text-left transition hover:border-emerald-400/30 hover:bg-stone-900"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{task.phase}</p>
                              {task.generated ? <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-blue-100">Generated</span> : <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-stone-300">Custom</span>}
                              {task.complete ? <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-emerald-100">Complete</span> : null}
                            </div>
                            <p className="mt-2 text-lg font-semibold text-stone-50">{task.title}</p>
                            <p className="mt-1 text-sm text-stone-400">Due {formatDate(task.dueDate)}</p>
                          </div>
                          <span className="mt-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300">Edit</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))
            : calendarGroups.map((group) => (
                <section key={group.key} className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{group.label}</p>
                      <h2 className="mt-1 text-2xl font-semibold text-stone-50">{group.items.length} items</h2>
                    </div>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <div className="mt-5 grid gap-3">
                    {group.items.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setDrawerOpen(true);
                        }}
                        className="rounded-[22px] border border-white/10 bg-stone-900/70 p-4 text-left transition hover:border-emerald-400/30 hover:bg-stone-900"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{task.phase}</p>
                              {task.generated ? <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-blue-100">Generated</span> : <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-stone-300">Custom</span>}
                              {task.complete ? <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-emerald-100">Complete</span> : null}
                            </div>
                            <p className="mt-2 text-lg font-semibold text-stone-50">{task.title}</p>
                            <p className="mt-1 text-sm text-stone-400">Due {formatDate(task.dueDate)}</p>
                          </div>
                          <span className="mt-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300">Edit</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
        </div>

        <aside className="space-y-4">
          <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Today</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">{summary.next?.title ?? "No next task"}</p>
            <p className="mt-2 text-sm text-stone-400">{summary.next ? `${summary.next.phase} · ${formatDate(summary.next.dueDate)}` : "Use the roadmap to add one."}</p>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Hunts</p>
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

          <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Behind</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">{summary.overdue.length} tasks</p>
            <p className="mt-2 text-sm text-stone-400">These need attention before the hunt window closes.</p>
          </section>
        </aside>
      </section>

      <PrepEditorDrawer open={drawerOpen} hunt={activeHunt} taskId={selectedTaskId} onSave={commitHunt} onClose={() => setDrawerOpen(false)} />

      <WorkspaceModal
        open={taskModalOpen}
        title="Add Custom Task"
        subtitle="Add one task directly to the roadmap without leaving the page."
        onClose={() => setTaskModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setTaskModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={addCustomTask} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add task
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Title">
            <input value={taskDraft.title} onChange={(event) => setTaskDraft((current) => ({ ...current, title: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Buy license" />
          </Field>
          <Field label="Phase">
            <input value={taskDraft.phase} onChange={(event) => setTaskDraft((current) => ({ ...current, phase: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Custom" />
          </Field>
          <Field label="Due date">
            <input type="date" value={taskDraft.dueDate} onChange={(event) => setTaskDraft((current) => ({ ...current, dueDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
          </Field>
          <Field label="Notes">
            <input value={taskDraft.notes} onChange={(event) => setTaskDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Optional notes" />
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