import type { ReactNode } from "react";

import type { ValueClass } from "@/domain/types";

import { Icon, type IconName } from "./icons";

const classLabels: Record<ValueClass, string> = {
  documented: "Documented fact",
  calculated: "Calculated value",
  assumption: "User assumption",
  correction: "User correction",
  missing: "Missing information",
  recommendation: "AI recommendation",
};

export function ClassificationBadge({
  kind,
  compact = false,
  label,
}: {
  kind: ValueClass;
  compact?: boolean;
  label?: string;
}) {
  return (
    <span
      className={`classification classification-${kind} ${compact ? "classification-compact" : ""}`}
    >
      <span className="classification-dot" />
      {label ?? classLabels[kind]}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-3xl">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h1 className="text-balance text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em] text-slate-950 sm:text-[2.5rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-[15px] leading-6 text-slate-600">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon = "document",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="surface-card flex min-h-80 flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-teal-50 text-teal-700">
        <Icon name={icon} size={22} />
      </div>
      <h2 className="text-lg font-semibold tracking-[-0.02em] text-slate-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function Alert({
  tone,
  title,
  children,
}: {
  tone: "info" | "error" | "success";
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={`alert alert-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon name={tone === "error" ? "risk" : tone === "success" ? "check" : "info"} size={18} />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-0.5 text-sm leading-5 opacity-80">{children}</div>
      </div>
    </div>
  );
}

export function ProgressBar({ value, tone = "teal" }: { value: number; tone?: "teal" | "navy" }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full ${tone === "teal" ? "bg-teal-600" : "bg-slate-800"}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
