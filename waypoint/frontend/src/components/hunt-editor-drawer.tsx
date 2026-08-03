"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import {
  accommodationOptions,
  speciesOptions,
  transportationOptions,
  type BudgetLine,
  type GearCategory,
  type HuntProject,
  type JournalEntry,
  type ScoutingArea,
  type TravelDay,
} from "@/lib/planner-config";

export type HuntEditorSection = "details" | "gear" | "budget" | "scouting" | "travel" | "journal";

type Props = {
  open: boolean;
  section: HuntEditorSection | null;
  hunt: HuntProject | null;
  onSave: (nextHunt: HuntProject) => void;
  onClose: () => void;
};

function newId() {
  return crypto.randomUUID();
}

function splitLines(value: string) {
  return value.split("\n").map((entry) => entry.trim()).filter(Boolean);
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

export function HuntEditorDrawer({ open, section, hunt, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<HuntProject | null>(hunt);
  const [saving, setSaving] = useState(false);
  const baselineRef = useRef<HuntProject | null>(hunt);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open || !hunt) {
      return;
    }

    setDraft(hunt);
    baselineRef.current = hunt;
  }, [hunt, open, section]);

  useEffect(() => {
    if (!open || !draft) {
      return;
    }

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      onSave(draft);
    }, 400);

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

  const title = useMemo(() => {
    switch (section) {
      case "details":
        return "Hunt details";
      case "gear":
        return "Gear";
      case "budget":
        return "Budget";
      case "scouting":
        return "Scouting";
      case "travel":
        return "Travel";
      case "journal":
        return "Journal";
      default:
        return "Editor";
    }
  }, [section]);

  if (!open || !draft || !section) {
    return null;
  }

  const commit = (next: HuntProject) => {
    setDraft(next);
  };

  const handleSave = () => {
    setSaving(true);
    onSave(draft);
    setSaving(false);
    onClose();
  };

  const handleCancel = () => {
    if (baselineRef.current) {
      onSave(baselineRef.current);
    }
    onClose();
  };

  const updateCategory = (categoryId: string, updater: (category: GearCategory) => GearCategory) => {
    commit({ ...draft, gearCategories: draft.gearCategories.map((category) => (category.id === categoryId ? updater(category) : category)) });
  };

  const updateBudgetLine = (lineId: string, updater: (line: BudgetLine) => BudgetLine) => {
    commit({ ...draft, budgetLines: draft.budgetLines.map((line) => (line.id === lineId ? updater(line) : line)) });
  };

  const updateScoutingArea = (areaId: string, updater: (area: ScoutingArea) => ScoutingArea) => {
    commit({ ...draft, scoutingAreas: draft.scoutingAreas.map((area) => (area.id === areaId ? updater(area) : area)) });
  };

  const updateTravelDay = (dayId: string, updater: (day: TravelDay) => TravelDay) => {
    commit({ ...draft, travelDays: draft.travelDays.map((day) => (day.id === dayId ? updater(day) : day)) });
  };

  const updateJournalEntry = (entryId: string, updater: (entry: JournalEntry) => JournalEntry) => {
    commit({ ...draft, journalEntries: draft.journalEntries.map((entry) => (entry.id === entryId ? updater(entry) : entry)) });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-4xl flex-col border-l border-white/10 bg-[#111513] shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{title}</p>
            <h2 className="mt-2 text-2xl font-semibold text-stone-50">{draft.name}</h2>
            <p className="mt-1 text-sm text-stone-400">Save and Cancel are always visible. Escape closes and restores the previous version.</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleCancel} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 hover:bg-white/10">Cancel</button>
            <button type="button" onClick={handleSave} className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100 hover:bg-emerald-400/20">{saving ? "Saving" : "Save"}</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {section === "details" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Hunt name"><Input value={draft.name} onChange={(event) => commit({ ...draft, name: event.target.value })} /></Field>
              <Field label="Species">
                <select value={draft.species} onChange={(event) => commit({ ...draft, species: event.target.value as HuntProject["species"] })} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
                  {speciesOptions.map((species) => <option key={species} value={species} className="bg-stone-900">{species}</option>)}
                </select>
              </Field>
              <Field label="State"><Input value={draft.state} onChange={(event) => commit({ ...draft, state: event.target.value })} /></Field>
              <Field label="Region"><Input value={draft.region} onChange={(event) => commit({ ...draft, region: event.target.value })} /></Field>
              <Field label="Unit"><Input value={draft.unit ?? ""} onChange={(event) => commit({ ...draft, unit: event.target.value })} /></Field>
              <Field label="Mission status"><Input value={draft.missionStatus} onChange={(event) => commit({ ...draft, missionStatus: event.target.value })} /></Field>
              <Field label="Start date"><Input type="date" value={draft.startDate} onChange={(event) => commit({ ...draft, startDate: event.target.value })} /></Field>
              <Field label="End date"><Input type="date" value={draft.endDate} onChange={(event) => commit({ ...draft, endDate: event.target.value })} /></Field>
              <Field label="Transportation">
                <select value={draft.transportation} onChange={(event) => commit({ ...draft, transportation: event.target.value as HuntProject["transportation"] })} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
                  {transportationOptions.map((mode) => <option key={mode} value={mode} className="bg-stone-900">{mode}</option>)}
                </select>
              </Field>
              <Field label="Accommodation">
                <select value={draft.accommodation} onChange={(event) => commit({ ...draft, accommodation: event.target.value as HuntProject["accommodation"] })} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
                  {accommodationOptions.map((mode) => <option key={mode} value={mode} className="bg-stone-900">{mode}</option>)}
                </select>
              </Field>
              <Field label="Partners"><Textarea rows={3} value={draft.huntingPartners.join("\n")} onChange={(event) => commit({ ...draft, huntingPartners: splitLines(event.target.value) })} /></Field>
              <Field label="Weather latitude"><Input type="number" step="0.001" value={draft.weather.latitude} onChange={(event) => commit({ ...draft, weather: { ...draft.weather, latitude: Number(event.target.value) } })} /></Field>
              <Field label="Weather longitude"><Input type="number" step="0.001" value={draft.weather.longitude} onChange={(event) => commit({ ...draft, weather: { ...draft.weather, longitude: Number(event.target.value) } })} /></Field>
              <Field label="Weather date"><Input type="date" value={draft.weather.selectedDate} onChange={(event) => commit({ ...draft, weather: { ...draft.weather, selectedDate: event.target.value } })} /></Field>
            </div>
          ) : null}

          {section === "gear" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-stone-300">Edit categories and items directly in the drawer.</p>
                </div>
                <button type="button" onClick={() => commit({ ...draft, gearCategories: [...draft.gearCategories, { id: newId(), name: "New category", items: [] }] })} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200">Add category</button>
              </div>
              {draft.gearCategories.map((category) => (
                <section key={category.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
                  <div className="flex items-center gap-3">
                    <Input value={category.name} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, name: event.target.value }))} />
                    <button type="button" onClick={() => commit({ ...draft, gearCategories: draft.gearCategories.filter((entry) => entry.id !== category.id) })} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.2em] text-stone-300">Delete</button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {category.items.map((item) => (
                      <div key={item.id} className="grid gap-3 rounded-2xl border border-white/10 bg-stone-950/70 p-3 md:grid-cols-2">
                        <Input value={item.name} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, name: event.target.value } : entry) }))} />
                        <Input value={item.status} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, status: event.target.value } : entry) }))} />
                        <Input value={item.weight ?? ""} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, weight: event.target.value } : entry) }))} placeholder="Weight" />
                        <Input value={item.cost ?? ""} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, cost: event.target.value } : entry) }))} placeholder="Cost" />
                        <Input value={item.notes ?? ""} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, notes: event.target.value } : entry) }))} placeholder="Notes" />
                        <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-200">
                          <input type="checkbox" checked={item.owned} onChange={(event) => updateCategory(category.id, (current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, owned: event.target.checked } : entry) }))} /> Owned
                        </label>
                        <div className="md:col-span-2 flex justify-end">
                          <button type="button" onClick={() => updateCategory(category.id, (current) => ({ ...current, items: current.items.filter((entry) => entry.id !== item.id) }))} className="text-xs uppercase tracking-[0.2em] text-stone-400 hover:text-rose-200">Delete item</button>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => updateCategory(category.id, (current) => ({ ...current, items: [...current.items, { id: newId(), name: "New item", status: "Need", owned: false }] }))} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200">Add item</button>
                  </div>
                </section>
              ))}
            </div>
          ) : null}

          {section === "budget" ? (
            <div className="space-y-4">
              <button type="button" onClick={() => commit({ ...draft, budgetLines: [...draft.budgetLines, { id: newId(), label: "New line", expected: 0, actual: 0, paid: 0, split: "" }] })} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200">Add budget line</button>
              <div className="space-y-3">
                {draft.budgetLines.map((line) => (
                  <div key={line.id} className="grid gap-3 rounded-[24px] border border-white/10 bg-stone-900/80 p-4 md:grid-cols-2">
                    <Input value={line.label} onChange={(event) => updateBudgetLine(line.id, (current) => ({ ...current, label: event.target.value }))} />
                    <Input type="number" value={line.expected} onChange={(event) => updateBudgetLine(line.id, (current) => ({ ...current, expected: Number(event.target.value) }))} placeholder="Expected" />
                    <Input type="number" value={line.actual} onChange={(event) => updateBudgetLine(line.id, (current) => ({ ...current, actual: Number(event.target.value) }))} placeholder="Actual" />
                    <Input type="number" value={line.paid} onChange={(event) => updateBudgetLine(line.id, (current) => ({ ...current, paid: Number(event.target.value) }))} placeholder="Paid" />
                    <Input value={line.split} onChange={(event) => updateBudgetLine(line.id, (current) => ({ ...current, split: event.target.value }))} placeholder="Split" className="md:col-span-2" />
                    <div className="md:col-span-2 flex justify-end">
                      <button type="button" onClick={() => commit({ ...draft, budgetLines: draft.budgetLines.filter((entry) => entry.id !== line.id) })} className="text-xs uppercase tracking-[0.2em] text-stone-400 hover:text-rose-200">Delete line</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "scouting" ? (
            <div className="space-y-4">
              <button type="button" onClick={() => commit({ ...draft, scoutingAreas: [...draft.scoutingAreas, { id: newId(), name: "New area" }] })} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200">Add scouting area</button>
              <div className="space-y-3">
                {draft.scoutingAreas.map((area) => (
                  <div key={area.id} className="grid gap-3 rounded-[24px] border border-white/10 bg-stone-900/80 p-4 md:grid-cols-2">
                    <Input value={area.name} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, name: event.target.value }))} />
                    <Input value={area.coordinates ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, coordinates: event.target.value }))} placeholder="Coordinates" />
                    <Input value={area.elevation ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, elevation: event.target.value }))} placeholder="Elevation" />
                    <Input value={area.water ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, water: event.target.value }))} placeholder="Water" />
                    <Input value={area.accessNotes ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, accessNotes: event.target.value }))} placeholder="Access notes" />
                    <Input value={area.distance ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, distance: event.target.value }))} placeholder="Distance" />
                    <Input value={area.difficulty ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, difficulty: event.target.value }))} placeholder="Difficulty" />
                    <Input value={area.windNotes ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, windNotes: event.target.value }))} placeholder="Wind notes" />
                    <Input value={area.animalNotes ?? ""} onChange={(event) => updateScoutingArea(area.id, (current) => ({ ...current, animalNotes: event.target.value }))} placeholder="Animal notes" className="md:col-span-2" />
                    <div className="md:col-span-2 flex justify-end">
                      <button type="button" onClick={() => commit({ ...draft, scoutingAreas: draft.scoutingAreas.filter((entry) => entry.id !== area.id) })} className="text-xs uppercase tracking-[0.2em] text-stone-400 hover:text-rose-200">Delete area</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "travel" ? (
            <div className="space-y-4">
              <button type="button" onClick={() => commit({ ...draft, travelDays: [...draft.travelDays, { id: newId(), kind: "Flight", title: "New reservation", cost: null, checkIn: "", checkOut: "", confirmationNumber: "", notes: "", stops: [] }] })} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200">Add travel record</button>
              <div className="space-y-3">
                {draft.travelDays.map((day) => (
                  <div key={day.id} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <select value={day.kind} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, kind: event.target.value }))} className="w-full rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-stone-50 outline-none">
                        <option value="Flight" className="bg-stone-900">Flight</option>
                        <option value="Rental" className="bg-stone-900">Rental</option>
                        <option value="Hotel" className="bg-stone-900">Hotel</option>
                        <option value="Airbnb" className="bg-stone-900">Airbnb</option>
                        <option value="Campground" className="bg-stone-900">Campground</option>
                        <option value="Driving Route" className="bg-stone-900">Driving Route</option>
                        <option value="Emergency Contact" className="bg-stone-900">Emergency Contact</option>
                        <option value="Packing" className="bg-stone-900">Packing</option>
                        <option value="Itinerary" className="bg-stone-900">Itinerary</option>
                      </select>
                      <Input value={day.title} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, title: event.target.value }))} />
                      <Input value={day.cost === null ? "" : String(day.cost)} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, cost: event.target.value.trim() ? Number(event.target.value) : null }))} placeholder="Cost" />
                      <Input value={day.confirmationNumber} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, confirmationNumber: event.target.value }))} placeholder="Confirmation" />
                      <Input type="date" value={day.checkIn} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, checkIn: event.target.value }))} />
                      <Input type="date" value={day.checkOut} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, checkOut: event.target.value }))} />
                    </div>
                    <Textarea className="mt-3" rows={3} value={day.notes} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, notes: event.target.value }))} placeholder="Notes" />
                    <Textarea className="mt-3" rows={3} value={day.stops.join("\n")} onChange={(event) => updateTravelDay(day.id, (current) => ({ ...current, stops: splitLines(event.target.value) }))} placeholder="One stop per line" />
                    <div className="mt-3 flex justify-end">
                      <button type="button" onClick={() => commit({ ...draft, travelDays: draft.travelDays.filter((entry) => entry.id !== day.id) })} className="text-xs uppercase tracking-[0.2em] text-stone-400 hover:text-rose-200">Delete record</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "journal" ? (
            <div className="space-y-4">
              <button type="button" onClick={() => commit({ ...draft, journalEntries: [...draft.journalEntries, { id: newId(), year: "2026", huntName: "New entry", state: draft.state, photos: [], lessonsLearned: "" }] })} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200">Add journal entry</button>
              <div className="space-y-3">
                {draft.journalEntries.map((entry) => (
                  <div key={entry.id} className="grid gap-3 rounded-[24px] border border-white/10 bg-stone-900/80 p-4 md:grid-cols-2">
                    <Input value={entry.year} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, year: event.target.value }))} />
                    <Input value={entry.huntName} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, huntName: event.target.value }))} />
                    <Input value={entry.state} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, state: event.target.value }))} />
                    <Input value={entry.harvest ?? ""} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, harvest: event.target.value }))} placeholder="Harvest" />
                    <Input value={entry.gps ?? ""} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, gps: event.target.value }))} placeholder="GPS" />
                    <Input value={entry.weather ?? ""} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, weather: event.target.value }))} placeholder="Weather" />
                    <Input value={entry.packOut ?? ""} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, packOut: event.target.value }))} placeholder="Pack out" />
                    <Textarea className="md:col-span-2" rows={4} value={entry.lessonsLearned} onChange={(event) => updateJournalEntry(entry.id, (current) => ({ ...current, lessonsLearned: event.target.value }))} placeholder="Lessons learned" />
                    <div className="md:col-span-2 flex justify-end">
                      <button type="button" onClick={() => commit({ ...draft, journalEntries: draft.journalEntries.filter((item) => item.id !== entry.id) })} className="text-xs uppercase tracking-[0.2em] text-stone-400 hover:text-rose-200">Delete entry</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}