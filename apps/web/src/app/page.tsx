"use client";

import Link from "next/link";
import { usePlannerConfig } from "@/components/planner-provider";
import { WeatherPanel } from "@/components/weather-panel";
import { formatDate, progressToWidth } from "@/lib/readiness";

const sectionClass = "rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/25";

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="max-w-3xl space-y-2">
      <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight text-stone-50 sm:text-3xl">{title}</h2>
      <p className="text-sm text-stone-400 sm:text-base">{description}</p>
    </div>
  );
}

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-gradient-to-r from-amber-300 via-lime-200 to-emerald-400" style={{ width: progressToWidth(percent) }} />
    </div>
  );
}

export default function Home() {
  const { config, setConfig } = usePlannerConfig();

  const {
    appName,
    appTagline,
    currentHunt,
    weather,
    tasks,
    homeActions,
    huntRoster,
    dashboardCards,
    gearKit,
    timelineRoadmap,
    scoutingAreas,
    planningBoard,
    budgetPlan,
    trainingPlan,
    shootingPlan,
    travelPlan,
    journalPreview,
    expeditionMode,
    afterHuntArchive,
  } = config;

  const handleWeatherDateChange = (value: string) => {
    setConfig((current) => ({
      ...current,
      weather: {
        ...current.weather,
        selectedDate: value,
      },
    }));
  };

  return (
    <main className="flex flex-col gap-8 pb-8">
      <section className="relative overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(180deg,rgba(8,17,13,0.72),rgba(9,15,12,0.94))] p-6 shadow-2xl shadow-black/25 lg:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(201,157,66,0.14),transparent_30%),radial-gradient(circle_at_20%_20%,rgba(73,111,94,0.2),transparent_35%)]" />
        <div className="relative grid gap-6 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.28em] text-amber-200/80">{appName}</p>
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">
                {currentHunt.title}
              </h1>
              <p className="max-w-2xl text-base text-stone-300 sm:text-lg">
                {appTagline} - {currentHunt.region} - {formatDate(currentHunt.startDate)} to {formatDate(currentHunt.endDate)}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div className="space-y-3">
                <div className="flex items-end justify-between gap-4 text-sm text-stone-400">
                  <span>{currentHunt.mission}</span>
                  <span>{currentHunt.daysRemaining} days remaining</span>
                </div>
                <ProgressBar percent={currentHunt.readiness} />
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-semibold text-stone-50 sm:text-6xl">{currentHunt.readiness}%</span>
                  <span className="text-sm uppercase tracking-[0.24em] text-stone-400">mission ready</span>
                </div>
              </div>

              <WeatherPanel
                label={weather.label}
                latitude={weather.latitude}
                longitude={weather.longitude}
                selectedDate={weather.selectedDate}
                onDateChange={handleWeatherDateChange}
              />
            </div>

            <div className="rounded-[26px] border border-white/10 bg-stone-950/70 p-4">
              <p className="text-xs uppercase tracking-[0.26em] text-stone-400">Today&apos;s tasks</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {tasks.map((task) => (
                  <div key={task} className="rounded-2xl border border-white/10 bg-stone-900/80 px-4 py-3 text-sm text-stone-200">
                    <span className="mr-2 text-emerald-300">✓</span>
                    {task}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {homeActions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 transition hover:border-amber-400/30 hover:bg-amber-400/10 hover:text-white"
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(23,35,29,0.88),rgba(7,13,10,0.98))] p-4">
            <svg
              viewBox="0 0 640 520"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#20403a" />
                  <stop offset="50%" stopColor="#12231d" />
                  <stop offset="100%" stopColor="#08110d" />
                </linearGradient>
                <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffd98a" />
                  <stop offset="100%" stopColor="#c99d42" />
                </linearGradient>
              </defs>
              <rect width="640" height="520" fill="url(#sky)" />
              <circle cx="500" cy="120" r="66" fill="url(#sun)" opacity="0.18" />
              <path d="M0 340 L90 290 L150 332 L235 255 L320 320 L420 225 L510 300 L640 245 L640 520 L0 520 Z" fill="#1a3128" />
              <path d="M0 390 L100 330 L180 375 L270 300 L350 358 L470 286 L560 360 L640 310 L640 520 L0 520 Z" fill="#13241d" />
              <path d="M0 445 L120 390 L210 430 L305 362 L380 415 L490 346 L580 410 L640 380 L640 520 L0 520 Z" fill="#0d1713" />
              <path d="M0 260 C120 220 220 210 320 232 C420 254 520 236 640 190 L640 0 L0 0 Z" fill="rgba(255,255,255,0.03)" />
            </svg>

            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-center justify-between gap-3">
                <div className="rounded-full border border-white/10 bg-stone-950/70 px-3 py-1 text-xs uppercase tracking-[0.22em] text-stone-300">
                  Mountain window
                </div>
                <div className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-amber-100">
                  {currentHunt.daysRemaining} days remaining
                </div>
              </div>

              <div className="flex justify-center py-10">
                <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-stone-950/80 p-4 shadow-2xl shadow-black/40">
                  <div
                    className="absolute inset-3 rounded-full"
                    style={{
                      background: `conic-gradient(#d8b15e 0 ${currentHunt.readiness}%, rgba(255,255,255,0.08) ${currentHunt.readiness}% 100%)`,
                    }}
                  />
                  <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-white/10 bg-stone-950/95 text-center">
                    <p className="text-5xl font-semibold text-stone-50">{currentHunt.readiness}%</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.28em] text-stone-400">{currentHunt.mission}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 rounded-[26px] border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-200 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Current hunt</p>
                  <p className="mt-1 font-semibold text-stone-50">{currentHunt.title}</p>
                  <p className="text-stone-400">{currentHunt.region}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Forecast</p>
                  <p className="mt-1 font-semibold text-stone-50">Real weather for the selected calendar day</p>
                  <p className="text-stone-400">{weather.label} - {weather.selectedDate}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Active hunts"
            title="One dashboard, many expeditions"
            description="The home screen stays anchored to the current hunt, but the rest of the roster is always visible so the app never feels tied to one state or one season."
          />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {huntRoster.map((hunt) => (
            <article key={`${hunt.region}-${hunt.hunt}`} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{hunt.region}</p>
                  <p className="mt-2 text-lg font-semibold text-stone-50">{hunt.hunt}</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-stone-300">{hunt.status}</span>
              </div>
              <p className="mt-4 text-sm text-stone-400">{hunt.season}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="planning" className={sectionClass}>
        <SectionHeading
          eyebrow="Dashboard"
          title="The cards that make the homepage useful"
          description="Instead of a regulations page, the dashboard shows what is moving, what is missing, and what needs attention this week."
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dashboardCards.map((card) => (
            <article key={card.label} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{card.label}</p>
                  <p className="mt-3 text-2xl font-semibold text-stone-50">{card.value}</p>
                  <p className="mt-1 text-sm text-stone-400">{card.detail}</p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${
                  card.accent === "emerald"
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
                    : card.accent === "amber"
                      ? "border-amber-400/20 bg-amber-400/10 text-amber-100"
                      : card.accent === "sky"
                        ? "border-sky-400/20 bg-sky-400/10 text-sky-100"
                        : card.accent === "rose"
                          ? "border-rose-400/20 bg-rose-400/10 text-rose-100"
                          : card.accent === "violet"
                            ? "border-violet-400/20 bg-violet-400/10 text-violet-100"
                            : "border-cyan-400/20 bg-cyan-400/10 text-cyan-100"
                }`}>{card.percent}%</span>
              </div>
              <div className="mt-4">
                <ProgressBar percent={card.percent} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="gear" className={sectionClass}>
        <SectionHeading
          eyebrow="Gear"
          title="Beautiful cards instead of plain inventory"
          description="The gear page should feel like a packing system with ownership, cost, and notes right on the card."
        />

        <div className="mt-6 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(34,43,35,0.75),rgba(12,17,14,0.95))] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Pack summary</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">{gearKit.packName}</p>
            <p className="mt-1 text-sm text-stone-400">{gearKit.model}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Status</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{gearKit.status}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Cost</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{gearKit.cost}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Weight</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{gearKit.weight}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Missing</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{gearKit.missing} items</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-stone-400">{gearKit.notes}</p>
            <div className="mt-4">
              <ProgressBar percent={gearKit.progress} />
            </div>
          </article>

          <div className="grid gap-3 sm:grid-cols-2">
            {gearKit.items.map((item) => (
              <article key={item.name} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{item.name}</p>
                    <p className="mt-2 text-lg font-semibold text-stone-50">{item.detail}</p>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-stone-300">{item.status}</span>
                </div>
                <p className="mt-3 text-sm text-stone-400">{item.note}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="scouting" className={sectionClass}>
        <SectionHeading
          eyebrow="Scouting"
          title="A field notebook, not a boring list"
          description="The scouting view should let a user tap into a spot, inspect notes, and get back to the map without losing context."
        />

        <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 md:grid-cols-3">
            {scoutingAreas.map((area) => (
              <article key={area.name} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{area.name}</p>
                    <p className="mt-2 text-lg font-semibold text-stone-50">{area.rating}</p>
                  </div>
                  <span className="text-sm text-amber-200">★★★★☆</span>
                </div>
                <div className="mt-4 space-y-2 text-sm text-stone-300">
                  <p>{area.deerSpotted}</p>
                  <p>{area.access}</p>
                  <p>{area.glassing}</p>
                </div>
              </article>
            ))}
          </div>

          <article className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(22,32,27,0.8),rgba(10,15,12,0.95))] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Tapped area</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">Area 1</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Photos</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">Google Earth screenshots</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Elevation</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">800 ft climb</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">GPS</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">Marked</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Distance</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">2.4 miles in</p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
              North facing slope. Water at creek. Likely bedding. Good morning glass.
            </div>
          </article>
        </div>
      </section>

      <section id="budget" className={sectionClass}>
        <SectionHeading
          eyebrow="Budget"
          title="Cost control should feel visual"
          description="A good budget view shows the goal, the gap, and the specific trips that are still pulling money from the account."
        />

        <div className="mt-6 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.22em] text-stone-400">Goal</p>
                <p className="mt-2 text-3xl font-semibold text-stone-50">${budgetPlan.goal.toLocaleString()}</p>
              </div>
              <div className="text-right text-sm text-stone-400">
                <p>Saved</p>
                <p className="text-lg font-semibold text-stone-50">${budgetPlan.saved.toLocaleString()}</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-stone-950/70 p-4">
              <ProgressBar percent={Math.round((budgetPlan.saved / budgetPlan.goal) * 100)} />
              <div className="mt-3 flex items-center justify-between text-sm text-stone-400">
                <span>Remaining</span>
                <span>${budgetPlan.remaining.toLocaleString()}</span>
              </div>
            </div>

            <p className="mt-4 text-sm text-stone-300">{budgetPlan.projection}</p>
          </article>

          <div className="grid gap-3 sm:grid-cols-2">
            {budgetPlan.categories.map((category) => (
              <article key={category.label} className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{category.label}</p>
                <p className="mt-2 text-2xl font-semibold text-stone-50">${category.amount}</p>
                <p className="mt-2 text-sm text-stone-400">Planned expense</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="training" className={sectionClass}>
        <SectionHeading
          eyebrow="Training"
          title="Apple Fitness energy, but for pack-outs"
          description="Training needs a weekly rhythm, visible progress, and just enough graphing to make the work feel real."
        />

        <div className="mt-6 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.22em] text-stone-400">{trainingPlan.weekLabel}</p>
                <p className="mt-2 text-3xl font-semibold text-stone-50">{trainingPlan.completed} of {trainingPlan.goal} workouts</p>
              </div>
              <div className="text-right text-sm text-stone-400">
                <p>Pack hike</p>
                <p className="text-lg font-semibold text-stone-50">{trainingPlan.packHike}</p>
              </div>
            </div>

            <div className="mt-5 h-36 rounded-2xl border border-white/10 bg-stone-950/70 p-4">
              <div className="flex h-full items-end gap-3">
                {trainingPlan.sessions.map((session) => (
                  <div key={session.label} className="flex flex-1 flex-col items-center gap-2">
                    <div className="w-full rounded-t-2xl bg-gradient-to-t from-emerald-500/50 to-amber-200/80" style={{ height: `${session.value * 22}%` }} />
                    <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500">{session.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
                <p className="text-xs uppercase tracking-[0.22em] text-stone-500">Distance</p>
                <p className="mt-2 text-lg font-semibold text-stone-50">{trainingPlan.packHike}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
                <p className="text-xs uppercase tracking-[0.22em] text-stone-500">Elevation</p>
                <p className="mt-2 text-lg font-semibold text-stone-50">{trainingPlan.elevation}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
                <p className="text-xs uppercase tracking-[0.22em] text-stone-500">Pack weight</p>
                <p className="mt-2 text-lg font-semibold text-stone-50">{trainingPlan.packWeight}</p>
              </div>
            </div>
          </article>

          <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Shooting</p>
            <p className="mt-2 text-3xl font-semibold text-stone-50">{shootingPlan.rifle}</p>
            <p className="mt-1 text-sm text-stone-400">{shootingPlan.caliber}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {shootingPlan.sessions.map((session) => (
                <div key={session.label} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-center">
                  <p className="text-xs uppercase tracking-[0.22em] text-stone-500">{session.label}</p>
                  <p className="mt-2 text-lg font-semibold text-stone-50">{session.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
              <p className="text-xs uppercase tracking-[0.22em] text-stone-500">Zero</p>
              <p className="mt-2 text-lg font-semibold text-stone-50">{shootingPlan.zero}</p>
            </div>
          </article>
        </div>
      </section>

      <section id="travel" className={sectionClass}>
        <SectionHeading
          eyebrow="Travel and journal"
          title="Trip details, checklist, and memory all in one place"
          description="The travel and harvest views should feel like TripIt and a field notebook sharing the same design language."
        />

        <div className="mt-6 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Travel</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Flight</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{travelPlan.flight}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Rental</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{travelPlan.rental}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Airbnb</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{travelPlan.airbnb}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Emergency</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">Offline ready</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.22em] text-stone-500">Contacts</p>
                <ul className="mt-2 space-y-1 text-sm text-stone-300">
                  {travelPlan.emergencyContacts.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.22em] text-stone-500">Packing</p>
                <ul className="mt-2 space-y-1 text-sm text-stone-300">
                  {travelPlan.packing.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          <article className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(20,28,23,0.84),rgba(10,14,12,0.96))] p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Harvest journal</p>
            <p className="mt-2 text-3xl font-semibold text-stone-50">{journalPreview.year}</p>
            <p className="text-sm text-stone-400">{journalPreview.title}</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Photo</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{journalPreview.photo}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Weather</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{journalPreview.weather}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Rifle</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{journalPreview.rifle}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Ammo</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{journalPreview.ammo}</p>
              </div>
            </div>

            <p className="mt-4 rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
              {journalPreview.notes}
            </p>
            <ul className="mt-4 space-y-2 text-sm text-stone-400">
              {journalPreview.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className={sectionClass}>
        <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Expedition mode</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">When the hunt starts, the app changes with it.</p>
            <p className="mt-2 text-sm text-stone-400">{expeditionMode.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {expeditionMode.checklist.map((item) => (
                <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-stone-200">
                  {item}
                </span>
              ))}
            </div>
          </article>

          <article className="rounded-[24px] border border-white/10 bg-stone-900/80 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">After the hunt</p>
            <p className="mt-2 text-2xl font-semibold text-stone-50">{journalPreview.title} should get archived, not lost.</p>
            <p className="mt-2 text-sm text-stone-400">
              The app should ask the right questions once the field work is done, then tuck the whole trip away as a searchable archive.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                "Did you harvest?",
                "Upload photos",
                "Write lessons learned",
                "Would you hunt this unit again?",
              ].map((prompt) => (
                <div key={prompt} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4 text-sm text-stone-300">
                  {prompt}
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
