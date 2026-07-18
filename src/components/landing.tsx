import { Icon } from "./icons";
import { ClassificationBadge } from "./ui";

export function Landing({
  onStart,
  onStartReal,
  onLoadSample,
}: {
  onStart: () => void;
  onStartReal: () => void;
  onLoadSample: () => void;
}) {
  return (
    <div className="landing min-h-screen overflow-x-hidden bg-[#f4f5f1] text-slate-950">
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Brand />
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 sm:inline-flex">
            Build Week 2026
          </span>
          <button className="button button-dark button-small" onClick={onStart} type="button">
            Open workspace
          </button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-[1240px] gap-14 px-5 pt-16 pb-20 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-20 lg:px-10 lg:pt-24 lg:pb-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">
              <span className="size-1.5 rounded-full bg-teal-600" />
              Evidence-led capital decisions
            </div>
            <h1 className="max-w-3xl text-[3.25rem] leading-[0.98] font-semibold tracking-[-0.055em] text-balance sm:text-[4.7rem] lg:text-[5.4rem]">
              From complex offers to confident investment decisions.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              CapEx Lens brings supplier offers, financial scenarios, risks, and source evidence
              into one decision-ready view.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button className="button button-primary" onClick={onStartReal} type="button">
                Analyze two PDF offers
                <Icon name="arrow-right" />
              </button>
              <button className="button button-secondary" onClick={onLoadSample} type="button">
                <Icon name="spark" />
                Load sample project
              </button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500">
              <Icon name="info" size={15} />
              Protected Phase 2 path · synthetic or non-confidential PDFs only · no persistence.
            </p>
            <button
              className="mt-4 text-xs font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-slate-800"
              onClick={onStart}
              type="button"
            >
              Or open an empty Phase 1 workspace
            </button>
          </div>

          <DecisionPreview />
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1240px] divide-y divide-slate-200 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-10">
            {[
              [
                "01",
                "Normalize the evidence",
                "Turn inconsistent supplier terms into one comparable decision model.",
              ],
              [
                "02",
                "Calculate with discipline",
                "Keep TCO, ROI, payback, and NPV in transparent deterministic code.",
              ],
              [
                "03",
                "Decide with conditions",
                "Surface missing facts, risks, and approval conditions—not false certainty.",
              ],
            ].map(([number, title, body]) => (
              <div className="py-8 md:px-8 md:first:pl-0 md:last:pr-0" key={number}>
                <p className="text-xs font-bold tracking-[0.16em] text-teal-700">{number}</p>
                <h2 className="mt-4 text-lg font-semibold tracking-[-0.02em]">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-24">
            <div>
              <p className="eyebrow">A better decision record</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl">
                Every number knows where it came from.
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TrustCard
                icon="evidence"
                title="Evidence in context"
                body="Important terms carry document, page, and excerpt references for fast verification."
              />
              <TrustCard
                icon="trend"
                title="Scenario-ready economics"
                body="Assumptions recalculate every supplier consistently so trade-offs stay visible."
              />
              <TrustCard
                icon="risk"
                title="Honest uncertainty"
                body="Missing information is never silently treated as zero or filled with a plausible guess."
              />
              <TrustCard
                icon="target"
                title="Actionable conditions"
                body="Recommendations arrive with negotiation priorities, approval conditions, and next actions."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 px-5 py-7 text-sm text-slate-500 sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-3 sm:flex-row">
          <Brand compact />
          <p>Synthetic product demonstration · OpenAI Build Week 2026</p>
        </div>
      </footer>
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={`${compact ? "size-7" : "size-9"} brand-mark`}>
        <span />
        <span />
        <span />
      </span>
      <span className={`${compact ? "text-sm" : "text-lg"} font-bold tracking-[-0.03em]`}>
        CapEx Lens
      </span>
    </div>
  );
}

function DecisionPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:mx-0">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(circle_at_top_right,rgba(15,118,110,0.13),transparent_55%)]" />
      <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,35,33,0.12)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold text-slate-400">Decision board</p>
            <p className="mt-1 text-sm font-semibold">Packaging line modernization</p>
          </div>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700">
            DEMO
          </span>
        </div>
        <div className="p-5 sm:p-7">
          <div className="rounded-2xl bg-[#0d2c2a] p-5 text-white sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-200">Recommended supplier</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">
                  Atlas Automation
                </h3>
              </div>
              <div className="grid size-14 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-sm font-bold">
                86%
              </div>
            </div>
            <p className="mt-5 border-t border-white/10 pt-4 text-sm leading-6 text-teal-50/75">
              Stronger five-year economics with clearer delivery scope and service protection.
            </p>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["5Y TCO", "$814k", "Calculated"],
              ["Payback", "3.7 yrs", "Calculated"],
              ["NPV", "$132k", "Calculated"],
            ].map(([label, value, kind]) => (
              <div
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:p-4"
                key={label}
              >
                <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                  {label}
                </p>
                <p className="mt-2 text-base font-bold tracking-[-0.02em] text-slate-900 sm:text-lg">
                  {value}
                </p>
                <p className="mt-1 hidden text-[10px] font-medium text-teal-700 sm:block">{kind}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
            <ClassificationBadge compact kind="documented" />
            <ClassificationBadge compact kind="calculated" />
            <ClassificationBadge compact kind="missing" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TrustCard({
  icon,
  title,
  body,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-700">
        <Icon name={icon} size={19} />
      </div>
      <h3 className="mt-5 font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{body}</p>
    </div>
  );
}
