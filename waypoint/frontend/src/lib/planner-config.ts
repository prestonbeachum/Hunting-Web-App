export type HuntSpecies = "Mule Deer" | "Elk" | "Pronghorn" | "Bear" | "Moose" | "Other";

export type TravelMode = "Driving" | "Flying";

export type Accommodation = "Airbnb" | "Hotel" | "Campground" | "Tent" | "Cabin";

export type HuntSetup = {
  tripLengthDays: number | null;
  hunters: number | null;
  travelMode: TravelMode | "";
  accommodation: Accommodation | "";
  rentalVehicleNeeded: boolean | null;
  dailyFoodAllowance: number | null;
  fuelPricePerGallon: number | null;
  drivingMiles: number | null;
  averageMpg: number | null;
  flightCostPerHunter: number | null;
  rentalDailyRate: number | null;
  lodgingNightlyRate: number | null;
  tagCost: number | null;
};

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
  kind: string;
  title: string;
  cost: number | null;
  checkIn: string;
  checkOut: string;
  confirmationNumber: string;
  notes: string;
  stops: string[];
};

export type PlanningItemType = "Research" | "Reservation" | "Decision" | "Reminder" | "Application" | "Task" | "Waypoint Review";

export type PlanningItemStatus = "Open" | "In Progress" | "Done";

export type PlanningItem = {
  id: string;
  type: PlanningItemType;
  title: string;
  status: PlanningItemStatus;
  priority: string;
  notes: string;
  dueDate: string;
  links: string[];
  optionsConsidered: string[];
  decision: string;
  confirmationNumber: string;
  checkIn: string;
  checkOut: string;
  cost: number | null;
  state: string;
  species: string;
  openDate: string;
  deadline: string;
  result: string;
  waypoint: string;
};

export type PrepTask = {
  id: string;
  title: string;
  phase: string;
  dueDate: string;
  complete: boolean;
  generated: boolean;
  notes?: string;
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
  prepTasks: PrepTask[];
  planningItems: PlanningItem[];
  setup: HuntSetup;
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

export type PrepRoadmapSection = {
  year: string;
  items: PrepTask[];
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
export const planningItemTypes: PlanningItemType[] = ["Research", "Reservation", "Decision", "Reminder", "Application", "Task", "Waypoint Review"];
export const planningItemStatuses: PlanningItemStatus[] = ["Open", "In Progress", "Done"];

export function createEmptySetup(): HuntSetup {
  return {
    tripLengthDays: null,
    hunters: null,
    travelMode: "",
    accommodation: "",
    rentalVehicleNeeded: null,
    dailyFoodAllowance: null,
    fuelPricePerGallon: null,
    drivingMiles: null,
    averageMpg: null,
    flightCostPerHunter: null,
    rentalDailyRate: null,
    lodgingNightlyRate: null,
    tagCost: null,
  };
}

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
  const breakdown = buildBudgetBreakdown(project);

  if (breakdown.length === 0) return 0;

  const complete = breakdown.filter((line) => line.amount !== null).length;

  return Math.max(0, Math.min(100, Math.round((complete / breakdown.length) * 100)));
}

export function calculateTravelProgress(project: HuntProject) {
  if (project.travelDays.length === 0) return 0;
  const completedStops = project.travelDays.reduce((sum, day) => sum + [day.kind, day.title, day.checkIn, day.checkOut, day.confirmationNumber, day.cost, day.notes].filter((value) => value !== "" && value !== null).length, 0);
  return Math.max(0, Math.min(100, Math.round((completedStops / (project.travelDays.length * 7)) * 100)));
}

export function calculateScoutingProgress(project: HuntProject) {
  if (project.scoutingAreas.length === 0) return 0;
  const completeFields = project.scoutingAreas.reduce((sum, area) => {
    const fields = [area.coordinates, area.elevation, area.windNotes, area.animalNotes, area.accessNotes, area.water, area.distance, area.difficulty];
    return sum + fields.filter(Boolean).length;
  }, 0);

  return Math.max(0, Math.min(100, Math.round((completeFields / (project.scoutingAreas.length * 8)) * 100)));
}

export function calculatePreparationProgress(project: HuntProject) {
  if (project.prepTasks.length === 0) return 0;

  const completed = project.prepTasks.filter((task) => task.complete).length;
  return Math.max(0, Math.min(100, Math.round((completed / project.prepTasks.length) * 100)));
}

export function calculateMissionReady(project: HuntProject) {
  const gear = calculateGearProgress(project);
  const budget = calculateBudgetProgress(project);
  const travel = calculateTravelProgress(project);
  const scouting = calculateScoutingProgress(project);
  const preparation = calculatePreparationProgress(project);
  const fitness = project.fitnessProgress;
  const shooting = project.shootingProgress;
  const applications = project.applicationsComplete;

  return Math.round((gear + budget + travel + scouting + preparation + fitness + shooting + applications) / 8);
}

export type BudgetBreakdownLine = {
  label: string;
  amount: number | null;
  formula: string;
  source: string;
  inputs: string[];
};

function hasNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value);
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toString() : value.toFixed(2).replace(/\.0+$/, "");
}

export function buildBudgetBreakdown(project: HuntProject) {
  const setup = project.setup ?? createEmptySetup();
  const hunters = hasNumber(setup.hunters) ? setup.hunters : null;
  const tripLengthDays = hasNumber(setup.tripLengthDays) ? setup.tripLengthDays : null;
  const foodAllowance = hasNumber(setup.dailyFoodAllowance) ? setup.dailyFoodAllowance : null;
  const fuelPrice = hasNumber(setup.fuelPricePerGallon) ? setup.fuelPricePerGallon : null;
  const averageMpg = hasNumber(setup.averageMpg) ? setup.averageMpg : null;
  const drivingMiles = hasNumber(setup.drivingMiles) ? setup.drivingMiles : null;
  const rentalDailyRate = hasNumber(setup.rentalDailyRate) ? setup.rentalDailyRate : null;
  const lodgingNightlyRate = hasNumber(setup.lodgingNightlyRate) ? setup.lodgingNightlyRate : null;
  const flightCostPerHunter = hasNumber(setup.flightCostPerHunter) ? setup.flightCostPerHunter : null;
  const gearCost = project.gearCategories.reduce((sum, category) => sum + category.items.reduce((itemSum, item) => itemSum + (Number(item.cost?.replace(/[^0-9.]/g, "")) || 0), 0), 0);
  const travelCostForKind = (kind: string) => project.travelDays.filter((entry) => entry.kind === kind && hasNumber(entry.cost)).reduce((sum, entry) => sum + (entry.cost ?? 0), 0);
  const travelEntriesForKind = (kind: string) => project.travelDays.filter((entry) => entry.kind === kind && hasNumber(entry.cost));

  const buildLine = (
    label: string,
    amount: number | null,
    formula: string,
    source: string,
    inputs: string[],
  ): BudgetBreakdownLine => ({ label, amount, formula, source, inputs });

  const foodAmount = hunters !== null && tripLengthDays !== null && foodAllowance !== null
    ? hunters * tripLengthDays * foodAllowance
    : null;

  const fuelAmount = drivingMiles !== null && averageMpg !== null && fuelPrice !== null && averageMpg > 0
    ? (drivingMiles / averageMpg) * fuelPrice
    : null;

  const lodgingNights = tripLengthDays !== null ? Math.max(0, tripLengthDays - 1) : null;
  const lodgingAmount = lodgingNights !== null && lodgingNightlyRate !== null ? lodgingNights * lodgingNightlyRate : null;
  const flightsAmount = hunters !== null && flightCostPerHunter !== null && setup.travelMode === "Flying"
    ? hunters * flightCostPerHunter
    : null;
  const rentalAmount = tripLengthDays !== null && rentalDailyRate !== null && setup.rentalVehicleNeeded === true
    ? tripLengthDays * rentalDailyRate
    : null;
  const tagAmount = hasNumber(setup.tagCost) ? setup.tagCost : null;

  const flightEntries = travelEntriesForKind("Flight");
  const rentalEntries = travelEntriesForKind("Rental");
  const lodgingEntries = project.travelDays.filter((entry) => ["Hotel", "Airbnb", "Campground"].includes(entry.kind) && hasNumber(entry.cost));

  return [
    buildLine(
      "Equipment",
      gearCost,
      `${project.gearCategories.reduce((count, category) => count + category.items.length, 0)} gear items with entered costs`,
      "Gear",
      project.gearCategories.flatMap((category) => category.items.map((item) => `${category.name}: ${item.name} ${item.cost ?? "no cost entered"}`)),
    ),
    buildLine(
      "Flights",
      flightEntries.length > 0 ? travelCostForKind("Flight") : flightsAmount,
      flightEntries.length > 0
        ? `${flightEntries.length} flight reservation${flightEntries.length === 1 ? "" : "s"} with entered costs`
        : flightCostPerHunter !== null && hunters !== null
          ? `${formatNumber(hunters)} hunters × $${formatNumber(flightCostPerHunter)} per hunter`
          : "Enter flight reservation cost or hunt setup flight data",
      flightEntries.length > 0 ? "Travel" : "Hunt Setup",
      flightEntries.length > 0
        ? flightEntries.map((entry) => `${entry.title}: ${entry.cost === null ? "no cost entered" : `$${formatNumber(entry.cost)}`}`)
        : [setup.travelMode || "travel mode not set", flightCostPerHunter !== null ? `flight cost per hunter $${formatNumber(flightCostPerHunter)}` : "flight cost missing"],
    ),
    buildLine(
      "Rental",
      rentalEntries.length > 0 ? travelCostForKind("Rental") : rentalAmount,
      rentalEntries.length > 0
        ? `${rentalEntries.length} rental reservation${rentalEntries.length === 1 ? "" : "s"} with entered costs`
        : rentalDailyRate !== null && tripLengthDays !== null
          ? `${formatNumber(tripLengthDays)} days × $${formatNumber(rentalDailyRate)} per day`
          : "Enter rental reservation cost or setup data",
      rentalEntries.length > 0 ? "Travel" : "Hunt Setup",
      rentalEntries.length > 0
        ? rentalEntries.map((entry) => `${entry.title}: ${entry.cost === null ? "no cost entered" : `$${formatNumber(entry.cost)}`}`)
        : [setup.rentalVehicleNeeded === null ? "rental vehicle not answered" : setup.rentalVehicleNeeded ? "rental vehicle needed" : "no rental vehicle needed"],
    ),
    buildLine(
      "Fuel",
      fuelAmount,
      drivingMiles !== null && averageMpg !== null && fuelPrice !== null
        ? `${formatNumber(drivingMiles)} miles ÷ ${formatNumber(averageMpg)} mpg × $${formatNumber(fuelPrice)}`
        : "Enter distance, mpg, and fuel price",
      "Hunt Setup",
      [drivingMiles !== null ? `${formatNumber(drivingMiles)} driving miles` : "driving miles missing", averageMpg !== null ? `${formatNumber(averageMpg)} mpg` : "mpg missing"],
    ),
    buildLine(
      "Food",
      foodAmount,
      hunters !== null && tripLengthDays !== null && foodAllowance !== null
        ? `${formatNumber(tripLengthDays)} days × ${formatNumber(hunters)} hunters × $${formatNumber(foodAllowance)} per day`
        : "Enter trip length, hunters, and food allowance",
      "Hunt Setup",
      [setup.tripLengthDays !== null ? `${formatNumber(setup.tripLengthDays)} trip days` : "trip length missing", setup.hunters !== null ? `${formatNumber(setup.hunters)} hunters` : "hunter count missing"],
    ),
    buildLine(
      "Lodging",
      lodgingEntries.length > 0 ? travelCostForKind("Hotel") + travelCostForKind("Airbnb") + travelCostForKind("Campground") : lodgingAmount,
      lodgingEntries.length > 0
        ? `${lodgingEntries.length} lodging reservation${lodgingEntries.length === 1 ? "" : "s"} with entered costs`
        : lodgingNights !== null && lodgingNightlyRate !== null
          ? `${formatNumber(lodgingNights)} nights × $${formatNumber(lodgingNightlyRate)} per night`
          : "Enter lodging reservation cost or nightly rate",
      lodgingEntries.length > 0 ? "Travel" : "Hunt Setup",
      lodgingEntries.length > 0
        ? lodgingEntries.map((entry) => `${entry.title}: ${entry.cost === null ? "no cost entered" : `$${formatNumber(entry.cost)}`}`)
        : [setup.accommodation || "accommodation not set"],
    ),
    buildLine(
      "Tag",
      tagAmount,
      hasNumber(setup.tagCost) ? "Entered by user in Hunt Setup" : "Enter tag cost",
      "Hunt Setup",
      [project.species, project.state || "state not set"],
    ),
  ];
}

function parseDate(value: string) {
  return value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

const prepTemplates = [
  {
    phase: "24 Months Out",
    offsetMonths: 24,
    items: ["Research western states", "Begin savings account", "Start physical training", "Research preference points"],
  },
  {
    phase: "18 Months Out",
    offsetMonths: 18,
    items: ["Buy boots", "Buy backpack", "Join OnX", "Research units"],
  },
  {
    phase: "12 Months Out",
    offsetMonths: 12,
    items: ["Finalize hunt state", "Research draw odds", "Purchase remaining gear", "Increase hiking mileage"],
  },
  {
    phase: "9 Months Out",
    offsetMonths: 9,
    items: ["Apply for tags", "Continue scouting", "Confirm vacation availability"],
  },
  {
    phase: "6 Months Out",
    offsetMonths: 6,
    items: ["Book flights after draw", "Reserve Airbnb", "Increase pack weight", "Practice shooting monthly"],
  },
  {
    phase: "3 Months Out",
    offsetMonths: 3,
    items: ["Verify rifle zero", "Download offline maps", "Meal planning", "Finalize gear"],
  },
  {
    phase: "1 Month Out",
    offsetMonths: 1,
    items: ["Print licenses", "Charge electronics", "Replace batteries", "Purchase groceries", "Confirm travel itinerary"],
  },
  {
    phase: "1 Week Out",
    offsetMonths: 0,
    offsetDays: -7,
    items: ["Pack vehicle", "Check weather", "Download maps", "Call hunting partner", "Freeze water bottles"],
  },
  {
    phase: "During Hunt",
    offsetMonths: 0,
    offsetDays: 0,
    items: ["Morning checklist", "Evening checklist", "Hydration reminder", "Waypoint notes", "Journal entries", "Harvest checklist"],
  },
  {
    phase: "After Hunt",
    offsetMonths: 0,
    offsetDays: 7,
    items: ["Process meat", "Upload photos", "Write lessons learned", "Archive hunt", "Rate hunt unit", "Store harvested animal details"],
  },
] as const;

function buildContextPreparationTasks(project: HuntProject, huntStart: Date, huntEnd: Date) {
  const contextTasks: Array<{ phase: string; dueDate: Date; title: string }> = [];

  if (project.transportation === "Flying") {
    contextTasks.push(
      { phase: "Travel Setup", dueDate: addMonths(huntStart, -1), title: "Buy TSA rifle case" },
      { phase: "Travel Setup", dueDate: addMonths(huntStart, -1), title: "Review airline firearm policy" },
      { phase: "After Hunt", dueDate: addDays(huntEnd, 1), title: "Plan meat transport" },
      { phase: "After Hunt", dueDate: addDays(huntEnd, 1), title: "Purchase cooler before return" },
    );
  }

  if (project.accommodation === "Tent" || project.accommodation === "Campground") {
    contextTasks.push(
      { phase: "Camp Setup", dueDate: addMonths(huntStart, -3), title: "Pack tent and sleep system" },
      { phase: "Camp Setup", dueDate: addMonths(huntStart, -3), title: "Add water filter and camp fuel" },
      { phase: "Camp Setup", dueDate: addMonths(huntStart, -3), title: "Review bear-proof food storage" },
    );
  }

  if (project.accommodation === "Airbnb" || project.accommodation === "Hotel") {
    contextTasks.push(
      { phase: "Lodging Setup", dueDate: addMonths(huntStart, -2), title: "Book lodging and confirm check-in" },
      { phase: "Lodging Setup", dueDate: addMonths(huntStart, -2), title: "Plan grocery stop and daily commute" },
      { phase: "Lodging Setup", dueDate: addMonths(huntStart, -2), title: "Confirm laundry availability" },
    );
  }

  if (project.species === "Elk") {
    contextTasks.push(
      { phase: "Species Prep", dueDate: addMonths(huntStart, -6), title: "Increase pack weight and cardio" },
      { phase: "Species Prep", dueDate: addMonths(huntStart, -3), title: "Plan meat hauling strategy" },
    );
  }

  if (project.species === "Mule Deer") {
    contextTasks.push(
      { phase: "Species Prep", dueDate: addMonths(huntStart, -6), title: "Focus on glassing and spot-and-stalk drills" },
      { phase: "Species Prep", dueDate: addMonths(huntStart, -3), title: "Plan moderate pack-out expectations" },
    );
  }

  return contextTasks;
}

export function generatePreparationTasks(project: HuntProject) {
  if (!project.startDate) {
    return [] as PrepTask[];
  }

  const huntStart = parseDate(project.startDate);
  const huntEnd = project.endDate ? parseDate(project.endDate) : huntStart;

  const baseTasks = prepTemplates.flatMap((template) => {
    const anchor = template.phase === "During Hunt" ? huntStart : template.phase === "After Hunt" ? huntEnd : addMonths(huntStart, -template.offsetMonths);
    const dueDate = template.phase === "1 Week Out" ? addDays(huntStart, -7) : template.phase === "After Hunt" ? addDays(huntEnd, 7) : anchor;

    return template.items.map((title, index) => ({
      id: `${template.phase.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index}`,
      title,
      phase: template.phase,
      dueDate: toDateKey(dueDate),
      complete: false,
      generated: true,
      notes: "",
    }));
  });

  const contextTasks = buildContextPreparationTasks(project, huntStart, huntEnd).map((task, index) => ({
    id: `context-${task.phase.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index}`,
    title: task.title,
    phase: task.phase,
    dueDate: toDateKey(task.dueDate),
    complete: false,
    generated: true,
    notes: "",
  }));

  return [...baseTasks, ...contextTasks];
}

export function groupPreparationTasksByYear(tasks: PrepTask[]) {
  const groups = new Map<string, PrepTask[]>();

  tasks
    .slice()
    .sort((left, right) => parseDate(left.dueDate).getTime() - parseDate(right.dueDate).getTime())
    .forEach((task) => {
      const year = parseDate(task.dueDate).getFullYear().toString();
      const existing = groups.get(year) ?? [];
      groups.set(year, [...existing, task]);
    });

  return Array.from(groups.entries())
    .map(([year, items]) => ({ year, items }))
    .sort((left, right) => Number(left.year) - Number(right.year));
}

export function summarizePreparation(project: HuntProject, current = new Date()) {
  const tasks = project.prepTasks.slice().sort((left, right) => parseDate(left.dueDate).getTime() - parseDate(right.dueDate).getTime());
  const incomplete = tasks.filter((task) => !task.complete);
  const overdue = incomplete.filter((task) => parseDate(task.dueDate).getTime() < current.getTime());
  const dueThisMonth = incomplete.filter((task) => {
    const due = parseDate(task.dueDate);
    return due.getFullYear() === current.getFullYear() && due.getMonth() === current.getMonth();
  });
  const next = incomplete[0] ?? null;

  return {
    daysAway: project.startDate ? Math.max(0, Math.ceil((parseDate(project.startDate).getTime() - current.getTime()) / (1000 * 60 * 60 * 24))) : 0,
    overdue,
    dueThisMonth,
    next,
    totalIncomplete: incomplete.length,
  };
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
    prepTasks: [],
    planningItems: [],
    setup: createEmptySetup(),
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