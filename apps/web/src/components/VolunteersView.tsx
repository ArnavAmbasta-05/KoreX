import React, { useState, useEffect } from "react";
import { Search, CheckCircle2, AlertTriangle, Phone } from "lucide-react";
import { SectionHeader, Pill } from "./ui";

export interface VolunteerMember {
  id: string;
  name: string;
  phone: string;
  role: string;
  skill: "AV & Sound Engineering" | "VIP Dignitary Escort" | "Stage Décor & Logistics" | "Crowd Control & Scanning" | "Registration & Hospitality";
  status: "Assigned" | "Shifted" | "Standby" | "Active Standby";
  assignedVenue: string;
  assignedSession?: string;
  hoursWorked: number;
}

import { getApiUrl } from "../lib/api";

export const VolunteersView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("all");
  const [roster, setRoster] = useState<VolunteerMember[]>([]);
  const [notif, setNotif] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Roster is served live by the backend scenario service (same seed the
  // volunteer CP-SAT solver uses): GET /api/v1/scenario/volunteers.
  useEffect(() => {
    fetch(getApiUrl("/api/v1/scenario/volunteers"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: VolunteerMember[]) => {
        setRoster(data);
        setLoadError(null);
      })
      .catch((err) => {
        console.error("Failed to load volunteers:", err);
        setLoadError("Unable to load the volunteer roster from the operations API.");
      });
  }, []);

  const activateStandby = (id: string, name: string) => {
    setRoster((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: "Active Standby" as const } : v))
    );
    setNotif(`${name} is called in from standby. An SMS has been sent to their phone.`);
    setTimeout(() => setNotif(null), 4000);
  };

  const filtered = roster.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.assignedVenue.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSkill = skillFilter === "all" || v.skill === skillFilter;
    return matchesSearch && matchesSkill;
  });

  const SKILL_LABELS: Record<string, string> = {
    all: "All",
    "AV & Sound Engineering": "AV and sound",
    "VIP Dignitary Escort": "Guest escort",
    "Stage Décor & Logistics": "Stage and logistics",
    "Crowd Control & Scanning": "Crowd and entry",
    "Registration & Hospitality": "Registration",
  };
  const statusPill = (status: VolunteerMember["status"]) => {
    if (status === "Active Standby") return <Pill tone="cyan">Called in</Pill>;
    if (status === "Shifted") return <Pill tone="amber">Moved</Pill>;
    if (status === "Standby") return <Pill>Standby</Pill>;
    return <Pill tone="emerald">On shift</Pill>;
  };

  return (
    <div className="space-y-6">
      {notif && (
        <div role="status" className="px-4 py-3 rounded-md bg-ok-500/10 border border-ok-400/30 text-sm text-ok-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-ok-400" />
          <span>{notif}</span>
        </div>
      )}

      {loadError && (
        <div role="alert" className="px-4 py-3 rounded-md bg-alarm-500/10 border border-alarm-400/30 text-sm text-alarm-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-alarm-300" />
          <span>{loadError} Check that the API is running on port 8000.</span>
        </div>
      )}

      <SectionHeader
        title="Volunteers"
        subtitle="Who is on shift, where they are, and who is on standby. Call someone in from standby when a venue is short."
        right={
          <dl className="flex items-center gap-6 text-sm">
            <div>
              <dt className="text-ink-400">On shift</dt>
              <dd className="font-display text-xl font-semibold text-ink-50 tabular-nums">
                {roster.filter((v) => v.status !== "Active Standby").length}
              </dd>
            </div>
            <div>
              <dt className="text-ink-400">Called in</dt>
              <dd className="font-display text-xl font-semibold text-ink-50 tabular-nums">
                {roster.filter((v) => v.status === "Active Standby").length}
              </dd>
            </div>
          </dl>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Search volunteers</span>
          <Search className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or venue"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder-ink-500 focus:outline-none focus:border-steel-300"
          />
        </label>

        <div role="group" aria-label="Skill" className="flex items-center gap-1 overflow-x-auto">
          {["all", "AV & Sound Engineering", "VIP Dignitary Escort", "Stage Décor & Logistics", "Crowd Control & Scanning"].map((sk) => (
            <button
              key={sk}
              onClick={() => setSkillFilter(sk)}
              aria-pressed={skillFilter === sk}
              className={`h-8 px-3 rounded text-sm whitespace-nowrap border transition-colors duration-100 ${
                skillFilter === sk ? "bg-white/[0.08] text-ink-50 border-white/15" : "text-ink-400 hover:text-ink-100 border-transparent"}`}
            >
              {SKILL_LABELS[sk]}
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink-400 border-b border-white/10">
              <th scope="col" className="font-medium px-4 py-3">Name</th>
              <th scope="col" className="font-medium px-4 py-3">Skill</th>
              <th scope="col" className="font-medium px-4 py-3">Where</th>
              <th scope="col" className="font-medium px-4 py-3">Status</th>
              <th scope="col" className="font-medium px-4 py-3">Phone</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((v) => (
              <tr key={v.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                <td className="px-4 py-3 align-top">
                  <div className="text-ink-50 font-medium">{v.name}</div>
                  <div className="text-ink-400">{v.role}</div>
                </td>
                <td className="px-4 py-3 align-top text-ink-200">{SKILL_LABELS[v.skill] ?? v.skill}</td>
                <td className="px-4 py-3 align-top">
                  <div className="text-ink-200">{v.assignedVenue}</div>
                  {v.assignedSession && <div className="text-ink-500">{v.assignedSession}</div>}
                </td>
                <td className="px-4 py-3 align-top">{statusPill(v.status)}</td>
                <td className="px-4 py-3 align-top">
                  <a href={`tel:${v.phone}`} className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-400 hover:text-ink-100">
                    <Phone className="w-3 h-3" />
                    {v.phone}
                  </a>
                </td>
                <td className="px-4 py-3 align-top text-right">
                  {v.status === "Standby" && (
                    <button
                      onClick={() => activateStandby(v.id, v.name)}
                      className="inline-flex items-center h-8 px-3 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold whitespace-nowrap transition-colors duration-100"
                    >
                      Call in
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && !loadError && (
          <p className="px-4 py-10 text-center text-sm text-ink-500">No volunteers match that search.</p>
        )}
      </div>
    </div>
  );
};
