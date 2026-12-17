import React from "react";
import { ArrowRight } from "lucide-react";
import { CampusPlan, ImpactRings, ShuttleLine, SyncDiagram, PassCard } from "./illustrations";

interface FeaturesViewProps {
  authed: boolean;
  onEnter: () => void;
}

/* The product page. One story, told in the order an operator lives it:
 * something breaks, you see what it touches, you get a plan, you approve it,
 * people are told. Each step has its own drawing. */

const STEPS: Array<{
  title: string;
  body: string;
  figure: React.ReactNode;
  caption: string;
}> = [
  {
    title: "See everything the problem touches",
    body:
      "Mark a venue as closed and KoreX follows every link out from it: the sessions held there, the attendees and speakers booked into them, the AV and stage tasks, and the volunteers on shift. Items that need action now are kept apart from those that can wait.",
    figure: <ImpactRings className="w-full max-w-sm h-auto mx-auto" />,
    caption: "The closed venue at the centre, with sessions, people and tasks around it.",
  },
  {
    title: "Get a recovery plan you can check",
    body:
      "Planners find a new venue for each session, keeping to capacity, timing and accessibility, and move as few volunteers as possible. You see where each session goes, how far people walk, and which deadlines get tight.",
    figure: <ShuttleLine className="w-full h-auto" />,
    caption: "The shuttle loop between the hostels and the replacement venues.",
  },
  {
    title: "Nothing changes until a person approves it",
    body:
      "The plan is a draft. When you approve it, KoreX writes the changes to the team's Notion workspace in one batch, retries anything that fails, and keeps a record of who approved what.",
    figure: <SyncDiagram className="w-full h-auto" />,
    caption: "An approved plan is written to the Notion databases.",
  },
  {
    title: "Attendees are told where to go",
    body:
      "Everyone affected gets the new venue, time and shuttle on their phone. Passes still scan at the door when the network drops, and catch up once it is back.",
    figure: <PassCard className="w-full max-w-[260px] h-auto mx-auto" />,
    caption: "A participant's pass with the moved session.",
  },
];

const SAFEGUARDS: Array<[string, string]> = [
  [
    "The AI only drafts",
    "It writes summaries and suggests plans. It cannot approve or change anything on its own.",
  ],
  [
    "Answers say where they come from",
    "Every AI answer is marked as AI-written and lists the data it used.",
  ],
  [
    "Prompts are screened",
    "Messages that try to override the assistant's rules or pull out secrets are blocked and logged.",
  ],
  [
    "Each role sees its own tools",
    "Eight roles, from event commander to transport lead, each see only what their job needs.",
  ],
  [
    "Cancelling an event needs a super-admin",
    "Every attempt is checked, and every cancellation is written to an audit log.",
  ],
  [
    "Everything is on the record",
    "Approvals, cancellations and overrides can all be traced back to a person and a time.",
  ],
];

export const FeaturesView: React.FC<FeaturesViewProps> = ({ authed, onEnter }) => {
  const enterLabel = authed ? "Open the console" : "Sign in";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[var(--surface-0)] text-ink-100 font-sans">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <header className="flex items-center justify-between py-5 border-b border-white/5">
          <img src="/logo.png" alt="KoreX" className="h-8 w-auto object-contain" />
          <button
            onClick={onEnter}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold transition-colors duration-100"
          >
            {enterLabel}
            <ArrowRight className="w-4 h-4" />
          </button>
        </header>

        {/* Opening: the situation KoreX was built for, drawn as a site plan */}
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 lg:gap-14 items-center py-14 md:py-20">
          <div className="space-y-5">
            <p className="text-sm text-ink-400">KIIT Business Conclave 2026</p>
            <h1 className="font-display text-[2.5rem] md:text-[3.25rem] leading-[1.04] font-semibold text-ink-50">
              It's 8 am and the main auditorium is closed.
            </h1>
            <p className="text-[17px] text-ink-300 leading-relaxed max-w-[56ch]">
              Four sessions, 1,410 attendees and the volunteers on shift were booked into it. KoreX shows the
              event team what the closure affects, works out where everything can go, and tells people
              once someone has approved the plan.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onEnter}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold transition-colors duration-100"
              >
                {enterLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how"
                className="inline-flex items-center h-10 px-4 rounded-md border border-white/10 hover:border-white/20 text-sm text-ink-200 hover:text-ink-50 transition-colors duration-100"
              >
                How it works
              </a>
            </div>
          </div>

          <figure className="panel p-4 md:p-6">
            <CampusPlan className="w-full h-auto" />
            <figcaption className="mt-3 text-sm text-ink-400">
              Campus 6 and 7 on the morning of the closure. Hatched: the closed Main Auditorium. Arrows:
              where its sessions move.
            </figcaption>
          </figure>
        </section>

        <dl className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-lg overflow-hidden border border-white/5 bg-white/5 mb-20">
          {[
            ["8", "roles, each with its own view"],
            ["0", "changes made without approval"],
            ["Every", "approval and override logged"],
            ["Offline", "check-in that syncs later"],
          ].map(([v, l]) => (
            <div key={l} className="bg-[var(--surface-1)] p-5">
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-3xl font-semibold text-ink-50">{v}</dd>
              <dd className="text-sm text-ink-400 mt-1">{l}</dd>
            </div>
          ))}
        </dl>

        {/* How it works: a real sequence, so the steps are numbered */}
        <section id="how" className="space-y-4 pb-20 scroll-mt-6">
          <h2 className="font-display text-3xl font-semibold text-ink-50">How it works</h2>
          <ol className="divide-y divide-white/5 border-y border-white/5">
            {STEPS.map((step, i) => (
              <li key={step.title} className="grid grid-cols-1 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] gap-6 md:gap-10 py-10">
                <span className="font-display text-2xl font-semibold text-ink-500 tabular-nums">{i + 1}</span>
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold text-ink-50 leading-snug">{step.title}</h3>
                  <p className="text-[15px] text-ink-300 leading-relaxed max-w-[60ch]">{step.body}</p>
                </div>
                <figure className="self-center">
                  {step.figure}
                  <figcaption className="mt-2 text-xs text-ink-500">{step.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </section>

        {/* Safeguards: a plain list, because these are rules, not features */}
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-10 pb-20">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-semibold text-ink-50">The rules it runs by</h2>
            <p className="text-[15px] text-ink-400 leading-relaxed">
              An event team has to trust the plan on the worst morning of the conference. These are the
              limits KoreX keeps to.
            </p>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
            {SAFEGUARDS.map(([t, d]) => (
              <div key={t} className="border-t border-white/10 pt-4">
                <dt className="text-ink-50 font-medium">{t}</dt>
                <dd className="text-sm text-ink-400 leading-relaxed mt-1">{d}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="py-10 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-ink-500">KoreX, the operations console for KBC 2026 at KIIT University.</p>
          <button
            onClick={onEnter}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold transition-colors duration-100"
          >
            {enterLabel}
            <ArrowRight className="w-4 h-4" />
          </button>
        </footer>
      </div>
    </div>
  );
};
