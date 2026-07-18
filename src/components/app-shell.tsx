import type { ReactNode } from "react";

import { demoProjectMeta } from "@/data/demo-project";

import { Icon } from "./icons";

export type WorkspaceStep = "brief" | "offers" | "comparison" | "scenarios" | "decision" | "memo";

const steps: Array<{ id: WorkspaceStep; label: string; short: string }> = [
  { id: "brief", label: "Investment brief", short: "Brief" },
  { id: "offers", label: "Supplier offers", short: "Offers" },
  { id: "comparison", label: "Normalized comparison", short: "Compare" },
  { id: "scenarios", label: "Financial scenarios", short: "Scenarios" },
  { id: "decision", label: "Decision board", short: "Decision" },
  { id: "memo", label: "Executive memo", short: "Memo" },
];

export function AppShell({
  activeStep,
  onNavigate,
  onExit,
  projectName,
  children,
}: {
  activeStep: WorkspaceStep;
  onNavigate: (step: WorkspaceStep) => void;
  onExit: () => void;
  projectName: string;
  children: ReactNode;
}) {
  const activeIndex = steps.findIndex((step) => step.id === activeStep);

  return (
    <div className="app-shell min-h-screen bg-[#f5f6f3] text-slate-950">
      <header
        className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur"
        data-print-hide
      >
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            aria-label="Return to CapEx Lens start"
            className="flex items-center gap-2.5"
            onClick={onExit}
            type="button"
          >
            <span className="brand-mark size-8">
              <span />
              <span />
              <span />
            </span>
            <span className="hidden text-base font-bold tracking-[-0.03em] sm:inline">
              CapEx Lens
            </span>
          </button>
          <div className="min-w-0 px-4 text-center">
            <p className="truncate text-sm font-semibold text-slate-800">
              {projectName || "New investment analysis"}
            </p>
            <p className="mt-0.5 hidden text-[11px] font-medium text-slate-400 sm:block">
              {demoProjectMeta.reference} · {demoProjectMeta.lastUpdated}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold tracking-wide text-amber-800 uppercase">
              Demo data
            </span>
            <button
              aria-label="Close workspace"
              className="icon-button hidden sm:grid"
              onClick={onExit}
              title="Close workspace"
              type="button"
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <aside
          className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 flex-col border-r border-slate-200 bg-[#f0f2ee] px-5 py-7 lg:flex"
          data-print-hide
        >
          <div className="mb-7 px-2">
            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
              Decision workflow
            </p>
            <p className="mt-2 text-sm leading-5 text-slate-600">
              Follow the evidence from brief to approval memo.
            </p>
          </div>
          <nav aria-label="Decision workflow" className="space-y-1">
            {steps.map((step, index) => {
              const isActive = activeStep === step.id;
              const isPast = index < activeIndex;
              return (
                <button
                  className={`workspace-nav-item ${isActive ? "workspace-nav-active" : ""}`}
                  key={step.id}
                  onClick={() => onNavigate(step.id)}
                  type="button"
                >
                  <span className={`step-number ${isPast ? "step-complete" : ""}`}>
                    {isPast ? <Icon name="check" size={13} /> : index + 1}
                  </span>
                  <span>{step.label}</span>
                  {isActive ? <Icon className="ml-auto" name="chevron-right" size={15} /> : null}
                </button>
              );
            })}
          </nav>
          <div className="mt-auto rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-slate-800">Phase 1 sample</p>
            <p className="mt-1.5 text-xs leading-5 text-slate-500">
              Deterministic fallback. Live PDF analysis uses the separate protected path.
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div
            className="overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 lg:hidden"
            data-print-hide
          >
            <nav aria-label="Decision workflow" className="flex min-w-max gap-1">
              {steps.map((step, index) => (
                <button
                  className={`mobile-step ${activeStep === step.id ? "mobile-step-active" : ""}`}
                  key={step.id}
                  onClick={() => onNavigate(step.id)}
                  type="button"
                >
                  <span>{index + 1}</span>
                  {step.short}
                </button>
              ))}
            </nav>
          </div>
          <main className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-7 sm:py-10 xl:px-10 xl:py-12">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
