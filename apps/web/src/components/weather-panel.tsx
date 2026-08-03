"use client";

import { useEffect, useMemo, useState } from "react";
import type { HuntProject } from "@/lib/planner-config";

type WeatherProps =
  | {
      hunt: Pick<HuntProject, "name" | "weather">;
      readOnly?: boolean;
    }
  | {
      label: string;
      latitude: number;
      longitude: number;
      selectedDate: string;
      onDateChange?: (value: string) => void;
      readOnly?: boolean;
    };

type WeatherState =
  | { status: "loading" }
  | { status: "unsupported"; message: string }
  | {
      status: "ready";
      source: string;
      dayLabel: string;
      condition: string;
      tempMax: number | null;
      tempMin: number | null;
      windMax: number | null;
      precipitation: number | null;
    }
  | { status: "error"; message: string };

function parseDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

function toDateString(value: Date) {
  return value.toISOString().slice(0, 10);
}

function resolveCondition(code: number | null) {
  if (code === null || Number.isNaN(code)) {
    return "Unknown";
  }

  if (code === 0) return "Clear";
  if (code === 1 || code === 2) return "Mostly clear";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code === 51 || code === 53 || code === 55) return "Drizzle";
  if (code === 61 || code === 63 || code === 65) return "Rain";
  if (code === 71 || code === 73 || code === 75) return "Snow";
  if (code === 80 || code === 81 || code === 82) return "Showers";
  if (code === 95) return "Thunderstorm";

  return `Weather code ${code}`;
}

function buildUrl(kind: "forecast" | "archive", latitude: number, longitude: number, selectedDate: string) {
  const base = kind === "forecast" ? "https://api.open-meteo.com/v1/forecast" : "https://archive-api.open-meteo.com/v1/archive";

  return new URL(base + `?latitude=${latitude}&longitude=${longitude}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&timezone=auto&start_date=${selectedDate}&end_date=${selectedDate}`);
}

export function WeatherPanel(props: WeatherProps) {
  const label = "hunt" in props ? props.hunt.name : props.label;
  const latitude = "hunt" in props ? props.hunt.weather.latitude : props.latitude;
  const longitude = "hunt" in props ? props.hunt.weather.longitude : props.longitude;
  const selectedDate = "hunt" in props ? props.hunt.weather.selectedDate : props.selectedDate;
  const readOnly = "hunt" in props ? props.readOnly ?? false : props.readOnly ?? false;
  const onDateChange = "hunt" in props ? undefined : props.onDateChange;

  const [state, setState] = useState<WeatherState>({ status: "loading" });

  const selected = useMemo(() => parseDate(selectedDate), [selectedDate]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWeather() {
      const today = parseDate(toDateString(new Date()));
      const diffDays = Math.round((selected.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays > 16) {
        setState({
          status: "unsupported",
          message: "Open-Meteo does not provide a real forecast this far ahead yet. Choose a date in the archive or within the next 16 days.",
        });
        return;
      }

      const kind = diffDays >= 0 ? "forecast" : "archive";

      try {
        setState({ status: "loading" });
        const response = await fetch(buildUrl(kind, latitude, longitude, selectedDate), { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`Weather request failed with ${response.status}`);
        }

        const payload = await response.json() as {
          daily?: {
            weathercode?: number[];
            temperature_2m_max?: number[];
            temperature_2m_min?: number[];
            precipitation_probability_max?: number[];
            windspeed_10m_max?: number[];
            time?: string[];
          };
        };

        const dayIndex = payload.daily?.time?.findIndex((day) => day === selectedDate) ?? -1;

        if (dayIndex < 0 || !payload.daily) {
          setState({
            status: "unsupported",
            message: "No real weather record is available for that day at this location.",
          });
          return;
        }

        setState({
          status: "ready",
          source: kind === "forecast" ? "Open-Meteo forecast" : "Open-Meteo archive",
          dayLabel: selected.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          condition: resolveCondition(payload.daily.weathercode?.[dayIndex] ?? null),
          tempMax: payload.daily.temperature_2m_max?.[dayIndex] ?? null,
          tempMin: payload.daily.temperature_2m_min?.[dayIndex] ?? null,
          windMax: payload.daily.windspeed_10m_max?.[dayIndex] ?? null,
          precipitation: payload.daily.precipitation_probability_max?.[dayIndex] ?? null,
        });
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          return;
        }

        setState({ status: "error", message: error instanceof Error ? error.message : "Weather request failed." });
      }
    }

    void loadWeather();

    return () => controller.abort();
  }, [latitude, longitude, selected, selectedDate]);

  return (
    <div className="rounded-[26px] border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-50 shadow-lg shadow-emerald-950/20">
      <p className="text-xs uppercase tracking-[0.26em] text-emerald-100/80">{label}</p>

      <label className="mt-3 block text-xs uppercase tracking-[0.24em] text-stone-300">
        Calendar day
        <input
          type="date"
          value={selectedDate}
          onChange={onDateChange ? (event) => onDateChange(event.target.value) : undefined}
          disabled={readOnly || !onDateChange}
          className="mt-2 w-full rounded-2xl border border-white/10 bg-stone-950/70 px-3 py-2 text-sm text-stone-50 outline-none transition focus:border-amber-300/50"
        />
      </label>

      <div className="mt-3 rounded-2xl border border-white/10 bg-stone-950/70 p-3">
        {state.status === "loading" && <p className="text-stone-300">Loading real weather...</p>}
        {state.status === "unsupported" && <p className="text-stone-300">{state.message}</p>}
        {state.status === "error" && <p className="text-rose-200">{state.message}</p>}
        {state.status === "ready" && (
          <div className="space-y-2 text-stone-100">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{state.source}</p>
            <p className="text-lg font-semibold">{state.dayLabel}</p>
            <p className="text-stone-300">{state.condition}</p>
            <div className="grid grid-cols-2 gap-2 text-sm text-stone-300">
              <p>High {state.tempMax ?? "-"}°C</p>
              <p>Low {state.tempMin ?? "-"}°C</p>
              <p>Wind {state.windMax ?? "-"} km/h</p>
              <p>Rain {state.precipitation ?? "-"}%</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
