export type HuntRosterEntry = {
  region: string;
  hunt: string;
  season: string;
  status: string;
};

export type DashboardCard = {
  label: string;
  value: string;
  detail: string;
  percent: number;
  accent: string;
};

export type ScoutingArea = {
  name: string;
  rating: string;
  deerSpotted: string;
  access: string;
  glassing: string;
  note: string;
};

export type TimelineYear = {
  year: string;
  milestones: string[];
};

export type BoardColumn = {
  stage: string;
  hunts: string[];
};

export type PlannerConfig = {
  appName: string;
  appTagline: string;
  currentHunt: {
    title: string;
    region: string;
    season: string;
    startDate: string;
    endDate: string;
    readiness: number;
    daysRemaining: number;
    mission: string;
  };
  weather: {
    latitude: number;
    longitude: number;
    selectedDate: string;
    label: string;
  };
  tasks: string[];
  homeActions: { href: string; label: string }[];
  huntRoster: HuntRosterEntry[];
  dashboardCards: DashboardCard[];
  gearKit: {
    progress: number;
    missing: number;
    packName: string;
    model: string;
    status: string;
    weight: string;
    cost: string;
    notes: string;
    items: { name: string; status: string; detail: string; note: string }[];
  };
  timelineRoadmap: TimelineYear[];
  scoutingAreas: ScoutingArea[];
  planningBoard: BoardColumn[];
  budgetPlan: {
    goal: number;
    saved: number;
    remaining: number;
    projection: string;
    categories: { label: string; amount: number }[];
  };
  trainingPlan: {
    weekLabel: string;
    completed: number;
    goal: number;
    packHike: string;
    elevation: string;
    packWeight: string;
    sessions: { label: string; value: number }[];
  };
  shootingPlan: {
    rifle: string;
    caliber: string;
    zero: string;
    sessions: { label: string; value: string }[];
  };
  travelPlan: {
    flight: string;
    rental: string;
    airbnb: string;
    emergencyContacts: string[];
    packing: string[];
  };
  journalPreview: {
    year: string;
    title: string;
    photo: string;
    weather: string;
    rifle: string;
    ammo: string;
    notes: string;
    details: string[];
  };
  expeditionMode: {
    checklist: string[];
    summary: string;
  };
  afterHuntArchive: {
    headline: string;
    title: string;
    prompts: string[];
  };
};

export const defaultPlannerConfig: PlannerConfig = {
  appName: "Waypoint",
  appTagline: "Multi-hunt expedition planner",
  currentHunt: {
    title: "Wyoming Mule Deer Expedition",
    region: "Bighorn Basin",
    season: "October 12-18, 2028",
    startDate: "2028-10-12",
    endDate: "2028-10-18",
    readiness: 67,
    daysRemaining: 421,
    mission: "Mission ready",
  },
  weather: {
    latitude: 44.9681,
    longitude: -108.3757,
    selectedDate: new Date().toISOString().slice(0, 10),
    label: "Weather",
  },
  tasks: [
    "Save $200 this month",
    "Buy merino base layer",
    "Hike 6 miles",
    "Zero rifle after new scope",
    "Finish e-scouting Area 3",
    "Book Airbnb after draw",
  ],
  homeActions: [
    { href: "#planning", label: "Planning" },
    { href: "#training", label: "Training" },
    { href: "#gear", label: "Gear" },
    { href: "#scouting", label: "Scouting" },
    { href: "#travel", label: "Travel" },
    { href: "#budget", label: "Budget" },
  ],
  huntRoster: [
    { region: "Wyoming", hunt: "Mule Deer Expedition", season: "Oct 2028", status: "Current" },
    { region: "Colorado", hunt: "Elk Camp", season: "Sep 2028", status: "Research" },
    { region: "Idaho", hunt: "Antelope Run", season: "Aug 2028", status: "Applied" },
    { region: "New Mexico", hunt: "Coues Deer", season: "Dec 2028", status: "Preference points" },
  ],
  dashboardCards: [
    { label: "Gear", value: "82%", detail: "3 items missing", percent: 82, accent: "emerald" },
    { label: "Budget", value: "$1,720", detail: "of $2,300", percent: 75, accent: "amber" },
    { label: "Fitness", value: "Ready", detail: "8 mile hike completed", percent: 88, accent: "sky" },
    { label: "Shooting", value: "Zero confirmed", detail: "387 rounds", percent: 94, accent: "rose" },
    { label: "Scouting", value: "43 waypoints", detail: "18 glassing knobs", percent: 43, accent: "violet" },
    { label: "Travel", value: "Flights", detail: "Not booked", percent: 28, accent: "cyan" },
  ],
  gearKit: {
    progress: 82,
    missing: 3,
    packName: "Hunting Pack",
    model: "Mystery Ranch Metcalf",
    status: "Purchased",
    weight: "5.2 lbs",
    cost: "$449",
    notes: "Excellent for pack outs.",
    items: [
      { name: "Backpack", status: "Owned", detail: "Mystery Ranch Metcalf", note: "5.2 lbs, pack-out ready" },
      { name: "Boots", status: "Need pair", detail: "Break-in planned", note: "Order before summer hikes" },
      { name: "Base layer", status: "Need pair", detail: "Merino set", note: "One warm set and one spare" },
      { name: "Rain shell", status: "Owned", detail: "Lightweight shell", note: "Packable and quiet" },
    ],
  },
  timelineRoadmap: [
    { year: "2026", milestones: ["Buy boots", "Buy backpack", "Save first $1,000", "Preference points"] },
    { year: "2027", milestones: ["Buy clothing", "Physical training", "Research units"] },
    { year: "2028", milestones: ["Draw", "Book flights", "Book Airbnb", "Scout", "Pack", "Hunt"] },
  ],
  scoutingAreas: [
    {
      name: "Area 1",
      rating: "4.8",
      deerSpotted: "18 deer spotted",
      access: "Good access",
      glassing: "Morning glass",
      note: "North facing slope. Water at creek. Likely bedding.",
    },
    {
      name: "Area 2",
      rating: "4.4",
      deerSpotted: "11 deer spotted",
      access: "Steep approach",
      glassing: "Evening glass",
      note: "One big pocket of cover near the drainage cut.",
    },
    {
      name: "Area 3",
      rating: "4.1",
      deerSpotted: "9 deer spotted",
      access: "Long ridge walk",
      glassing: "Midday shade",
      note: "Worth a second pass once the thermals shift.",
    },
  ],
  planningBoard: [
    { stage: "Research", hunts: ["Unit scouting", "Weather windows", "Tag odds"] },
    { stage: "Applied", hunts: ["Preference points", "Application submitted"] },
    { stage: "Drawn", hunts: ["Permit confirmed", "Dates locked"] },
    { stage: "Booked", hunts: ["Flights", "Rental 4Runner", "Airbnb cabin"] },
    { stage: "Packed", hunts: ["Pack list", "Fuel plan", "Route offline"] },
    { stage: "Completed", hunts: ["Trip notes", "Harvest journal", "Lessons learned"] },
  ],
  budgetPlan: {
    goal: 2300,
    saved: 1720,
    remaining: 580,
    projection: "Save $200 monthly closes the gap in three months.",
    categories: [
      { label: "Flights", amount: 420 },
      { label: "Rental", amount: 310 },
      { label: "Airbnb", amount: 385 },
      { label: "Food", amount: 160 },
      { label: "Fuel", amount: 120 },
    ],
  },
  trainingPlan: {
    weekLabel: "This week",
    completed: 3,
    goal: 5,
    packHike: "7.2 miles",
    elevation: "1,620 ft",
    packWeight: "42 lbs",
    sessions: [
      { label: "Mon", value: 1 },
      { label: "Tue", value: 2 },
      { label: "Wed", value: 3 },
      { label: "Thu", value: 2 },
      { label: "Fri", value: 4 },
      { label: "Sat", value: 3 },
      { label: "Sun", value: 1 },
    ],
  },
  shootingPlan: {
    rifle: "Weatherby 307",
    caliber: "6.5 Creedmoor",
    zero: "100 yd confirmed",
    sessions: [
      { label: "Cold Bore", value: "1/1" },
      { label: "500 yd", value: "15/16 hits" },
      { label: "600 yd", value: "12 mph wind" },
    ],
  },
  travelPlan: {
    flight: "American",
    rental: "Toyota 4Runner",
    airbnb: "Cabin",
    emergencyContacts: ["Offline maps", "Primary contact", "Satellite messenger"],
    packing: ["Paper permits", "Portable charger", "Headlamp", "Water filter"],
  },
  journalPreview: {
    year: "2028",
    title: "Wyoming Mule Deer",
    photo: "182 yd",
    weather: "31 deg",
    rifle: "Weatherby 307",
    ammo: "147 gr ELD-M",
    notes: "North ridge, first light, steady wind.",
    details: ["GPS pin saved", "Pack out time: 2.8 hours", "Weight: 148 lbs"],
  },
  expeditionMode: {
    checklist: [
      "Weather",
      "Sunrise",
      "Sunset",
      "Offline maps",
      "Packing",
      "Daily checklist",
      "Waypoint notes",
      "Emergency contacts",
      "Harvest checklist",
    ],
    summary: "When the hunt starts, the app drops budget and training noise and keeps only field-critical tools.",
  },
  afterHuntArchive: {
    headline: "After the Hunt",
    title: "Western hunt complete",
    prompts: ["Did you harvest?", "Upload photos", "Write lessons learned", "Favorite glassing spot", "Would you hunt this unit again?"],
  },
};
