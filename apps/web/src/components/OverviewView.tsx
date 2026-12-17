import React, { useState, useEffect } from "react";
import {
  Building2,
  Users,
  Clock,
  ShieldCheck,
  GitBranch,
  Share2,
  Bot,
  MapPin,
  CalendarDays,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import { ChangeProposal } from "../types";
import { NavSection } from "./Sidebar";
import { getRole } from "../lib/roles";
import { AnimatedNumber, PrimaryButton, GhostButton } from "./ui";
import { CampusPlan } from "./illustrations";

interface OverviewProps {
  proposal: ChangeProposal | null;
  onNavigate: (section: NavSection) => void;
  onSimulate: () => Promise<void>;
  isSimulating: boolean;
  currentRole: string;
}

const NAV_CARDS: Record<
  Exclude<NavSection, "participant" | "overview">,
  { title: string; desc: string; icon: React.ElementType; tone: string }
> = {
  dependencies: { title: "Impact map", desc: "Everything the outage touches, from sessions to tasks.", icon: Share2, tone: "" },
  simulation: { title: "Recovery plans", desc: "Review the drafted plan, then approve or reject it.", icon: GitBranch, tone: "" },
  schedule: { title: "Schedule", desc: "Sessions, speakers and hostel transport by time.", icon: CalendarDays, tone: "" },
  venues: { title: "Venues", desc: "Seats, AV equipment and staffing for each hall.", icon: Building2, tone: "" },
  map: { title: "Campus map", desc: "Shuttles, gates and walking routes between venues.", icon: MapPin, tone: "" },
  volunteers: { title: "Volunteers", desc: "Shifts, skills and who is on standby.", icon: Users, tone: "" },
  "notion-ai": { title: "Notion & assistant", desc: "Sync with the team workspace and ask questions.", icon: Bot, tone: "" },
};

const ROLE_FOCUS: Record<string, { title: string; value: string; detail: string; tone: string }[]> = {
  transport_lead: [
    { title: "Shuttle 2 fault", value: "Rerouted", detail: "Coach Bus A dispatched to Bay 4, 50 seats online.", tone: "#e46e66" },
    { title: "Corridor C6→C7", value: "450 m", detail: "5 min on foot, 2 min by shuttle.", tone: "#7fa2c4" },
    { title: "Hostel cohorts", value: "6 routes", detail: "1,180 students mapped to KP and QC buses.", tone: "#8ac7a7" },
  ],
  security_lead: [
    { title: "Gate 1 ingest", value: "380 scanned", detail: "Counters normal, no queue.", tone: "#64b088" },
    { title: "OAT occupancy", value: "570 / 600", detail: "95% full. Watch for overflow at the closing session.", tone: "#e9a944" },
    { title: "Crowd alerts", value: "0 active", detail: "All zones below threshold this hour.", tone: "#7fa2c4" },
  ],
  tech_lead: [
    { title: "Keynote AV", value: "Standby up", detail: "Arjun Sharma called in for the Campus 7 sound system.", tone: "#9fbad4" },
    { title: "OAT rig", value: "Weatherised", detail: "Canopy ready. 12% chance of rain.", tone: "#8ac7a7" },
    { title: "Power", value: "100% backup", detail: "Every new venue has generator and UPS cover.", tone: "#64b088" },
  ],
  volunteer_coordinator: [
    { title: "Roster integrity", value: "15 / 16", detail: "Only one shift changed in the move.", tone: "#64b088" },
    { title: "Standby pool", value: "2 ready", detail: "Nearest volunteer goes first.", tone: "#7fa2c4" },
    { title: "Reassignments", value: "4 moved", detail: "Matched by skill to the new venues.", tone: "#e9a944" },
  ],
  stage_manager: [
    { title: "Run of show", value: "On time", detail: "Opening cue locked for 10:00 at OAT.", tone: "#64b088" },
    { title: "Rehearsal N08", value: "0m slack", detail: "At risk. Escalated to the stage lead.", tone: "#e46e66" },
    { title: "Speaker protocol", value: "4 confirmed", detail: "Escorts assigned for all VIP arrivals.", tone: "#9fbad4" },
  ],
};

const DEFAULT_FOCUS = [
  { title: "Sessions re-homed", value: "4 / 4", detail: "Opening, keynote, panel and prize distribution placed.", tone: "#64b088" },
  { title: "Roster integrity", value: "15 / 16", detail: "Only one shift had to change.", tone: "#7fa2c4" },
  { title: "Task at risk", value: "N08", detail: "No slack left. Escalated to the stage lead.", tone: "#e46e66" },
];

interface OverviewKpis {
  impactedSessions: number;
  registrantsAtRisk: number;
  volunteersTotal: number;
  volunteersReassigned: number;
  volunteersStandby: number;
  followUpTasks: number;
  venuesTotal: number;
  totalSeating: number;
}

import { getApiUrl } from "../lib/api";

export const OverviewView: React.FC<OverviewProps> = ({ onNavigate, currentRole, onSimulate, isSimulating }) => {
  const role = getRole(currentRole);
  const focus = ROLE_FOCUS[currentRole] ?? DEFAULT_FOCUS;

  // KPIs are derived server-side from the same golden-seed scenario the solver
  // uses: GET /api/v1/scenario/overview.
  const [kpiData, setKpiData] = useState<OverviewKpis | null>(null);
  useEffect(() => {
    fetch(getApiUrl("/api/v1/scenario/overview"))
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((d: OverviewKpis) => setKpiData(d))
      .catch((err) => console.error("Failed to load overview KPIs:", err));
  }, []);

  const KPIS = [
    {
      label: "Impacted sessions",
      value: kpiData?.impactedSessions ?? 4,
      suffix: "",
      icon: CalendarDays,
      tone: "#7fa2c4",
      hint: "Scheduled in the Main Auditorium today",
    },
    {
      label: "Attendees affected",
      value: kpiData?.registrantsAtRisk ?? 1180,
      suffix: "",
      icon: Users,
      tone: "#9fbad4",
      hint: "Notified by SMS and app once the plan is approved",
    },
    {
      label: "Volunteers on roster",
      value: kpiData?.volunteersTotal ?? 16,
      suffix: "",
      icon: ShieldCheck,
      tone: "#64b088",
      hint: `${kpiData?.volunteersStandby ?? 4} on standby, ${kpiData?.volunteersReassigned ?? 3} to reassign`,
    },
    {
      label: "Follow-up tasks",
      value: kpiData?.followUpTasks ?? 12,
      suffix: "",
      icon: Clock,
      tone: "#e9a944",
      hint: "Moves, equipment, messages and notices",
    },
  ];
  const quickSections = role.sections.filter((s) => s !== "overview") as Exclude<
    NavSection,
    "participant" | "overview"
  >[];

  const canPlan = role.sections.includes("simulation");
  const toneFor = (hex: string) =>
    hex === "#e46e66" ? "text-alarm-300" : hex === "#e9a944" ? "text-caution-300" : "text-ink-100";

  return (
    <div className="space-y-8">
      {/* Incident: the reason this screen exists today */}
      <section aria-labelledby="incident-title" className="panel overflow-hidden border-alarm-500/35">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_minmax(0,520px)]">
          <div className="p-6 md:p-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-alarm-300">
                <span className="live-dot alarm-blink bg-alarm-400" /> Venue closed
              </span>
              <span className="text-ink-500">Reported 08:00 by the Estate Office, via Notion</span>
            </div>
            <h1 id="incident-title" className="mt-3 font-display text-[2rem] md:text-[2.5rem] leading-[1.05] font-semibold text-ink-50 max-w-[20ch]">
              Main Auditorium unavailable until 23:59
            </h1>
            <p className="mt-3 text-base text-ink-300 max-w-[58ch]">
              A ceiling AC leak has closed the hall. Four conclave sessions with 1,180 registered attendees need a
              new venue without clashing with anything else on the schedule.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {canPlan ? (
                <PrimaryButton onClick={() => onNavigate("simulation")} icon={<GitBranch className="w-4 h-4" />}>
                  Review recovery plan
                </PrimaryButton>
              ) : (
                quickSections[0] && (
                  <PrimaryButton onClick={() => onNavigate(quickSections[0])}>
                    Open {NAV_CARDS[quickSections[0]]?.title ?? "my module"}
                  </PrimaryButton>
                )
              )}
              <GhostButton onClick={onSimulate} disabled={isSimulating} icon={<RefreshCw className={`w-4 h-4 ${isSimulating ? "animate-spin" : ""}`} />}>
                {isSimulating ? "Re-planning" : "Re-run planners"}
              </GhostButton>
            </div>

            {/* Read-outs */}
            <dl className="pt-6 grid grid-cols-2 2xl:grid-cols-4 gap-y-5 border-t border-white/[0.07] mt-8">
              {KPIS.map((k, idx) => (
                <div key={k.label} className={`pr-4 ${idx % 2 === 1 ? "pl-5 border-l border-white/[0.07]" : ""} ${idx > 1 ? "2xl:pl-5 2xl:border-l 2xl:border-white/[0.07]" : ""}`}>
                  <dt className="text-sm text-ink-400">{k.label}</dt>
                  <dd className="mt-1 font-display text-[2rem] leading-none font-semibold text-ink-50">
                    <AnimatedNumber value={k.value} suffix={k.suffix} />
                  </dd>
                  <dd className="mt-1.5 text-xs text-ink-500">{k.hint}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="border-t xl:border-t-0 xl:border-l border-white/[0.07] bg-ink-950/40 p-4 flex flex-col justify-center">
            <CampusPlan className="w-full h-auto" />
            <figcaption className="pt-2 px-1 text-xs text-ink-500">
              Proposed moves: opening, panel and prize distribution to the Open Air Theatre; keynote to Campus 7.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="grid grid-cols-12 gap-x-8 gap-y-8">
        {/* Focus for this role */}
        <div className="col-span-12 lg:col-span-7">
          <h2 className="font-display text-xl font-semibold text-ink-50">For the {role.name.toLowerCase()}</h2>
          <p className="text-sm text-ink-400 mt-0.5">{role.mandate}</p>
          <ul className="mt-4 panel divide-y divide-white/[0.06]">
            {focus.map((f) => (
              <li key={f.title} className="flex items-baseline gap-4 px-5 py-3.5">
                <span className="w-40 shrink-0 text-sm font-medium text-ink-200">{f.title}</span>
                <span className="flex-1 text-sm text-ink-400">{f.detail}</span>
                <span className={`font-display text-base font-semibold shrink-0 tabular-nums ${toneFor(f.tone)}`}>
                  {f.value}
                </span>
              </li>
            ))}
          </ul>

          <h2 className="mt-8 font-display text-xl font-semibold text-ink-50">Open risks</h2>
          <ul className="mt-4 space-y-3">
            <li className="panel p-5 border-l-[3px] border-l-alarm-400">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-base font-semibold text-ink-50">Opening act rehearsal at the OAT (task N08)</h3>
                <span className="text-sm font-medium text-alarm-300 shrink-0">High, no slack</span>
              </div>
              <p className="mt-1.5 text-sm text-ink-300 max-w-[70ch]">
                Expected to finish at 09:45, exactly when doors open. Any delay in the sound check pushes back the
                opening ceremony.
              </p>
            </li>
            <li className="panel p-5 border-l-[3px] border-l-caution-400">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-base font-semibold text-ink-50">Open Air Theatre capacity and weather</h3>
                <span className="text-sm font-medium text-caution-300 shrink-0">Medium, 600 seats</span>
              </div>
              <p className="mt-1.5 text-sm text-ink-300 max-w-[70ch]">
                Three sessions now run outdoors. Rain risk is 12% with a clear sky; the canopy rig is waiting in the
                store.
              </p>
            </li>
          </ul>
        </div>

        {/* Plan health + modules */}
        <aside className="col-span-12 lg:col-span-5 space-y-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink-50">Plan health</h2>
            <div className="mt-4 panel p-5 space-y-4">
              {[
                { l: "Sessions placed without clashes", v: 98 },
                { l: "Hard constraints met", v: 100 },
                { l: "Notices delivered", v: 92 },
              ].map((m) => (
                <div key={m.l}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-ink-300">{m.l}</span>
                    <span className="font-display font-semibold text-ink-100 tabular-nums">{m.v}%</span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-ink-300" style={{ width: `${m.v}%` }} />
                  </div>
                </div>
              ))}
              <p className="text-xs text-ink-500 pt-1">Planners last ran a few seconds ago with no errors.</p>
            </div>
          </div>

          <nav aria-label="Modules">
            <h2 className="font-display text-xl font-semibold text-ink-50">Go to</h2>
            <ul className="mt-4 panel divide-y divide-white/[0.06]">
              {quickSections.map((sId) => {
                const c = NAV_CARDS[sId];
                if (!c) return null;
                const Icon = c.icon;
                return (
                  <li key={sId}>
                    <button
                      onClick={() => onNavigate(sId)}
                      className="w-full flex items-center gap-3.5 px-5 py-3 text-left hover:bg-white/[0.03] transition-colors duration-100 group"
                    >
                      <Icon className="w-4 h-4 text-ink-500 shrink-0" strokeWidth={1.75} />
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium text-ink-100">{c.title}</span>
                        <span className="block text-xs text-ink-500 truncate">{c.desc}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-ink-600 group-hover:text-ink-300 transition-colors" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      </section>
    </div>
  );
};
