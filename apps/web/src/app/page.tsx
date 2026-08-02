import {
  applicationCalendar,
  budgetBreakdown,
  budgetTags,
  countdowns,
  featuredHunt,
  gearCategories,
  harvestJournalPreview,
  quickLinks,
  quickStats,
  readinessCategories,
  readinessHighlights,
  recentNotes,
  reportTemplates,
  trainingBlocks,
  travelPlan,
  weatherSnapshot,
} from "@/lib/hunt-data";
import { formatCountdown, formatDate, progressToWidth, sumWeightedProgress } from "@/lib/readiness";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function Home() {
  const overallReadiness = sumWeightedProgress(readinessCategories);
  const savingsGoal = budgetBreakdown[0]?.amount ?? 0;
  const currentSavings = budgetBreakdown[1]?.amount ?? 0;
  const budgetProgress = Math.round((currentSavings / savingsGoal) * 100);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(41,95,67,0.24),_transparent_40%),linear-gradient(135deg,_#04110b_0%,_#0f1f17_45%,_#15211b_100%)] text-stone-100">
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-stone-950/70 p-6 shadow-2xl shadow-black/30 backdrop-blur md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.34em] text-amber-400">
              Western Hunt Planner
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-50 sm:text-4xl">
              Plan hunts with the clarity of a trail map and the discipline of a spreadsheet.
            </h1>
            <p className="max-w-xl text-sm text-stone-300 sm:text-base">
              This MVP brings together applications, budget, gear, training, weather, and travel logistics in one premium, fully self-hostable workspace.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            <p className="font-semibold">Current readiness</p>
            <p className="mt-1 text-3xl font-semibold text-white">{overallReadiness}%</p>
          </div>
        </header>

        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {quickStats.map((stat) => (
            <div key={stat.label} className="rounded-[24px] border border-white/10 bg-stone-900/70 p-4 shadow-lg shadow-black/20">
              <p className="text-sm text-stone-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold text-stone-50">{stat.value}</p>
              <p className="mt-1 text-sm text-stone-400">{stat.detail}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Featured hunt</p>
                <h2 className="mt-2 text-2xl font-semibold text-stone-50">{featuredHunt.name}</h2>
              </div>
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-sm font-medium text-amber-200">
                {featuredHunt.status}
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">State / species</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">
                  {featuredHunt.state} · {featuredHunt.species}
                </p>
                <p className="mt-2 text-sm text-stone-400">
                  Unit {featuredHunt.unit} · {featuredHunt.season}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                <p className="text-sm text-stone-400">Trip logistics</p>
                <p className="mt-1 text-lg font-semibold text-stone-50">{featuredHunt.tripDates}</p>
                <p className="mt-2 text-sm text-stone-400">{featuredHunt.airbnb}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {countdowns.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                  <p className="text-sm text-stone-400">{item.label}</p>
                  <p className="mt-2 text-lg font-semibold text-stone-50">
                    {item.label === "Hunt starts" ? formatCountdown(item.date) : formatDate(item.date)}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <div className="space-y-6">
            <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Readiness score</p>
                  <p className="mt-2 text-4xl font-semibold text-white">{overallReadiness}%</p>
                </div>
                <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                  Strong
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-stone-800">
                <div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-400" style={{ width: `${overallReadiness}%` }} />
              </div>
              <ul className="mt-4 space-y-2 text-sm text-stone-300">
                {readinessHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-amber-400" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Weather</p>
                  <p className="mt-2 text-xl font-semibold text-stone-50">{weatherSnapshot.condition}</p>
                </div>
                <div className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-sm text-sky-200">
                  {weatherSnapshot.temperature}
                </div>
              </div>
              <p className="mt-4 text-sm text-stone-300">Wind {weatherSnapshot.wind}</p>
              <p className="mt-1 text-sm text-stone-300">High / low {weatherSnapshot.highLow}</p>
              <p className="mt-1 text-sm text-stone-300">Sunrise {weatherSnapshot.sunrise} · Sunset {weatherSnapshot.sunset}</p>
            </article>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Budget progress</p>
                  <p className="mt-2 text-xl font-semibold text-stone-50">{currency.format(currentSavings)} saved</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-stone-400">Goal</p>
                  <p className="mt-1 text-lg font-semibold text-white">{currency.format(savingsGoal)}</p>
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-stone-800">
                <div className="h-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400" style={{ width: `${budgetProgress}%` }} />
              </div>
              <p className="mt-3 text-sm text-stone-300">{budgetProgress}% of savings target · monthly projection remains healthy.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {budgetTags.map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-stone-950/70 px-3 py-1 text-xs uppercase tracking-[0.24em] text-stone-400">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {budgetBreakdown.slice(2).map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-stone-950/70 p-3">
                    <p className="text-sm text-stone-400">{item.label}</p>
                    <p className="mt-1 text-base font-semibold text-stone-50">{currency.format(item.amount)}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Training snapshot</p>
                  <p className="mt-2 text-xl font-semibold text-stone-50">Pack hikes and strength blocks are trending upward.</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {trainingBlocks.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-stone-50">{item.label}</p>
                      <span className="text-sm text-amber-200">{item.score}%</span>
                    </div>
                    <p className="mt-2 text-sm text-stone-400">{item.detail}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <div className="space-y-6">
            <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
              <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Readiness categories</p>
              <div className="mt-4 space-y-3">
                {readinessCategories.map((category) => (
                  <div key={category.key} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-stone-50">{category.label}</p>
                      <p className="text-sm text-amber-200">{category.progress}%</p>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-stone-800">
                      <div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 to-amber-400" style={{ width: progressToWidth(category.progress) }} />
                    </div>
                    <p className="mt-2 text-sm text-stone-400">{category.note}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
              <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Quick links</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {quickLinks.map((link) => (
                  <span key={link} className="rounded-full border border-white/10 bg-stone-950/70 px-3 py-2 text-sm text-stone-200">
                    {link}
                  </span>
                ))}
              </div>
              <p className="mt-6 text-sm uppercase tracking-[0.24em] text-stone-400">Travel plan</p>
              <ul className="mt-3 space-y-2 text-sm text-stone-300">
                {travelPlan.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Gear completion</p>
                <p className="mt-2 text-xl font-semibold text-stone-50">A full, shareable inventory is ready for expansion.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {gearCategories.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-stone-50">{item.label}</p>
                    <p className="text-sm text-amber-200">{item.owned}/{item.total}</p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-stone-800">
                    <div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 to-sky-400" style={{ width: `${Math.round((item.owned / item.total) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Recent notes</p>
                <p className="mt-2 text-xl font-semibold text-stone-50">Scouting memory stays with the hunt.</p>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {recentNotes.map((note) => (
                <div key={note.title} className="rounded-2xl border border-white/10 bg-stone-950/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-stone-50">{note.title}</p>
                    <span className="text-xs uppercase tracking-[0.2em] text-stone-400">{note.stamp}</span>
                  </div>
                  <p className="mt-2 text-sm text-stone-400">{note.body}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
            <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Application database</p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
              <div className="grid grid-cols-[1.1fr_1fr_0.8fr] bg-stone-950/90 px-4 py-3 text-xs uppercase tracking-[0.2em] text-stone-400">
                <span>State</span>
                <span>Species</span>
                <span>Draw</span>
              </div>
              {applicationCalendar.slice(0, 6).map((entry) => (
                <div key={entry.state} className="grid grid-cols-[1.1fr_1fr_0.8fr] border-t border-white/10 bg-stone-950/70 px-4 py-3 text-sm text-stone-200">
                  <span>{entry.state}</span>
                  <span>{entry.species.join(", ")}</span>
                  <span>{formatDate(entry.drawResults)}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[28px] border border-white/10 bg-stone-900/80 p-6 shadow-2xl shadow-black/25">
            <p className="text-sm uppercase tracking-[0.24em] text-stone-400">Report pipeline</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {reportTemplates.map((template) => (
                <span key={template} className="rounded-full border border-white/10 bg-stone-950/70 px-3 py-2 text-sm text-stone-200">
                  {template}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-stone-950/70 p-4">
              <p className="text-sm font-semibold text-stone-50">Harvest journal</p>
              <div className="mt-3 space-y-3">
                {harvestJournalPreview.map((entry) => (
                  <div key={`${entry.species}-${entry.date}`} className="rounded-2xl border border-white/10 bg-stone-900/80 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-stone-50">{entry.species}</p>
                      <p className="text-sm text-stone-400">{formatDate(entry.date)}</p>
                    </div>
                    <p className="mt-1 text-sm text-stone-400">{entry.location}</p>
                    <p className="mt-1 text-sm text-stone-300">{entry.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
