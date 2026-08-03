export type HuntSpecies = "Mule Deer" | "Elk" | "Pronghorn" | "Bear" | "Moose" | "Other";

export type TravelMode = "Driving" | "Flying";

export type Accommodation = "Airbnb" | "Hotel" | "Campground" | "Tent" | "Cabin";

export type HuntGearItem = {
  id: string;
  name: string;
  status: string;
  weight?: string;
  cost?: string;
  notes?: string;
  owned: boolean;
};

export type GearCategory = {
  id: string;
  name: string;
  items: HuntGearItem[];
};

export type ScoutingArea = {
  id: string;
  name: string;
  coordinates?: string;
  elevation?: string;
  photos?: string[];
  windNotes?: string;
  animalNotes?: string;
  accessNotes?: string;
  water?: string;
  distance?: string;
  difficulty?: string;
  waypoints?: string[];
};

export type BudgetLine = {
  id: string;
  label: string;
  expected: number;
  actual: number;
  paid: number;
  split: string;
};

export type TravelDay = {
  id: string;
  label: string;
  stops: string[];
};

export type JournalEntry = {
  id: string;
  year: string;
  huntName: string;
  state: string;
  photos: string[];
  lessonsLearned: string;
  harvest?: string;
  gps?: string;
  weather?: string;
  packOut?: string;
};

export type HuntProject = {
  id: string;
  name: string;
  species: HuntSpecies;
  state: string;
  region: string;
  unit?: string;
  startDate: string;
  endDate: string;
  huntingPartners: string[];
  transportation: TravelMode;
  accommodation: Accommodation;
  missionStatus: string;
  gearCategories: GearCategory[];
  scoutingAreas: ScoutingArea[];
  budgetLines: BudgetLine[];
  travelDays: TravelDay[];
  journalEntries: JournalEntry[];
  tasks: string[];
  fitnessProgress: number;
  shootingProgress: number;
  applicationsComplete: number;
  weather: {
    latitude: number;
    longitude: number;
    selectedDate: string;
  };
};

export type PlannerWorkspace = {
  appName: string;
  appTagline: string;
  activeHuntId: string | null;
  hunts: HuntProject[];
};

export type HuntSummary = {
  id: string;
  name: string;
  species: HuntSpecies;
  state: string;
  region: string;
  startDate: string;
  endDate: string;
};

export type MissionMetric = {
  label: string;
  progress: number;
  detail: string;
};

export const emptyWorkspace: PlannerWorkspace = {
  appName: "Waypoint",
  appTagline: "Operating system for western hunt planning",
  activeHuntId: null,
  hunts: [],
};

export const speciesOptions: HuntSpecies[] = ["Mule Deer", "Elk", "Pronghorn", "Bear", "Moose", "Other"];
export const transportationOptions: TravelMode[] = ["Driving", "Flying"];
export const accommodationOptions: Accommodation[] = ["Airbnb", "Hotel", "Campground", "Tent", "Cabin"];

function sumOwned(items: HuntGearItem[]) {
  return items.filter((item) => item.owned).length;
}

export function calculateGearProgress(project: HuntProject) {
  const total = project.gearCategories.reduce((count, category) => count + category.items.length, 0);
  if (total === 0) return 0;

  const owned = project.gearCategories.reduce((count, category) => count + sumOwned(category.items), 0);
  return Math.round((owned / total) * 100);
}

export function calculateBudgetProgress(project: HuntProject) {
  const totalExpected = project.budgetLines.reduce((sum, line) => sum + line.expected, 0);
  const totalActual = project.budgetLines.reduce((sum, line) => sum + line.actual, 0);

  if (totalExpected === 0) return 0;

  return Math.max(0, Math.min(100, Math.round((totalActual / totalExpected) * 100)));
}

export function calculateTravelProgress(project: HuntProject) {
  if (project.travelDays.length === 0) return 0;
  const completedStops = project.travelDays.reduce((sum, day) => sum + day.stops.length, 0);
  return Math.max(0, Math.min(100, Math.round((completedStops / (project.travelDays.length * 4)) * 100)));
}

export function calculateScoutingProgress(project: HuntProject) {
  if (project.scoutingAreas.length === 0) return 0;
  const completeFields = project.scoutingAreas.reduce((sum, area) => {
    const fields = [area.coordinates, area.elevation, area.windNotes, area.animalNotes, area.accessNotes, area.water, area.distance, area.difficulty];
    return sum + fields.filter(Boolean).length;
  }, 0);

  return Math.max(0, Math.min(100, Math.round((completeFields / (project.scoutingAreas.length * 8)) * 100)));
}

export function calculateMissionReady(project: HuntProject) {
  const gear = calculateGearProgress(project);
  const budget = calculateBudgetProgress(project);
  const travel = calculateTravelProgress(project);
  const scouting = calculateScoutingProgress(project);
  const fitness = project.fitnessProgress;
  const shooting = project.shootingProgress;
  const applications = project.applicationsComplete;

  return Math.round((gear + budget + travel + scouting + fitness + shooting + applications) / 7);
}

export function toHuntSummary(project: HuntProject): HuntSummary {
  return {
    id: project.id,
    name: project.name,
    species: project.species,
    state: project.state,
    region: project.region,
    startDate: project.startDate,
    endDate: project.endDate,
  };
}

export function createEmptyHunt(id: string): HuntProject {
  return {
    id,
    name: "New hunt",
    species: "Other",
    state: "",
    region: "",
    unit: "",
    startDate: "",
    endDate: "",
    huntingPartners: [],
    transportation: "Driving",
    accommodation: "Campground",
    missionStatus: "Planning",
    gearCategories: [],
    scoutingAreas: [],
    budgetLines: [],
    travelDays: [],
    journalEntries: [],
    tasks: [],
    fitnessProgress: 0,
    shootingProgress: 0,
    applicationsComplete: 0,
    weather: {
      latitude: 0,
      longitude: 0,
      selectedDate: "",
    },
  };
}