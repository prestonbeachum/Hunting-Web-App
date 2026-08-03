"use client";

import { useMemo, useState } from "react";
import type { PrepTask } from "@/lib/planner-config";
import { formatDate } from "@/lib/readiness";

type Props = {
  tasks: PrepTask[];
  onMoveTask: (taskId: string, dueDate: string) => void;
  onCreateTask: (dueDate: string) => void;
  onSelectTask: (taskId: string) => void;
};

type CalendarView = "month" | "week" | "day";

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 12, 0, 0, 0);
}

function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 12, 0, 0, 0);
}

function sameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
}

function buildMonthDays(anchor: Date) {
  const firstDay = startOfMonth(anchor);
  const lastDay = endOfMonth(anchor);
  const leadingDays = firstDay.getDay();
  const totalCells = leadingDays + lastDay.getDate();
  const trailingDays = Math.ceil(totalCells / 7) * 7 - totalCells;
  const cells: Array<{ date: Date; inMonth: boolean }> = [];

  for (let index = leadingDays; index > 0; index -= 1) {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() - index);
    cells.push({ date, inMonth: false });
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    cells.push({ date: new Date(anchor.getFullYear(), anchor.getMonth(), day, 12, 0, 0, 0), inMonth: true });
  }

  for (let day = 1; day <= trailingDays; day += 1) {
    const date = new Date(lastDay);
    date.setDate(lastDay.getDate() + day);
    cells.push({ date, inMonth: false });
  }

  return cells;
}

function groupTasksByDate(tasks: PrepTask[]) {
  return tasks.reduce<Record<string, PrepTask[]>>((groups, task) => {
    const bucket = groups[task.dueDate] ?? [];
    groups[task.dueDate] = [...bucket, task];
    return groups;
  }, {});
}

export function PreparationCalendar({ tasks, onMoveTask, onCreateTask, onSelectTask }: Props) {
  const [view, setView] = useState<CalendarView>("month");
  const [anchor, setAnchor] = useState(() => {
    const firstTask = tasks.slice().sort((left, right) => left.dueDate.localeCompare(right.dueDate))[0];
    if (firstTask) {
      return startOfMonth(new Date(`${firstTask.dueDate}T12:00:00`));
    }

    return startOfMonth(new Date());
  });

  const taskGroups = useMemo(() => groupTasksByDate(tasks), [tasks]);
  const monthDays = useMemo(() => buildMonthDays(anchor), [anchor]);
  const dayLabels = useMemo(() => Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(new Date(2024, 0, index + 7))), []);
  const title = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(anchor);

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>, dueDate: string) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/task-id");

    if (!taskId) {
      return;
    }

    onMoveTask(taskId, dueDate);
  };

  if (view !== "month") {
    return (
      <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Calendar</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-50">{title}</h2>
          </div>
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
            <button type="button" onClick={() => setView("month")} className="rounded-full bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">Month</button>
            <button type="button" disabled className="rounded-full px-4 py-2 text-sm text-stone-500">Week</button>
            <button type="button" disabled className="rounded-full px-4 py-2 text-sm text-stone-500">Day</button>
          </div>
        </div>
        <div className="mt-6 rounded-[24px] border border-white/10 bg-stone-900/70 p-6 text-sm text-stone-300">Week and daily agenda views are planned next. Month view is fully interactive now.</div>
      </section>
    );
  }

  return (
    <section className="rounded-[28px] border border-white/10 bg-stone-950/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Calendar</p>
          <h2 className="mt-1 text-2xl font-semibold text-stone-50">{title}</h2>
          <p className="mt-1 text-sm text-stone-400">Drag an event to a new day. Click a day to create a task on that date.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setAnchor((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1, 12, 0, 0, 0))} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Previous</button>
          <button type="button" onClick={() => setAnchor(startOfMonth(new Date()))} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Today</button>
          <button type="button" onClick={() => setAnchor((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1, 12, 0, 0, 0))} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Next</button>
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
            <button type="button" onClick={() => setView("month")} className="rounded-full bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">Month</button>
            <button type="button" disabled className="rounded-full px-4 py-2 text-sm text-stone-500">Week</button>
            <button type="button" disabled className="rounded-full px-4 py-2 text-sm text-stone-500">Day</button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-2 text-xs uppercase tracking-[0.24em] text-stone-400">
        {dayLabels.map((label) => (
          <div key={label} className="px-2 py-1">{label}</div>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-2">
        {monthDays.map(({ date, inMonth }) => {
          const key = toDateKey(date);
          const dayTasks = taskGroups[key] ?? [];
          const today = sameDay(date, new Date());

          return (
            <button
              key={key}
              type="button"
              onClick={() => onCreateTask(key)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(event, key)}
              className={`min-h-36 rounded-[20px] border p-3 text-left transition ${inMonth ? "border-white/10 bg-stone-900/70 hover:border-emerald-400/30" : "border-white/5 bg-stone-950/40 text-stone-600"} ${today ? "ring-1 ring-emerald-400/40" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`text-sm font-semibold ${inMonth ? "text-stone-50" : "text-stone-600"}`}>{date.getDate()}</p>
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-stone-300">+ Event</span>
              </div>
              <div className="mt-3 space-y-2">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    role="button"
                    tabIndex={0}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/task-id", task.id);
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectTask(task.id);
                    }}
                    className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-50 shadow-sm shadow-emerald-950/20"
                  >
                    <p className="font-semibold text-stone-50">{task.title}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-emerald-100/80">{task.phase}</p>
                  </div>
                ))}
                {dayTasks.length === 0 ? <p className="text-xs text-stone-500">Drop a task here or click to add one.</p> : null}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 text-sm text-stone-400">
        <p>{tasks.length} events on the calendar</p>
        <p>Open a task to edit, complete, or delete it.</p>
      </div>
    </section>
  );
}
