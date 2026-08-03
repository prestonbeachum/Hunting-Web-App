"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import {
  calculateMissionReady,
  planningItemStatuses,
  planningItemTypes,
  type HuntSetup,
  type PlanningItem,
  type PlanningItemStatus,
  type PlanningItemType,
} from "@/lib/planner-config";
import { formatDate } from "@/lib/readiness";

const statusOrder: PlanningItemStatus[] = ["Open", "In Progress", "Done"];

type PlanningDraft = {
  id: string | null;
  type: PlanningItemType;
  title: string;
  status: PlanningItemStatus;
  priority: string;
  notes: string;
  dueDate: string;
  links: string;
  optionsConsidered: string;
  decision: string;
  confirmationNumber: string;
  checkIn: string;
  checkOut: string;
  cost: string;
  state: string;
  species: string;
  openDate: string;
  deadline: string;
  result: string;
  waypoint: string;
};

type SetupDraft = {
  tripLengthDays: string;
  hunters: string;
  travelMode: HuntSetup["travelMode"];
  accommodation: HuntSetup["accommodation"];
  rentalVehicleNeeded: string;
  dailyFoodAllowance: string;
  fuelPricePerGallon: string;
  drivingMiles: string;
  averageMpg: string;
  flightCostPerHunter: string;
  rentalDailyRate: string;
  lodgingNightlyRate: string;
  tagCost: string;
};

function splitLines(value: string) {
  return value.split("\n").map((entry) => entry.trim()).filter(Boolean);
}

function parseNumber(value: string) {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function setupToDraft(setup: HuntSetup): SetupDraft {
  return {
    tripLengthDays: setup.tripLengthDays?.toString() ?? "",
    hunters: setup.hunters?.toString() ?? "",
    travelMode: setup.travelMode,
    accommodation: setup.accommodation,
    rentalVehicleNeeded: setup.rentalVehicleNeeded === null ? "" : setup.rentalVehicleNeeded ? "yes" : "no",
    dailyFoodAllowance: setup.dailyFoodAllowance?.toString() ?? "",
    fuelPricePerGallon: setup.fuelPricePerGallon?.toString() ?? "",
    drivingMiles: setup.drivingMiles?.toString() ?? "",
    averageMpg: setup.averageMpg?.toString() ?? "",
    flightCostPerHunter: setup.flightCostPerHunter?.toString() ?? "",
    rentalDailyRate: setup.rentalDailyRate?.toString() ?? "",
    lodgingNightlyRate: setup.lodgingNightlyRate?.toString() ?? "",
    tagCost: setup.tagCost?.toString() ?? "",
  };
}

function draftToSetup(draft: SetupDraft): HuntSetup {
  return {
    tripLengthDays: parseNumber(draft.tripLengthDays),
    hunters: parseNumber(draft.hunters),
    travelMode: draft.travelMode,
    accommodation: draft.accommodation,
    rentalVehicleNeeded: draft.rentalVehicleNeeded === "" ? null : draft.rentalVehicleNeeded === "yes",
    dailyFoodAllowance: parseNumber(draft.dailyFoodAllowance),
    fuelPricePerGallon: parseNumber(draft.fuelPricePerGallon),
    drivingMiles: parseNumber(draft.drivingMiles),
    averageMpg: parseNumber(draft.averageMpg),
    flightCostPerHunter: parseNumber(draft.flightCostPerHunter),
    rentalDailyRate: parseNumber(draft.rentalDailyRate),
    lodgingNightlyRate: parseNumber(draft.lodgingNightlyRate),
    tagCost: parseNumber(draft.tagCost),
  };
}

function emptyDraft(type: PlanningItemType = "Research", dueDate = ""): PlanningDraft {
  return {
    id: null,
    type,
    title: "",
    status: "Open",
    priority: "Normal",
    notes: "",
    dueDate,
    links: "",
    optionsConsidered: "",
    decision: "",
    confirmationNumber: "",
    checkIn: "",
    checkOut: "",
    cost: "",
    state: "",
    species: "",
    openDate: "",
    deadline: "",
    result: "",
    waypoint: "",
  };
}

function itemMatches(item: PlanningItem, query: string) {
  if (!query.trim()) {
    return true;
  }

  const haystack = [
    item.type,
    item.title,
    item.status,
    item.priority,
    item.notes,
    item.dueDate,
    item.decision,
    item.optionsConsidered.join(" "),
    item.links.join(" "),
    item.confirmationNumber,
    item.checkIn,
    item.checkOut,
    item.state,
    item.species,
    item.openDate,
    item.deadline,
    item.result,
    item.waypoint,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.trim().toLowerCase());
}

function sortItems(items: PlanningItem[]) {
  return items.slice().sort((left, right) => {
    const statusDiff = statusOrder.indexOf(left.status) - statusOrder.indexOf(right.status);
    if (statusDiff !== 0) {
      return statusDiff;
    }

    const leftPriority = left.priority.toLowerCase();
    const rightPriority = right.priority.toLowerCase();
    if (leftPriority !== rightPriority) {
      return leftPriority.localeCompare(rightPriority);
    }

    return left.title.localeCompare(right.title);
  });
}

function groupByType(items: PlanningItem[]) {
  return planningItemTypes.map((type) => ({
    type,
    items: sortItems(items.filter((item) => item.type === type)),
  }));
}

function typeSummary(item: PlanningItem) {
  switch (item.type) {
    case "Reservation":
      return item.confirmationNumber || item.checkIn || item.checkOut || item.cost !== null ? [item.confirmationNumber, item.checkIn, item.checkOut, item.cost !== null ? `$${item.cost}` : null].filter(Boolean).join(" · ") : "Reservation details needed";
    case "Decision":
      return item.decision || item.optionsConsidered.join(" · ") || "Decision needed";
    case "Research":
      return item.links.length ? `${item.links.length} link${item.links.length === 1 ? "" : "s"}` : "Research notes needed";
    case "Application":
      return [item.state, item.species, item.deadline].filter(Boolean).join(" · ") || "Application details needed";
    case "Reminder":
    case "Task":
      return item.dueDate ? `Due ${formatDate(item.dueDate)}` : "Due date needed";
    case "Waypoint Review":
      return item.waypoint || "Waypoint review needed";
    default:
      return item.notes || "Details needed";
  }
}

function itemCountLabel(count: number) {
  return `${count} item${count === 1 ? "" : "s"}`;
}

export default function LogisticsPage() {
  const { workspace, activeHunt, huntSummaries, selectHunt, updateHunt } = usePlannerConfig();
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<PlanningItemType | "All">("All");
  const [draft, setDraft] = useState<PlanningDraft>(emptyDraft());
  const [setupDraft, setSetupDraft] = useState<SetupDraft>({
    tripLengthDays: "",
    hunters: "",
    travelMode: "",
    accommodation: "",
    rentalVehicleNeeded: "",
    dailyFoodAllowance: "",
    fuelPricePerGallon: "",
    drivingMiles: "",
    averageMpg: "",
    flightCostPerHunter: "",
    rentalDailyRate: "",
    lodgingNightlyRate: "",
    tagCost: "",
  });

  if (!activeHunt) {
    return (
      <main className="pb-8">
        <section className="rounded-[36px] border border-white/10 bg-stone-950/70 p-8 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Planning</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">No hunts yet</h1>
          <p className="mt-3 max-w-2xl text-sm text-stone-300 sm:text-base">Create a hunt from the overview and this route will populate with hunt setup, decisions, reservations, research, and applications.</p>
          <Link href="/new-hunt" className="mt-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20">
            New Hunt
          </Link>
        </section>
      </main>
    );
  }

  const missionReady = calculateMissionReady(activeHunt);
  const groupedItems = groupByType(activeHunt.planningItems.filter((item) => filterType === "All" || item.type === filterType).filter((item) => itemMatches(item, query)));
  const setupComplete = Object.values(activeHunt.setup).filter((value) => value !== null && value !== "").length;
  const setupTotal = Object.keys(activeHunt.setup).length;

  const openCreateModal = (type: PlanningItemType = filterType === "All" ? "Research" : filterType) => {
    setDraft(emptyDraft(type));
    setItemModalOpen(true);
  };

  const openEditModal = (item: PlanningItem) => {
    setDraft({
      id: item.id,
      type: item.type,
      title: item.title,
      status: item.status,
      priority: item.priority,
      notes: item.notes,
      dueDate: item.dueDate,
      links: item.links.join("\n"),
      optionsConsidered: item.optionsConsidered.join("\n"),
      decision: item.decision,
      confirmationNumber: item.confirmationNumber,
      checkIn: item.checkIn,
      checkOut: item.checkOut,
      cost: item.cost !== null ? String(item.cost) : "",
      state: item.state,
      species: item.species,
      openDate: item.openDate,
      deadline: item.deadline,
      result: item.result,
      waypoint: item.waypoint,
    });
    setItemModalOpen(true);
  };

  const savePlanningItem = () => {
    if (!draft.title.trim()) {
      return;
    }

    const nextItem: PlanningItem = {
      id: draft.id ?? crypto.randomUUID(),
      type: draft.type,
      title: draft.title.trim(),
      status: draft.status,
      priority: draft.priority.trim() || "Normal",
      notes: draft.notes.trim(),
      dueDate: draft.dueDate,
      links: splitLines(draft.links),
      optionsConsidered: splitLines(draft.optionsConsidered),
      decision: draft.decision.trim(),
      confirmationNumber: draft.confirmationNumber.trim(),
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      cost: parseNumber(draft.cost),
      state: draft.state.trim(),
      species: draft.species.trim(),
      openDate: draft.openDate,
      deadline: draft.deadline,
      result: draft.result.trim(),
      waypoint: draft.waypoint.trim(),
    };

    updateHunt(activeHunt.id, (hunt) => {
      const nextItems = draft.id ? hunt.planningItems.map((item) => (item.id === draft.id ? nextItem : item)) : [...hunt.planningItems, nextItem];
      return { ...hunt, planningItems: nextItems };
    });

    setItemModalOpen(false);
  };

  const deletePlanningItem = (itemId: string) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      planningItems: hunt.planningItems.filter((item) => item.id !== itemId),
    }));
  };

  const duplicatePlanningItem = (item: PlanningItem) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      planningItems: [
        ...hunt.planningItems,
        {
          ...item,
          id: crypto.randomUUID(),
          title: `${item.title} Copy`,
        },
      ],
    }));
  };

  const openSetupModal = () => {
    setSetupDraft(setupToDraft(activeHunt.setup));
    setSetupModalOpen(true);
  };

  const saveSetup = () => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      setup: draftToSetup(setupDraft),
    }));
    setSetupModalOpen(false);
  };

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Planning workspace</p>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">{activeHunt.name} planning</h1>
            <p className="max-w-2xl text-sm text-stone-300 sm:text-base">Planning is where the expedition gets designed. Capture explicit decisions, reservations, research, reminders, applications, tasks, and waypoint reviews. Nothing appears here without a user-owned record behind it.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={openSetupModal} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-stone-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10">
              Hunt Setup
            </button>
            <button type="button" onClick={() => openCreateModal()} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/20">
              Add Planning Item
            </button>
            <Link href="/" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-stone-200 transition hover:border-amber-400/30 hover:bg-amber-400/10">
              Back to overview
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Mission ready" value={`${missionReady}%`} detail="derived from all workspace data" />
          <SummaryCard label="Planning items" value={activeHunt.planningItems.length} detail="typed cards in the board" />
          <SummaryCard label="Hunt setup" value={`${setupComplete}/${setupTotal}`} detail="fields completed" />
          <SummaryCard label="Decisions" value={activeHunt.planningItems.filter((item) => item.type === "Decision").length} detail="design choices captured" />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.34fr_0.66fr]">
        <aside className="space-y-6">
          <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Search and filter</p>
            <div className="mt-4 space-y-3">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search planning items" className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
              <select value={filterType} onChange={(event) => setFilterType(event.target.value as PlanningItemType | "All")} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
                <option value="All">All types</option>
                {planningItemTypes.map((type) => (
                  <option key={type} value={type} className="bg-stone-900">{type}</option>
                ))}
              </select>
            </div>
            <p className="mt-4 text-sm text-stone-400">Search across titles, notes, links, and type-specific fields. Filter to narrow the board to one planning lane.</p>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Hunt Setup</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <SetupStat label="Trip length" value={activeHunt.setup.tripLengthDays ?? "Not set"} />
              <SetupStat label="Hunters" value={activeHunt.setup.hunters ?? "Not set"} />
              <SetupStat label="Travel mode" value={activeHunt.setup.travelMode || "Not set"} />
              <SetupStat label="Accommodation" value={activeHunt.setup.accommodation || "Not set"} />
              <SetupStat label="Rental vehicle" value={activeHunt.setup.rentalVehicleNeeded === null ? "Not set" : activeHunt.setup.rentalVehicleNeeded ? "Yes" : "No"} />
              <SetupStat label="Food/day" value={activeHunt.setup.dailyFoodAllowance ?? "Not set"} />
              <SetupStat label="Fuel price" value={activeHunt.setup.fuelPricePerGallon ?? "Not set"} />
              <SetupStat label="Tag cost" value={activeHunt.setup.tagCost ?? "Not set"} />
            </div>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Hunt switcher</p>
            <div className="mt-4 space-y-2">
              {huntSummaries.map((hunt) => (
                <button
                  key={hunt.id}
                  type="button"
                  onClick={() => selectHunt(hunt.id)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${hunt.id === activeHunt.id ? "border-amber-400/30 bg-amber-400/10" : "border-white/10 bg-stone-900/80 hover:border-white/20"}`}
                >
                  <p className="text-sm font-semibold text-stone-50">{hunt.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-400">{hunt.species} · {hunt.state || "No state"}</p>
                </button>
              ))}
              {huntSummaries.length === 0 ? <p className="text-sm text-stone-500">No other hunts yet.</p> : null}
            </div>
          </section>
        </aside>

        <div className="space-y-6">
          {groupedItems.every((group) => group.items.length === 0) ? (
            <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-8 shadow-2xl shadow-black/25">
              <h2 className="text-2xl font-semibold text-stone-50">No planning items yet</h2>
              <p className="mt-2 text-sm text-stone-400">Add a reservation, decision, application, reminder, or research item to begin structuring the plan.</p>
            </section>
          ) : null}

          <div className="grid gap-4 xl:grid-cols-2">
            {groupedItems.map((group) => (
              <PlanningLane key={group.type} title={group.type} count={group.items.length} onAdd={() => openCreateModal(group.type)}>
                {group.items.map((item) => (
                  <article key={item.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{item.status} · {item.priority}</p>
                        <h3 className="mt-2 text-lg font-semibold text-stone-50">{item.title}</h3>
                        <p className="mt-1 text-sm text-stone-400">{typeSummary(item)}</p>
                        {item.notes ? <p className="mt-3 text-sm text-stone-300">{item.notes}</p> : null}
                      </div>
                      <button type="button" onClick={() => openEditModal(item)} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">Edit</button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" onClick={() => duplicatePlanningItem(item)} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">Duplicate</button>
                      <button type="button" onClick={() => deletePlanningItem(item.id)} className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-rose-100 hover:bg-rose-400/20">Delete</button>
                    </div>
                  </article>
                ))}
              </PlanningLane>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Mission mode</p>
          <p className="mt-2 text-2xl font-semibold text-stone-50">
            {activeHunt.startDate && new Date(activeHunt.startDate).getTime() <= Date.now() ? "Field mode active" : "Planning mode"}
          </p>
          <p className="mt-3 text-sm text-stone-400">
            {activeHunt.startDate && new Date(activeHunt.startDate).getTime() <= Date.now()
              ? "Budget, training, and planning collapse away while the field checklist and weather stay visible."
              : "This hunt is still in planning. The dashboard remains in operations mode until the start date arrives."}
          </p>
        </article>

        <article className="rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25">
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Workspace stats</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <StatCard label="Hunts" value={workspace.hunts.length} />
            <StatCard label="Scouting areas" value={activeHunt.scoutingAreas.length} />
            <StatCard label="Journal entries" value={activeHunt.journalEntries.length} />
            <StatCard label="Ready score" value={`${missionReady}%`} />
          </div>
        </article>
      </section>

      <WorkspaceModal
        open={itemModalOpen}
        title={draft.id ? `Edit ${draft.type}` : `Add ${draft.type}`}
        subtitle="Capture the exact fields that matter for this planning item type."
        onClose={() => setItemModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setItemModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={savePlanningItem} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Save item
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Type">
            <select value={draft.type} onChange={(event) => setDraft((current) => ({ ...current, type: event.target.value as PlanningItemType }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              {planningItemTypes.map((type) => (
                <option key={type} value={type} className="bg-stone-900">{type}</option>
              ))}
            </select>
          </Field>
          <Field label="Title">
            <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Choose unit" />
          </Field>
          <Field label="Status">
            <select value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value as PlanningItemStatus }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              {planningItemStatuses.map((status) => (
                <option key={status} value={status} className="bg-stone-900">{status}</option>
              ))}
            </select>
          </Field>
          <Field label="Priority">
            <input value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Normal" />
          </Field>
          <Field label="Due date">
            <input type="date" value={draft.dueDate} onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
          </Field>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Why this matters" />
          </Field>
          {draft.type === "Research" ? (
            <>
              <Field label="Links">
                <textarea value={draft.links} onChange={(event) => setDraft((current) => ({ ...current, links: event.target.value }))} className="min-h-28 w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="One link per line" />
              </Field>
              <Field label="Priority note">
                <input value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="High" />
              </Field>
            </>
          ) : null}
          {draft.type === "Reservation" ? (
            <>
              <Field label="Confirmation number">
                <input value={draft.confirmationNumber} onChange={(event) => setDraft((current) => ({ ...current, confirmationNumber: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="ABC123" />
              </Field>
              <Field label="Cost">
                <input value={draft.cost} onChange={(event) => setDraft((current) => ({ ...current, cost: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="220" />
              </Field>
              <Field label="Check-in">
                <input value={draft.checkIn} onChange={(event) => setDraft((current) => ({ ...current, checkIn: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="2026-10-10" />
              </Field>
              <Field label="Check-out">
                <input value={draft.checkOut} onChange={(event) => setDraft((current) => ({ ...current, checkOut: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="2026-10-12" />
              </Field>
            </>
          ) : null}
          {draft.type === "Decision" ? (
            <>
              <Field label="Options considered">
                <textarea value={draft.optionsConsidered} onChange={(event) => setDraft((current) => ({ ...current, optionsConsidered: event.target.value }))} className="min-h-28 w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="One option per line" />
              </Field>
              <Field label="Decision">
                <input value={draft.decision} onChange={(event) => setDraft((current) => ({ ...current, decision: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Choose Unit 38" />
              </Field>
            </>
          ) : null}
          {draft.type === "Application" ? (
            <>
              <Field label="State">
                <input value={draft.state} onChange={(event) => setDraft((current) => ({ ...current, state: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Wyoming" />
              </Field>
              <Field label="Species">
                <input value={draft.species} onChange={(event) => setDraft((current) => ({ ...current, species: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Elk" />
              </Field>
              <Field label="Open date">
                <input value={draft.openDate} onChange={(event) => setDraft((current) => ({ ...current, openDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="2026-01-01" />
              </Field>
              <Field label="Deadline">
                <input value={draft.deadline} onChange={(event) => setDraft((current) => ({ ...current, deadline: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="2026-03-01" />
              </Field>
              <Field label="Result">
                <input value={draft.result} onChange={(event) => setDraft((current) => ({ ...current, result: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Applied" />
              </Field>
            </>
          ) : null}
          {draft.type === "Reminder" || draft.type === "Task" ? (
            <Field label="Due date">
              <input type="date" value={draft.dueDate} onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
            </Field>
          ) : null}
          {draft.type === "Waypoint Review" ? (
            <Field label="Waypoint">
              <input value={draft.waypoint} onChange={(event) => setDraft((current) => ({ ...current, waypoint: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Glassing knob" />
            </Field>
          ) : null}
        </div>
      </WorkspaceModal>

      <WorkspaceModal
        open={setupModalOpen}
        title="Hunt Setup"
        subtitle="Complete this once and every budget and travel calculation can be traced back to your inputs."
        onClose={() => setSetupModalOpen(false)}
        className="max-w-5xl"
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setSetupModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={saveSetup} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Save setup
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Trip length (days)">
            <input value={setupDraft.tripLengthDays} onChange={(event) => setSetupDraft((current) => ({ ...current, tripLengthDays: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="7" />
          </Field>
          <Field label="Hunters">
            <input value={setupDraft.hunters} onChange={(event) => setSetupDraft((current) => ({ ...current, hunters: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="2" />
          </Field>
          <Field label="Travel mode">
            <select value={setupDraft.travelMode} onChange={(event) => setSetupDraft((current) => ({ ...current, travelMode: event.target.value as HuntSetup["travelMode"] }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              <option value="" className="bg-stone-900">Not set</option>
              <option value="Driving" className="bg-stone-900">Driving</option>
              <option value="Flying" className="bg-stone-900">Flying</option>
            </select>
          </Field>
          <Field label="Accommodation">
            <select value={setupDraft.accommodation} onChange={(event) => setSetupDraft((current) => ({ ...current, accommodation: event.target.value as HuntSetup["accommodation"] }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              <option value="" className="bg-stone-900">Not set</option>
              <option value="Airbnb" className="bg-stone-900">Airbnb</option>
              <option value="Hotel" className="bg-stone-900">Hotel</option>
              <option value="Campground" className="bg-stone-900">Campground</option>
              <option value="Tent" className="bg-stone-900">Tent</option>
              <option value="Cabin" className="bg-stone-900">Cabin</option>
            </select>
          </Field>
          <Field label="Rental vehicle needed">
            <select value={setupDraft.rentalVehicleNeeded} onChange={(event) => setSetupDraft((current) => ({ ...current, rentalVehicleNeeded: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              <option value="" className="bg-stone-900">Not set</option>
              <option value="yes" className="bg-stone-900">Yes</option>
              <option value="no" className="bg-stone-900">No</option>
            </select>
          </Field>
          <Field label="Daily food allowance">
            <input value={setupDraft.dailyFoodAllowance} onChange={(event) => setSetupDraft((current) => ({ ...current, dailyFoodAllowance: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="35" />
          </Field>
          <Field label="Fuel price per gallon">
            <input value={setupDraft.fuelPricePerGallon} onChange={(event) => setSetupDraft((current) => ({ ...current, fuelPricePerGallon: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="4.20" />
          </Field>
          <Field label="Driving miles">
            <input value={setupDraft.drivingMiles} onChange={(event) => setSetupDraft((current) => ({ ...current, drivingMiles: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="312" />
          </Field>
          <Field label="Average MPG">
            <input value={setupDraft.averageMpg} onChange={(event) => setSetupDraft((current) => ({ ...current, averageMpg: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="18" />
          </Field>
          <Field label="Flight cost per hunter">
            <input value={setupDraft.flightCostPerHunter} onChange={(event) => setSetupDraft((current) => ({ ...current, flightCostPerHunter: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="520" />
          </Field>
          <Field label="Rental daily rate">
            <input value={setupDraft.rentalDailyRate} onChange={(event) => setSetupDraft((current) => ({ ...current, rentalDailyRate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="31" />
          </Field>
          <Field label="Lodging nightly rate">
            <input value={setupDraft.lodgingNightlyRate} onChange={(event) => setSetupDraft((current) => ({ ...current, lodgingNightlyRate: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="110" />
          </Field>
          <Field label="Tag cost">
            <input value={setupDraft.tagCost} onChange={(event) => setSetupDraft((current) => ({ ...current, tagCost: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="420" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
  );
}

function SummaryCard({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-sm text-stone-400">{detail}</p>
    </article>
  );
}

function SetupStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-1 text-lg font-semibold text-stone-50">{value}</p>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-stone-900/80 p-4">
      <p className="text-sm text-stone-400">{label}</p>
      <p className="mt-1 text-lg font-semibold text-stone-50">{value}</p>
    </div>
  );
}

function PlanningLane({ title, count, children, onAdd }: { title: string; count: number; children: ReactNode; onAdd: () => void }) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-stone-950/70 p-5 shadow-2xl shadow-black/25">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{title}</p>
          <h2 className="mt-1 text-2xl font-semibold text-stone-50">{itemCountLabel(count)}</h2>
        </div>
        <button type="button" onClick={onAdd} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.2em] text-stone-200 hover:bg-white/10">
          Add
        </button>
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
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