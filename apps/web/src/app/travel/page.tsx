"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";

export default function TravelPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({
    kind: "Flight",
    title: "",
    detail: "",
    notes: "",
  });

  if (!activeHunt)
    return (
      <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">
        Create a hunt first.
      </main>
    );

  const addReservation = () => {
    if (!draft.title.trim()) {
      return;
    }

    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      travelDays: [
        ...hunt.travelDays,
        {
          id: crypto.randomUUID(),
          label: `${draft.kind}: ${draft.title.trim()}`,
          stops: [draft.detail.trim(), draft.notes.trim()].filter(Boolean),
        },
      ],
    }));

    setDraft({ kind: "Flight", title: "", detail: "", notes: "" });
    setModalOpen(false);
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.34fr_0.66fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Travel</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Trip planner</h1>
        <p className="mt-3 text-sm text-stone-400">How am I getting there? Flights, rental, lodging, driving routes, itinerary, and emergency contacts all live here.</p>
        <button type="button" onClick={() => setModalOpen(true)} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Reservation
        </button>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="mb-4 rounded-[24px] border border-white/10 bg-stone-900/70 p-4 text-sm text-stone-300">Travel planning stays focused on the trip itself. Add one reservation or route at a time.</div>
        {activeHunt.travelDays.length === 0 ? <p className="text-stone-400">No travel days yet.</p> : null}
        <div className="space-y-3">
          {activeHunt.travelDays.map((day) => (
            <article key={day.id} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
              <p className="text-lg font-semibold text-stone-50">{day.label}</p>
              <p className="text-sm text-stone-400">{day.stops.join(" · ")}</p>
            </article>
          ))}
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title="Add Reservation"
        subtitle="Flights, rental, hotels, Airbnb, campground stops, and driving plans all start here."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={addReservation} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Add reservation
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Type">
            <select value={draft.kind} onChange={(event) => setDraft((current) => ({ ...current, kind: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              {reservationKinds.map((kind) => (
                <option key={kind} value={kind} className="bg-stone-900">
                  {kind}
                </option>
              ))}
            </select>
          </Field>
          <Field label={kindLabel(draft.kind)}>
            <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder={kindPlaceholder(draft.kind)} />
          </Field>
          <Field label={detailsLabel(draft.kind)}>
            <input value={draft.detail} onChange={(event) => setDraft((current) => ({ ...current, detail: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder={detailsPlaceholder(draft.kind)} />
          </Field>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Packing, timing, contacts, reminders" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
  );
}

const reservationKinds = ["Flight", "Rental", "Hotel", "Airbnb", "Campground", "Driving Route", "Emergency Contact", "Packing", "Itinerary"];

function kindLabel(kind: string) {
  switch (kind) {
    case "Flight":
      return "Flight";
    case "Rental":
      return "Rental";
    case "Hotel":
      return "Hotel";
    case "Airbnb":
      return "Airbnb";
    case "Campground":
      return "Campground";
    case "Driving Route":
      return "Route name";
    case "Emergency Contact":
      return "Contact name";
    case "Packing":
      return "Packing item";
    case "Itinerary":
      return "Itinerary item";
    default:
      return "Reservation";
  }
}

function detailsLabel(kind: string) {
  switch (kind) {
    case "Flight":
      return "Flight details";
    case "Rental":
      return "Pickup details";
    case "Hotel":
      return "Hotel details";
    case "Airbnb":
      return "Check-in details";
    case "Campground":
      return "Camp details";
    case "Driving Route":
      return "Route details";
    case "Emergency Contact":
      return "Phone or email";
    case "Packing":
      return "Packing note";
    case "Itinerary":
      return "Timing or stop";
    default:
      return "Details";
  }
}

function kindPlaceholder(kind: string) {
  switch (kind) {
    case "Flight":
      return "Outbound flight";
    case "Rental":
      return "Rental car";
    case "Hotel":
      return "Hotel booking";
    case "Airbnb":
      return "Airbnb booking";
    case "Campground":
      return "Campground booking";
    case "Driving Route":
      return "Drive from home to hunt area";
    case "Emergency Contact":
      return "Dad - 555-555-5555";
    case "Packing":
      return "Pack cooler";
    case "Itinerary":
      return "Day 1 arrival";
    default:
      return "Add reservation";
  }
}

function detailsPlaceholder(kind: string) {
  switch (kind) {
    case "Flight":
      return "Airline, confirmation, airport";
    case "Rental":
      return "Pickup time, company, vehicle";
    case "Hotel":
      return "Address, check-in, confirmation";
    case "Airbnb":
      return "Address, check-in, checkout";
    case "Campground":
      return "Site number, arrival window";
    case "Driving Route":
      return "Stops, fuel, ETA";
    case "Emergency Contact":
      return "Name, phone, backup contact";
    case "Packing":
      return "What needs to be packed";
    case "Itinerary":
      return "Stop, time, note";
    default:
      return "Add details";
  }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-2 text-sm text-stone-300">
      <span className="block text-xs uppercase tracking-[0.24em] text-stone-400">{label}</span>
      {children}
    </label>
  );
}