"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { WorkspaceModal } from "@/components/workspace-modal";
import { usePlannerConfig } from "@/components/planner-provider";
import type { TravelDay } from "@/lib/planner-config";

const reservationKinds = ["Flight", "Rental", "Hotel", "Airbnb", "Campground", "Driving Route", "Emergency Contact", "Packing", "Itinerary"] as const;

type ReservationKind = (typeof reservationKinds)[number];

type ReservationDraft = {
  id: string | null;
  kind: ReservationKind;
  title: string;
  cost: string;
  checkIn: string;
  checkOut: string;
  confirmationNumber: string;
  notes: string;
  stops: string;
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

function emptyDraft(kind: ReservationKind = "Flight"): ReservationDraft {
  return {
    id: null,
    kind,
    title: "",
    cost: "",
    checkIn: "",
    checkOut: "",
    confirmationNumber: "",
    notes: "",
    stops: "",
  };
}

function typeLabel(kind: ReservationKind) {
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
  }
}

function typePlaceholder(kind: ReservationKind) {
  switch (kind) {
    case "Flight":
      return "Outbound flight";
    case "Rental":
      return "Rental car";
    case "Hotel":
      return "Hotel booking";
    case "Airbnb":
      return "Cabin or house booking";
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
  }
}

function detailLabel(kind: ReservationKind) {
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
  }
}

function detailPlaceholder(kind: ReservationKind) {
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
  }
}

function matchesReservation(reservation: TravelDay, query: string) {
  if (!query.trim()) {
    return true;
  }

  const haystack = [reservation.kind, reservation.title, reservation.confirmationNumber, reservation.checkIn, reservation.checkOut, reservation.notes, reservation.stops.join(" ")].join(" ").toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

function sortReservations(items: TravelDay[]) {
  return items.slice().sort((left, right) => {
    const kindDiff = left.kind.localeCompare(right.kind);
    if (kindDiff !== 0) {
      return kindDiff;
    }

    return left.title.localeCompare(right.title);
  });
}

function ReservationCard({ reservation, onEdit, onDelete, onDuplicate }: { reservation: TravelDay; onEdit: () => void; onDelete: () => void; onDuplicate: () => void }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{reservation.kind}</p>
          <h3 className="mt-2 text-lg font-semibold text-stone-50">{reservation.title}</h3>
          <p className="mt-1 text-sm text-stone-400">{reservation.confirmationNumber || reservation.checkIn || reservation.checkOut ? [reservation.confirmationNumber, reservation.checkIn, reservation.checkOut].filter(Boolean).join(" · ") : "No reservation details yet"}</p>
          {reservation.notes ? <p className="mt-2 text-sm text-stone-300">{reservation.notes}</p> : null}
        </div>
        <p className="text-2xl font-semibold text-stone-50">{reservation.cost === null ? "—" : `$${reservation.cost}`}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">Edit</button>
        <button type="button" onClick={onDuplicate} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300 hover:bg-white/10">Duplicate</button>
        <button type="button" onClick={onDelete} className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-rose-100 hover:bg-rose-400/20">Delete</button>
      </div>
    </article>
  );
}

export default function TravelPage() {
  const { activeHunt, updateHunt } = usePlannerConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<ReservationKind | "All">("All");
  const [draft, setDraft] = useState<ReservationDraft>(emptyDraft());

  const filteredReservations = useMemo(() => {
    if (!activeHunt) {
      return [];
    }

    return sortReservations(activeHunt.travelDays.filter((reservation) => (kindFilter === "All" || reservation.kind === kindFilter) && matchesReservation(reservation, query)));
  }, [activeHunt, kindFilter, query]);

  if (!activeHunt) {
    return (
      <main className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 text-stone-300">
        Create a hunt first.
      </main>
    );
  }

  const openCreateModal = (kind: ReservationKind = kindFilter === "All" ? "Flight" : kindFilter) => {
    setDraft(emptyDraft(kind));
    setModalOpen(true);
  };

  const openEditModal = (reservation: TravelDay) => {
    setDraft({
      id: reservation.id,
      kind: reservation.kind as ReservationKind,
      title: reservation.title,
      cost: reservation.cost?.toString() ?? "",
      checkIn: reservation.checkIn,
      checkOut: reservation.checkOut,
      confirmationNumber: reservation.confirmationNumber,
      notes: reservation.notes,
      stops: reservation.stops.join("\n"),
    });
    setModalOpen(true);
  };

  const saveReservation = () => {
    if (!draft.title.trim()) {
      return;
    }

    const nextReservation: TravelDay = {
      id: draft.id ?? crypto.randomUUID(),
      kind: draft.kind,
      title: draft.title.trim(),
      cost: parseNumber(draft.cost),
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      confirmationNumber: draft.confirmationNumber.trim(),
      notes: draft.notes.trim(),
      stops: splitLines(draft.stops),
    };

    updateHunt(activeHunt.id, (hunt) => {
      const nextTravelDays = draft.id ? hunt.travelDays.map((reservation) => (reservation.id === draft.id ? nextReservation : reservation)) : [...hunt.travelDays, nextReservation];
      return { ...hunt, travelDays: nextTravelDays };
    });

    setModalOpen(false);
  };

  const deleteReservation = (reservationId: string) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      travelDays: hunt.travelDays.filter((reservation) => reservation.id !== reservationId),
    }));
  };

  const duplicateReservation = (reservation: TravelDay) => {
    updateHunt(activeHunt.id, (hunt) => ({
      ...hunt,
      travelDays: [
        ...hunt.travelDays,
        {
          ...reservation,
          id: crypto.randomUUID(),
          title: `${reservation.title} Copy`,
        },
      ],
    }));
  };

  return (
    <main className="grid gap-6 pb-8 lg:grid-cols-[0.34fr_0.66fr]">
      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Travel</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-50">Trip planner</h1>
        <p className="mt-3 text-sm text-stone-400">How am I getting there? Flights, rental, lodging, driving routes, itinerary, and emergency contacts all live here as explicit reservations or trip records.</p>
        <button type="button" onClick={() => openCreateModal()} className="mt-6 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
          Add Reservation
        </button>
        <div className="mt-6 grid gap-3">
          <SummaryStat label="Travel records" value={activeHunt.travelDays.length} detail="user-created items" />
          <SummaryStat label="Filtered view" value={filteredReservations.length} detail="search and type filter applied" />
        </div>
      </section>

      <section className="rounded-[36px] border border-white/10 bg-stone-950/85 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Collection</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-50">Reservations and trip records</h2>
          </div>
          <button type="button" onClick={() => openCreateModal()} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
            Add Reservation
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search travel records" className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
          <select value={kindFilter} onChange={(event) => setKindFilter(event.target.value as ReservationKind | "All")} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
            <option value="All" className="bg-stone-900">All kinds</option>
            {reservationKinds.map((kind) => (
              <option key={kind} value={kind} className="bg-stone-900">{kind}</option>
            ))}
          </select>
        </div>

        <div className="mt-4 space-y-3">
          {filteredReservations.length === 0 ? <p className="text-stone-400">No travel records yet. Add a flight, Airbnb, rental car, or campground.</p> : null}
          {filteredReservations.map((reservation) => (
            <ReservationCard
              key={reservation.id}
              reservation={reservation}
              onEdit={() => openEditModal(reservation)}
              onDelete={() => deleteReservation(reservation.id)}
              onDuplicate={() => duplicateReservation(reservation)}
            />
          ))}
        </div>
      </section>

      <WorkspaceModal
        open={modalOpen}
        title={draft.id ? `Edit ${draft.kind}` : `Add ${draft.kind}`}
        subtitle="Create one travel record at a time with the fields that matter for that record type."
        onClose={() => setModalOpen(false)}
        actions={(
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">
              Cancel
            </button>
            <button type="button" onClick={saveReservation} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20">
              Save reservation
            </button>
          </div>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Type">
            <select value={draft.kind} onChange={(event) => setDraft((current) => ({ ...current, kind: event.target.value as ReservationKind }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
              {reservationKinds.map((kind) => (
                <option key={kind} value={kind} className="bg-stone-900">{kind}</option>
              ))}
            </select>
          </Field>
          <Field label={typeLabel(draft.kind)}>
            <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder={typePlaceholder(draft.kind)} />
          </Field>
          <Field label={detailLabel(draft.kind)}>
            <input value={draft.stops} onChange={(event) => setDraft((current) => ({ ...current, stops: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder={detailPlaceholder(draft.kind)} />
          </Field>
          <Field label="Confirmation number">
            <input value={draft.confirmationNumber} onChange={(event) => setDraft((current) => ({ ...current, confirmationNumber: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="Optional" />
          </Field>
          <Field label="Cost">
            <input value={draft.cost} onChange={(event) => setDraft((current) => ({ ...current, cost: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" placeholder="220" />
          </Field>
          <Field label="Check-in">
            <input type="date" value={draft.checkIn} onChange={(event) => setDraft((current) => ({ ...current, checkIn: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
          </Field>
          <Field label="Check-out">
            <input type="date" value={draft.checkOut} onChange={(event) => setDraft((current) => ({ ...current, checkOut: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none" />
          </Field>
          <Field label="Notes">
            <input value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none md:col-span-2" placeholder="Packing, timing, contacts, reminders" />
          </Field>
        </div>
      </WorkspaceModal>
    </main>
  );
}

function SummaryStat({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-sm text-stone-400">{detail}</p>
    </div>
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
