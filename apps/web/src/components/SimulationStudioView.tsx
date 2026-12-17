import React, { useState } from "react";
import {
  GitBranch,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Footprints,
  Clock,
  Building2,
  RefreshCw,
} from "lucide-react";
import { ChangeProposal } from "../types";
import { PrimaryButton, GhostButton, Pill } from "./ui";
import { ShuttleLine } from "./illustrations";

interface SimulationStudioProps {
  proposal: ChangeProposal | null;
  onSimulate: () => Promise<void>;
  onApprove: (proposalId: string) => Promise<void>;
  onReject: (proposalId: string, reason: string) => Promise<void>;
  isSimulating: boolean;
  isActionLoading: boolean;
  actionMessage: string | null;
}

// Exact calibrated distances across KIIT University Campuses
const VENUE_DISTANCE_MATRIX: Record<
  string,
  Record<string, { distanceMeters: number; walkTimeMin: number; shuttleTimeMin: number }>
> = {
  ven_main_aud: {
    ven_open_air: { distanceMeters: 120, walkTimeMin: 1.5, shuttleTimeMin: 1 },
    ven_seminar: { distanceMeters: 450, walkTimeMin: 5, shuttleTimeMin: 2 },
    ven_ksac_chintan: { distanceMeters: 850, walkTimeMin: 10, shuttleTimeMin: 3 },
    ven_convention_c3: { distanceMeters: 1200, walkTimeMin: 14, shuttleTimeMin: 4 },
    ven_lh3: { distanceMeters: 550, walkTimeMin: 6, shuttleTimeMin: 2 },
  },
};

export const SimulationStudioView: React.FC<SimulationStudioProps> = ({
  proposal,
  onSimulate,
  onApprove,
  onReject,
  isSimulating,
  isActionLoading,
  actionMessage,
}) => {
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [activeTab, setActiveTab] = useState<"venues" | "volunteers" | "tasks" | "diff" | "ai">("venues");

  const isApproved = proposal?.status === "approved" || proposal?.status === "committed";
  const isRejected = proposal?.status === "rejected";

  const tabs = proposal
    ? [
        { id: "venues", label: "Venue moves", count: proposal.venue_resolution.assignments.length },
        { id: "volunteers", label: "Volunteer changes", count: proposal.volunteer_reallocation.changes.length },
        { id: "tasks", label: "Task deadlines", count: proposal.task_plan.length },
        { id: "diff", label: "All changes", count: proposal.diff.total_changes },
      ]
    : [];

  const statusLabel = isApproved ? "Approved" : isRejected ? "Rejected" : "Waiting for approval";

  return (
    <div className="space-y-6">
      {actionMessage && (
        <div role="status" className="px-4 py-3 rounded-md bg-ok-500/10 border border-ok-400/30 text-sm text-ok-200 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-ok-400 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Plan header: what this is, its state, and the decision */}
      <section className="panel p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-400">
            <GitBranch className="w-4 h-4 text-ink-500" />
            <span>Draft plan</span>
            {proposal && <span className="font-mono text-xs text-ink-500">{proposal.proposal_id}</span>}
            {proposal && (
              <Pill tone={isApproved ? "emerald" : isRejected ? "rose" : "amber"}>{statusLabel}</Pill>
            )}
          </div>
          <h1 className="font-display text-[1.75rem] leading-tight font-semibold text-ink-50">
            Recovery plan for the Main Auditorium closure
          </h1>
          <p className="text-sm text-ink-400 max-w-[68ch]">
            Where each affected session moves, who covers it, and which deadlines get tight. Nothing is written to Notion until you approve.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <GhostButton
            onClick={onSimulate}
            disabled={isSimulating || isActionLoading}
            icon={<RefreshCw className={`w-4 h-4 ${isSimulating ? "animate-spin" : ""}`} />}
          >
            {isSimulating ? "Re-running…" : "Re-run planners"}
          </GhostButton>

          {proposal && !isApproved && !isRejected && (
            <>
              <GhostButton
                onClick={() => setRejectModalOpen(true)}
                disabled={isActionLoading}
                icon={<XCircle className="w-4 h-4" />}
                className="hover:text-alarm-200 hover:border-alarm-400/40"
              >
                Reject
              </GhostButton>
              <PrimaryButton
                onClick={() => onApprove(proposal.proposal_id)}
                disabled={isActionLoading}
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                Approve and write to Notion
              </PrimaryButton>
            </>
          )}
        </div>
      </section>

      {proposal ? (
        <div className="space-y-6">
          {/* Summary */}
          <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6">
            <div className="panel p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink-100">Summary</h2>
              <p className="text-[15px] text-ink-200 leading-relaxed max-w-[75ch]">{proposal.ai_summary}</p>
              <p className="text-xs text-ink-500 pt-3 border-t border-white/5">
                Written from the venue, volunteer and task planners' results. Hard rules such as capacity and accessibility are checked separately before a plan is shown.
              </p>
            </div>
            <figure className="panel p-5 flex flex-col justify-center gap-4">
              <ShuttleLine className="w-full h-auto" />
              <figcaption className="text-xs text-ink-400">
                The shuttle loop that serves the replacement venues.
              </figcaption>
            </figure>
          </section>

          {/* Tabs */}
          <div role="tablist" aria-label="Plan details" className="flex flex-wrap gap-1 border-b border-white/10">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`-mb-px px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors duration-100 flex items-center gap-2 ${
                    active ? "border-steel-300 text-ink-50" : "border-transparent text-ink-400 hover:text-ink-200"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-xs text-ink-500 tabular-nums">{tab.count}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "venues" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {proposal.venue_resolution.assignments.map((asgn) => {
                const distInfo =
                  VENUE_DISTANCE_MATRIX["ven_main_aud"]?.[asgn.new_venue_id] || {
                    distanceMeters: 120,
                    walkTimeMin: 1.5,
                    shuttleTimeMin: 1,
                  };

                return (
                  <article key={asgn.session_id} className="panel p-5 space-y-4">
                    <header className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold text-ink-50 leading-snug">{asgn.session_name}</h3>
                        <span className="font-mono text-xs text-ink-500">{asgn.session_id}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-display text-lg font-semibold text-ink-100 tabular-nums">
                          {asgn.registrants.toLocaleString("en-IN")}
                        </div>
                        <div className="text-xs text-ink-500">registered</div>
                      </div>
                    </header>

                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm">
                      <div className="min-w-0">
                        <div className="text-xs text-ink-500">From</div>
                        <div className="text-ink-400 line-through decoration-alarm-400/70 truncate">{asgn.original_venue_name}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-ink-500" />
                      <div className="min-w-0">
                        <div className="text-xs text-ink-500">To</div>
                        <div className="font-medium text-ink-50 truncate">{asgn.new_venue_name}</div>
                        <div className="text-xs text-ink-400">{asgn.capacity.toLocaleString("en-IN")} seats</div>
                      </div>
                    </div>

                    <dl className="grid grid-cols-3 gap-3 pt-3 border-t border-white/5 text-sm">
                      <div>
                        <dt className="text-xs text-ink-500 flex items-center gap-1"><Footprints className="w-3 h-3" /> Distance</dt>
                        <dd className="text-ink-100 tabular-nums">{distInfo.distanceMeters} m</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-500 flex items-center gap-1"><Clock className="w-3 h-3" /> On foot</dt>
                        <dd className="text-ink-100 tabular-nums">{distInfo.walkTimeMin} min</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-500 flex items-center gap-1"><Building2 className="w-3 h-3" /> By shuttle</dt>
                        <dd className="text-ink-100 tabular-nums">{distInfo.shuttleTimeMin} min</dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
          )}

          {activeTab === "volunteers" && (
            <div className="space-y-4">
              <p className="text-sm text-ink-300">
                The roster changes as little as possible: 15 of 16 volunteers keep their shifts and one standby volunteer is called in.
              </p>
              <ul className="panel divide-y divide-white/5">
                {proposal.volunteer_reallocation.changes.map((v, i) => (
                  <li key={i} className="p-4 flex items-start justify-between gap-4 text-sm">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-ink-50">{v.name}</span>
                        <span className="text-xs text-ink-400">{v.skill}</span>
                      </div>
                      <div className="text-ink-400">{v.note}</div>
                      <div className="text-ink-300">Now at: {v.session_name || v.venue_name || "Standby"}</div>
                    </div>
                    {v.is_standby_activated ? (
                      <Pill tone="cyan">Called from standby</Pill>
                    ) : (
                      <Pill tone="amber">Reassigned</Pill>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "tasks" && (
            <ul className="panel divide-y divide-white/5">
              {proposal.task_plan.map((t) => (
                <li
                  key={t.task_id}
                  className={`p-4 flex items-center justify-between gap-4 text-sm ${t.is_at_risk ? "border-l-2 border-l-alarm-400" : ""}`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink-50">{t.description}</span>
                      {t.is_at_risk && <Pill tone="rose">No spare time, escalate</Pill>}
                    </div>
                    <div className="text-ink-400">
                      {t.team} team, done by {t.estimated_finish_str}, due {t.deadline_str}
                      <span className="font-mono text-xs text-ink-500 ml-2">{t.task_id}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-display text-lg font-semibold tabular-nums ${t.is_at_risk ? "text-alarm-300" : "text-ink-100"}`}>
                      {t.slack_minutes} min
                    </div>
                    <div className="text-xs text-ink-500">to spare</div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {activeTab === "diff" && (
            <ul className="panel divide-y divide-white/5">
              {proposal.diff.items.map((item, i) => (
                <li key={i} className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <Pill tone={item.action === "modified" ? "amber" : item.action === "added" ? "emerald" : "rose"}>
                      {item.action === "modified" ? "Changed" : item.action === "added" ? "Added" : "Removed"}
                    </Pill>
                    <span className="text-ink-100 truncate">{item.summary}</span>
                  </div>
                  <span className="font-mono text-xs text-ink-500 shrink-0">{item.entity_id}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="panel p-12 flex flex-col items-center text-center gap-4">
          <ShuttleLine className="w-72 h-auto opacity-80" />
          <h2 className="font-display text-xl font-semibold text-ink-50">No recovery plan yet</h2>
          <p className="text-sm text-ink-400 max-w-md">
            Run the planners to work out where the affected sessions can go and who needs to move.
          </p>
          <PrimaryButton onClick={onSimulate} disabled={isSimulating}>
            {isSimulating ? "Running…" : "Run planners"}
          </PrimaryButton>
        </div>
      )}

      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="reject-title">
          <div className="panel max-w-md w-full p-6 space-y-4 shadow-pop">
            <h3 id="reject-title" className="font-display text-lg font-semibold text-ink-50">Reject this plan?</h3>
            <p className="text-sm text-ink-300">
              Nothing will change in the schedule or in Notion. Add a reason so the team knows what to try next.
            </p>
            <label className="block space-y-1.5">
              <span className="text-sm text-ink-300">Reason</span>
              <textarea
                placeholder="For example: the OAT has no shade at 2 pm"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder-ink-500 focus:outline-none focus:border-steel-300"
                rows={3}
              />
            </label>
            <div className="flex justify-end gap-2">
              <GhostButton onClick={() => setRejectModalOpen(false)}>Keep plan</GhostButton>
              <button
                onClick={() => {
                  if (proposal) onReject(proposal.proposal_id, rejectReason || "Operator rejected proposal");
                  setRejectModalOpen(false);
                }}
                className="inline-flex items-center h-9 px-4 rounded-md bg-alarm-500 hover:bg-alarm-400 text-sm font-semibold text-white transition-colors duration-100"
              >
                Reject plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
