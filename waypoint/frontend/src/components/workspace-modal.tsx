"use client";

import type { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function WorkspaceModal({ open, title, subtitle, onClose, children, actions, className }: Props) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full overflow-hidden rounded-[32px] border border-white/10 bg-[#101312] shadow-[0_30px_90px_rgba(0,0,0,0.45)] ${className ?? "max-w-2xl"}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="border-b border-white/10 px-6 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Waypoint</p>
              <h2 className="mt-2 text-2xl font-semibold text-stone-50">{title}</h2>
              {subtitle ? <p className="mt-1 text-sm text-stone-400">{subtitle}</p> : null}
            </div>
            <button type="button" onClick={onClose} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.22em] text-stone-300 hover:bg-white/10">
              Close
            </button>
          </div>
        </div>

        <div className="max-h-[calc(100vh-10rem)] overflow-y-auto px-6 py-6 sm:px-7">
          {children}
        </div>

        {actions ? <div className="border-t border-white/10 px-6 py-5 sm:px-7">{actions}</div> : null}
      </div>
    </div>
  );
}