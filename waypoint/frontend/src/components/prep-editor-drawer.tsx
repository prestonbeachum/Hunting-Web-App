"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import type { HuntProject, PrepTask } from "@/lib/planner-config";

type Props = {
  open: boolean;
  hunt: HuntProject | null;
  taskId: string | null;
  onSave: (nextHunt: HuntProject) => void;
  onClose: () => void;
};

function newId() {
  return crypto.randomUUID();
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-2 text-sm text-stone-300">
      <span className="block text-xs uppercase tracking-[0.22em] text-stone-400">{label}</span>
      {children}
    </label>
  );
}

function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none ${props.className ?? ""}`} />;
}

function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none ${props.className ?? ""}`} />;
}

function phaseRank(phase: string) {
  const knownPhases = ["24 Months Out", "18 Months Out", "12 Months Out", "9 Months Out", "6 Months Out", "3 Months Out", "1 Month Out", "1 Week Out", "During Hunt", "After Hunt", "Custom"];
  const index = knownPhases.indexOf(phase);
  return index === -1 ? knownPhases.length : index;
}

export function PrepEditorDrawer({ open, hunt, taskId, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<HuntProject | null>(hunt);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(taskId);
  const baselineRef = useRef<HuntProject | null>(hunt);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open || !hunt) {
      return;
    }

    setDraft(hunt);
    baselineRef.current = hunt;
    setSelectedTaskId(taskId ?? hunt.prepTasks[0]?.id ?? null);
  }, [hunt, open, taskId]);

  useEffect(() => {
    if (!open || !draft) {
      return;
    }

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => onSave(draft), 400);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [draft, open, onSave]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (baselineRef.current) {
          onSave(baselineRef.current);
        }
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, onSave]);

  const selectedTask: PrepTask | null = useMemo(() => draft?.prepTasks.find((task) => task.id === selectedTaskId) ?? draft?.prepTasks[0] ?? null, [draft, selectedTaskId]);

  const orderedTasks = useMemo(() => draft?.prepTasks.slice().sort((left, right) => phaseRank(left.phase) - phaseRank(right.phase) || left.title.localeCompare(right.title)) ?? [], [draft]);

  if (!open || !draft) {
    return null;
  }

  const commit = (next: HuntProject) => {
    setDraft(next);
  };

  const handleCancel = () => {
    if (baselineRef.current) {
      onSave(baselineRef.current);
    }
    onClose();
  };

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const updateTask = (taskIdToUpdate: string, updater: (task: PrepTask) => PrepTask) => {
    commit({ ...draft, prepTasks: draft.prepTasks.map((task) => (task.id === taskIdToUpdate ? updater(task) : task)) });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-5xl flex-col border-l border-white/10 bg-[#111513] shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Preparation roadmap</p>
            <h2 className="mt-2 text-2xl font-semibold text-stone-50">{draft.name}</h2>
            <p className="mt-1 text-sm text-stone-400">Click any task, edit it on the right, and keep Save and Cancel visible the whole time.</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleCancel} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Cancel</button>
            <button type="button" onClick={handleSave} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100 hover:bg-emerald-400/20">Save</button>
          </div>
        </div>

        <div className="grid flex-1 gap-0 overflow-hidden lg:grid-cols-[0.4fr_0.6fr]">
          <aside className="overflow-y-auto border-r border-white/10 px-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Tasks</p>
              <button
                type="button"
                onClick={() => {
                  const nextTaskId = newId();
                  commit({
                    ...draft,
                    prepTasks: [
                      ...draft.prepTasks,
                      {
                        id: nextTaskId,
                        title: "New task",
                        phase: "Custom",
                        dueDate: draft.startDate || new Date().toISOString().slice(0, 10),
                        complete: false,
                        generated: false,
                        notes: "",
                      },
                    ],
                  });
                  setSelectedTaskId(nextTaskId);
                }}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.2em] text-stone-200"
              >
                Add
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {orderedTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setSelectedTaskId(task.id)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${task.id === selectedTask?.id ? "border-amber-400/30 bg-amber-400/10" : "border-white/10 bg-stone-900/80 hover:border-white/20"}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-stone-50">{task.title}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-stone-400">{task.phase}</p>
                    </div>
                    <span className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-[0.2em] ${task.complete ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100" : "border-white/10 bg-white/5 text-stone-300"}`}>
                      {task.complete ? "Done" : "Open"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <div className="overflow-y-auto px-6 py-5">
            {selectedTask ? (
              <div className="space-y-4">
                <div className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Selected task</p>
                      <p className="mt-1 text-lg font-semibold text-stone-50">{selectedTask.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => commit({ ...draft, prepTasks: draft.prepTasks.filter((task) => task.id !== selectedTask.id) })}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.2em] text-stone-300 hover:text-rose-200"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <Field label="Title"><Input value={selectedTask.title} onChange={(event) => updateTask(selectedTask.id, (task) => ({ ...task, title: event.target.value }))} /></Field>
                    <Field label="Phase"><Input value={selectedTask.phase} onChange={(event) => updateTask(selectedTask.id, (task) => ({ ...task, phase: event.target.value }))} /></Field>
                    <Field label="Due date"><Input type="date" value={selectedTask.dueDate} onChange={(event) => updateTask(selectedTask.id, (task) => ({ ...task, dueDate: event.target.value }))} /></Field>
                    <Field label="Status">
                      <label className="flex h-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-200">
                        <input type="checkbox" checked={selectedTask.complete} onChange={(event) => updateTask(selectedTask.id, (task) => ({ ...task, complete: event.target.checked }))} /> Complete
                      </label>
                    </Field>
                    <Field label="Notes">
                      <Textarea rows={5} value={selectedTask.notes ?? ""} onChange={(event) => updateTask(selectedTask.id, (task) => ({ ...task, notes: event.target.value }))} />
                    </Field>
                    <Field label="Generated">
                      <label className="flex h-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-200">
                        <input type="checkbox" checked={selectedTask.generated} onChange={(event) => updateTask(selectedTask.id, (task) => ({ ...task, generated: event.target.checked }))} /> Generated by roadmap
                      </label>
                    </Field>
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4 text-sm text-stone-300">
                  The roadmap is editable, but it starts from a generated plan based on the hunt start date. Delete anything irrelevant and add custom tasks as needed.
                </div>
              </div>
            ) : (
              <div className="rounded-[24px] border border-white/10 bg-stone-900/80 p-6 text-stone-300">
                No prep tasks yet. Add one to start the roadmap.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}