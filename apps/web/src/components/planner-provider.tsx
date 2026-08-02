"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { defaultPlannerConfig, type PlannerConfig } from "@/lib/planner-config";

const STORAGE_KEY = "waypoint-planner-config";

type PlannerContextValue = {
  config: PlannerConfig;
  setConfig: Dispatch<SetStateAction<PlannerConfig>>;
  resetConfig: () => void;
};

const PlannerContext = createContext<PlannerContextValue | null>(null);

export function PlannerConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState(defaultPlannerConfig);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        setConfig(JSON.parse(stored) as PlannerConfig);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config, hydrated]);

  return <PlannerContext.Provider value={{ config, setConfig, resetConfig: () => setConfig(defaultPlannerConfig) }}>{children}</PlannerContext.Provider>;
}

export function usePlannerConfig() {
  const context = useContext(PlannerContext);

  if (!context) {
    throw new Error("usePlannerConfig must be used within PlannerConfigProvider");
  }

  return context;
}
