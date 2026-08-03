"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { createEmptyHunt, emptyWorkspace, type HuntProject, type PlannerWorkspace, toHuntSummary } from "@/lib/planner-config";

const STORAGE_KEY = "waypoint-workspace";

function publishWorkspaceEvent(type: string, detail?: Record<string, unknown>) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new CustomEvent("waypoint:workspace", { detail: { type, ...detail } }));
}

type WorkspaceContextValue = {
  workspace: PlannerWorkspace;
  setWorkspace: Dispatch<SetStateAction<PlannerWorkspace>>;
  activeHunt: HuntProject | null;
  huntSummaries: ReturnType<typeof toHuntSummary>[];
  createHunt: (hunt: Omit<HuntProject, "id">) => string;
  updateHunt: (huntId: string, updater: (hunt: HuntProject) => HuntProject) => void;
  deleteHunt: (huntId: string) => void;
  duplicateHunt: (huntId: string) => void;
  archiveHunt: (huntId: string) => void;
  selectHunt: (huntId: string | null) => void;
  resetWorkspace: () => void;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function loadWorkspace() {
  if (typeof window === "undefined") {
    return emptyWorkspace;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return emptyWorkspace;
  }

  try {
    const parsed = JSON.parse(stored) as PlannerWorkspace;

    return {
      ...parsed,
      hunts: (parsed.hunts ?? []).map((hunt) => ({
        ...createEmptyHunt(hunt.id),
        ...hunt,
        prepTasks: (hunt.prepTasks ?? []).filter((task) => !task.generated),
        planningItems: hunt.planningItems ?? [],
        setup: hunt.setup ?? createEmptyHunt(hunt.id).setup,
        travelDays: (hunt.travelDays ?? []).map((day) => ({
          ...(day as typeof day & { label?: string }),
          ...day,
          kind: day.kind ?? "Flight",
          title: day.title ?? (day as { label?: string }).label ?? "",
          cost: day.cost ?? null,
          checkIn: day.checkIn ?? "",
          checkOut: day.checkOut ?? "",
          confirmationNumber: day.confirmationNumber ?? "",
          notes: day.notes ?? "",
          stops: day.stops ?? [],
        })),
      })),
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return emptyWorkspace;
  }
}

export function PlannerConfigProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<PlannerWorkspace>(emptyWorkspace);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWorkspace(loadWorkspace());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  }, [workspace, hydrated]);

  const value = useMemo<WorkspaceContextValue>(() => {
    const activeHunt = workspace.hunts.find((hunt) => hunt.id === workspace.activeHuntId) ?? null;
    const huntSummaries = workspace.hunts.map(toHuntSummary);

    const selectHunt = (huntId: string | null) => {
      publishWorkspaceEvent("HuntSelected", { huntId });
      setWorkspace((current) => ({
        ...current,
        activeHuntId: huntId,
      }));
    };

    const createHunt = (hunt: Omit<HuntProject, "id">) => {
      const id = crypto.randomUUID();
      const nextHunt: HuntProject = {
        ...hunt,
        id,
      };

      publishWorkspaceEvent("HuntCreated", { huntId: id });

      setWorkspace((current) => ({
        ...current,
        hunts: [...current.hunts, nextHunt],
        activeHuntId: id,
      }));

      return id;
    };

    const updateHunt = (huntId: string, updater: (hunt: HuntProject) => HuntProject) => {
      publishWorkspaceEvent("HuntUpdated", { huntId });
      setWorkspace((current) => ({
        ...current,
        hunts: current.hunts.map((hunt) => (hunt.id === huntId ? updater(hunt) : hunt)),
      }));
    };

    const deleteHunt = (huntId: string) => {
      publishWorkspaceEvent("HuntDeleted", { huntId });
      setWorkspace((current) => {
        const remainingHunts = current.hunts.filter((hunt) => hunt.id !== huntId);
        const nextActiveHunt = current.activeHuntId === huntId ? remainingHunts[0]?.id ?? null : current.activeHuntId;

        return {
          ...current,
          hunts: remainingHunts,
          activeHuntId: nextActiveHunt,
        };
      });
    };

    const duplicateHunt = (huntId: string) => {
      setWorkspace((current) => {
        const source = current.hunts.find((hunt) => hunt.id === huntId);

        if (!source) {
          return current;
        }

        const copy: HuntProject = {
          ...source,
          id: crypto.randomUUID(),
          name: `${source.name} Copy`,
        };

        publishWorkspaceEvent("HuntDuplicated", { huntId, copyId: copy.id });

        return {
          ...current,
          hunts: [...current.hunts, copy],
          activeHuntId: copy.id,
        };
      });
    };

    const archiveHunt = (huntId: string) => {
      publishWorkspaceEvent("HuntArchived", { huntId });
      deleteHunt(huntId);
    };

    const resetWorkspace = () => {
      publishWorkspaceEvent("WorkspaceReset");
      setWorkspace(emptyWorkspace);
    };

    return {
      workspace,
      setWorkspace,
      activeHunt,
      huntSummaries,
      createHunt,
      updateHunt,
      deleteHunt,
      duplicateHunt,
      archiveHunt,
      selectHunt,
      resetWorkspace,
    };
  }, [workspace]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function usePlannerConfig() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("usePlannerConfig must be used within PlannerConfigProvider");
  }

  return context;
}
