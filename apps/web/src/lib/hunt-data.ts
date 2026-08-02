import applicationCalendarData from "@/data/application-calendar.json";
import type { ReadinessCategory } from "@/lib/readiness";

export type HuntStatus = "Wishlist" | "Completed" | "Planning";

export type Hunt = {
  name: string;
  state: string;
  species: string;
  unit: string;
  season: string;
  applicationOpen: string;
  applicationClose: string;
  drawResults: string;
  tripDates: string;
  airbnb: string;
  flights: string;
  rentalVehicle: string;
  notes: string;
  status: HuntStatus;
};

export const featuredHunt: Hunt = {
  name: "Wyoming Mule Deer 2028",
  state: "Wyoming",
  species: "Mule Deer",
  unit: "Unit 53",
  season: "Archery",
  applicationOpen: "2027-01-01",
  applicationClose: "2027-04-01",
  drawResults: "2027-05-15",
  tripDates: "Oct 12 - Oct 24, 2028",
  airbnb: "Cody cabin reserved for 6 nights",
  flights: "Billings round-trip under watch",
  rentalVehicle: "4x4 truck shortlisted",
  notes: "Focus on north-facing benches and secondary water within 3 miles of camp.",
  status: "Planning",
};

export const quickStats = [
  { label: "Hunts tracked", value: "18", detail: "Unlimited multi-year planning" },
  { label: "Waypoints saved", value: "42", detail: "GPX ready for import/export" },
  { label: "Scouting hours", value: "86", detail: "Photo-backed terrain notes" },
  { label: "Recent weather", value: "54°F", detail: "Selected hunt area at dawn" },
];

export const countdowns = [
  { label: "Hunt starts", date: "2028-10-12" },
  { label: "Application opens", date: featuredHunt.applicationOpen },
  { label: "Application closes", date: featuredHunt.applicationClose },
  { label: "Draw results", date: featuredHunt.drawResults },
];

export const readinessCategories: ReadinessCategory[] = [
  { key: "budget", label: "Budget", weight: 25, progress: 72, note: "Savings plan is on pace." },
  { key: "gear", label: "Gear", weight: 25, progress: 64, note: "Major kit complete; optics pending." },
  { key: "fitness", label: "Fitness", weight: 20, progress: 58, note: "Pack hikes are trending up." },
  { key: "scouting", label: "Scouting", weight: 15, progress: 44, note: "Need more terrain review." },
  { key: "travel", label: "Travel", weight: 10, progress: 81, note: "Flights and vehicle plan are set." },
  { key: "licenses", label: "Licenses", weight: 5, progress: 91, note: "Application deadlines tracked." },
];

export const readinessHighlights = [
  "Weakest category: scouting",
  "Next milestone: finish pack hike block",
  "Best lever: keep monthly savings above target",
];

export const budgetBreakdown = [
  { label: "Savings goal", amount: 4200 },
  { label: "Current savings", amount: 2865 },
  { label: "Flights", amount: 540 },
  { label: "Rental", amount: 620 },
  { label: "Airbnb", amount: 840 },
  { label: "Fuel", amount: 280 },
  { label: "Food", amount: 430 },
  { label: "Miscellaneous", amount: 380 },
];

export const budgetTags = ["Preference points", "Tag fees", "License cost", "Trip funds", "Emergency reserve"];

export const gearCategories = [
  { label: "Optics", owned: 4, total: 6 },
  { label: "Weapons", owned: 2, total: 3 },
  { label: "Camping", owned: 8, total: 10 },
  { label: "Cooking", owned: 5, total: 7 },
  { label: "Navigation", owned: 3, total: 4 },
  { label: "Safety", owned: 4, total: 4 },
  { label: "Clothing", owned: 12, total: 16 },
  { label: "Footwear", owned: 3, total: 4 },
  { label: "Pack", owned: 2, total: 3 },
  { label: "Kill kit", owned: 6, total: 7 },
  { label: "Electronics", owned: 4, total: 6 },
  { label: "Vehicle", owned: 2, total: 4 },
];

export const trainingBlocks = [
  { label: "Pack hikes", detail: "8 miles · 40 lb pack · 1500 ft gain", score: 78 },
  { label: "Strength", detail: "3 sessions this week", score: 66 },
  { label: "Cardio", detail: "Zone 2 and intervals", score: 73 },
  { label: "Elevation climbed", detail: "7,420 ft this month", score: 61 },
];

export const recentNotes = [
  {
    title: "Bench north of the basin",
    body: "Two fresh beds and one old trail crossing within glassing range.",
    stamp: "2 days ago",
  },
  {
    title: "Parking backup",
    body: "Alternate turnout marked in case county road is muddy after rain.",
    stamp: "4 days ago",
  },
  {
    title: "Water source check",
    body: "Creek still running in late season; add route alternative if it dries up.",
    stamp: "6 days ago",
  },
];

export const weatherSnapshot = {
  condition: "Clear and cold",
  temperature: "54°F",
  wind: "8 mph NW",
  highLow: "68° / 41°",
  sunrise: "6:17 AM",
  sunset: "8:44 PM",
};

export const travelPlan = [
  "Flight to Cody on standby",
  "4x4 rental with cargo space",
  "Cabin check-in at 3 PM",
  "Return drive with cooler and meat bags",
];

export const harvestJournalPreview = [
  {
    species: "Mule Deer",
    date: "2027-11-06",
    location: "Wyoming BLM ridge",
    notes: "Steady wind, clean quartering shot, 183-yard confirmation.",
  },
  {
    species: "Pronghorn",
    date: "2028-08-19",
    location: "South Dakota grassland",
    notes: "Fast recovery, meat yield logged for freezer planning.",
  },
];

export const applicationCalendar = applicationCalendarData;

export const reportTemplates = [
  "Packing list",
  "Gear list",
  "Travel itinerary",
  "Budget summary",
  "Trip checklist",
  "Emergency information",
  "Harvest report",
];

export const quickLinks = [
  "Add hunt",
  "Track gear",
  "Log workout",
  "Save waypoint",
  "Review budget",
  "Export PDF",
];