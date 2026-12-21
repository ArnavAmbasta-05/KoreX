import React, { useState, useEffect } from "react";
import {
  Clock,
  Mic,
  Bus,
  Search,
  AlertTriangle,
} from "lucide-react";
import { SectionHeader, Pill, GhostButton } from "./ui";

export interface ScheduledEvent {
  id: string;
  title: string;
  date: string;
  timeWindow: string;
  hostingSociety: string;
  speaker: {
    name: string;
    designation: string;
    arrivalGate: string;
    vipEscortAssigned: string;
  };
  originalVenue: string;
  currentVenue: string;
  isRelocated: boolean;
  registrantCount: number;
  hostelDistribution: {
    hostelName: string;
    count: number;
    shuttleRoute: string;
  }[];
  category: "Ceremony" | "Keynote" | "Panel Discussion" | "Workshop";
  status: "Scheduled" | "Relocated" | "In Progress" | "Completed";
}

import { getApiUrl } from "../lib/api";

export const ScheduleView: React.FC = () => {
  const [events, setEvents] = useState<ScheduledEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ScheduledEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSchedule = () => {
    setIsRefreshing(true);
    fetch(getApiUrl("/api/v1/scenario/sessions"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: ScheduledEvent[]) => {
        setEvents(data);
        setSelectedEvent((prev) => {
          if (data.length === 0) return null;
          if (!prev) return data[0];
          return data.find((ev) => ev.id === prev.id) ?? data[0];
        });
        setLoadError(null);
      })
      .catch((err) => {
        console.error("Failed to load schedule:", err);
        setLoadError("Unable to load the schedule from the operations API.");
      })
      .finally(() => setIsRefreshing(false));
  };

  // Initial load + periodic 5-second polling from live Notion backend
  useEffect(() => {
    fetchSchedule();
    const interval = setInterval(fetchSchedule, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.hostingSociety.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.speaker.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || ev.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const statusTone = (status: string) => {
    const s = status.toUpperCase();
    if (s === "CANCELLED") return "rose" as const;
    if (s === "RELOCATED") return "amber" as const;
    if (s === "IN PROGRESS") return "emerald" as const;
    return "slate" as const;
  };
  const CATEGORY_LABELS: Record<string, string> = {
    all: "All",
    Ceremony: "Ceremonies",
    Keynote: "Keynotes",
    "Panel Discussion": "Panels",
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Schedule for 15 October"
        subtitle="Each session with its speaker, venue and the hostels its audience travels from. Updates from Notion every five seconds."
        right={
          <div className="flex items-center gap-5">
            <div className="text-sm">
              <div className="text-ink-400">Registered</div>
              <div className="font-display text-xl font-semibold text-ink-50 tabular-nums">
                {events.reduce((sum, e) => sum + e.registrantCount, 0).toLocaleString("en-IN")}
              </div>
            </div>
            <GhostButton
              onClick={fetchSchedule}
              disabled={isRefreshing}
              title="Fetch the latest schedule from Notion"
              icon={<span className={`w-2 h-2 rounded-full ${isRefreshing ? "bg-steel-300" : "bg-ok-400"}`} />}
            >
              {isRefreshing ? "Updating…" : "Update from Notion"}
            </GhostButton>
          </div>
        }
      />

      {loadError && (
        <div role="alert" className="px-4 py-3 rounded-md bg-alarm-500/10 border border-alarm-400/30 text-sm text-alarm-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{loadError} Check that the API is running on port 8000.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Search the schedule</span>
          <Search className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by session, speaker or society"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder-ink-500 focus:outline-none focus:border-steel-300"
          />
        </label>

        <div role="group" aria-label="Session type" className="flex items-center gap-1 overflow-x-auto">
          {["all", "Ceremony", "Keynote", "Panel Discussion"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              aria-pressed={categoryFilter === cat}
              className={`h-8 px-3 rounded text-sm whitespace-nowrap border transition-colors duration-100 ${
                categoryFilter === cat ? "bg-white/[0.08] text-ink-50 border-white/15" : "text-ink-400 hover:text-ink-100 border-transparent"}`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Timeline: time on the left rail, session on the right */}
        <ol className="lg:col-span-7 relative">
          {filteredEvents.map((ev) => {
            const isSelected = selectedEvent?.id === ev.id;
            const [start, end] = ev.timeWindow.split(/\s*[-–]\s*/);
            return (
              <li key={ev.id} className="grid grid-cols-[72px_1fr] gap-4 pb-3">
                <div className="pt-5 text-right">
                  <div className="font-display text-lg font-semibold text-ink-100 tabular-nums leading-none">{start}</div>
                  {end && <div className="text-xs text-ink-500 tabular-nums mt-1">to {end.replace(" IST", "")}</div>}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-5 rounded-lg border transition-colors duration-100 ${
                    isSelected ? "bg-[var(--surface-2)] border-steel-300/50" : "bg-[var(--surface-1)] border-[var(--line)] hover:border-white/15"} ${
                    ev.isRelocated ? "border-l-2 border-l-caution-400" : ""}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm text-ink-400">{ev.hostingSociety}</div>
                      <h3 className="font-display text-lg font-semibold text-ink-50 leading-snug">{ev.title}</h3>
                    </div>
                    <Pill tone={statusTone(ev.status)} className="shrink-0">{ev.status}</Pill>
                  </div>

                  <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="min-w-0">
                      <dt className="text-ink-500">Speaker</dt>
                      <dd className="text-ink-100 truncate">{ev.speaker.name}</dd>
                      <dd className="text-ink-400 truncate">{ev.speaker.designation}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-ink-500">Venue</dt>
                      <dd className="text-ink-100 truncate">{ev.currentVenue}</dd>
                      {ev.isRelocated && (
                        <dd className="text-ink-500 line-through decoration-alarm-400/60 truncate">{ev.originalVenue}</dd>
                      )}
                    </div>
                  </dl>

                  <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between gap-3 text-sm text-ink-400">
                    <div className="flex items-center gap-4">
                      <span><span className="text-ink-200 tabular-nums">{ev.registrantCount.toLocaleString("en-IN")}</span> registered</span>
                      <span className="flex items-center gap-1"><Bus className="w-3.5 h-3.5 text-ink-500" />{ev.hostelDistribution.length} hostels</span>
                    </div>
                    <span className="text-xs text-ink-500 font-mono">{ev.id}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="lg:col-span-5">
          {selectedEvent ? (
            <aside className="panel p-6 sticky top-6 space-y-6">
              <div className="space-y-1">
                <div className="text-sm text-ink-400">{selectedEvent.category}</div>
                <h2 className="font-display text-2xl font-semibold text-ink-50 leading-tight">{selectedEvent.title}</h2>
                <div className="text-sm text-ink-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-ink-500" />
                  <span>{selectedEvent.timeWindow}, 15 October 2026</span>
                </div>
              </div>

              {selectedEvent.isRelocated && (
                <div className="px-4 py-3 rounded-md bg-caution-500/10 border border-caution-400/30 text-sm space-y-1">
                  <div className="font-medium text-caution-200 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Moved
                  </div>
                  <p className="text-ink-300">
                    Moved from {selectedEvent.originalVenue} to {selectedEvent.currentVenue} because of the Main Auditorium closure. All {selectedEvent.registrantCount.toLocaleString("en-IN")} registered students were sent an SMS.
                  </p>
                </div>
              )}

              <section className="space-y-2">
                <h3 className="text-sm font-semibold text-ink-100 flex items-center gap-1.5">
                  <Mic className="w-4 h-4 text-ink-400" />
                  Speaker arrival
                </h3>
                <div className="text-sm">
                  <div className="text-ink-100">{selectedEvent.speaker.name}</div>
                  <div className="text-ink-400">{selectedEvent.speaker.designation}</div>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm pt-2">
                  <div>
                    <dt className="text-ink-500">Arrives at</dt>
                    <dd className="text-ink-200">{selectedEvent.speaker.arrivalGate}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">Escort</dt>
                    <dd className="text-ink-200">{selectedEvent.speaker.vipEscortAssigned}</dd>
                  </div>
                </dl>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-semibold text-ink-100 flex items-center gap-1.5">
                  <Bus className="w-4 h-4 text-ink-400" />
                  Where the audience comes from
                </h3>
                <table className="w-full text-sm">
                  <thead className="sr-only">
                    <tr><th>Hostel</th><th>Shuttle</th><th>Students</th></tr>
                  </thead>
                  <tbody>
                    {selectedEvent.hostelDistribution.map((hostel, idx) => (
                      <tr key={idx} className="border-b border-white/5 last:border-0">
                        <td className="py-2 pr-3">
                          <div className="text-ink-100">{hostel.hostelName}</div>
                          <div className="text-xs text-ink-500">{hostel.shuttleRoute}</div>
                        </td>
                        <td className="py-2 text-right text-ink-100 tabular-nums align-top">{hostel.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </aside>
          ) : (
            <div className="panel p-12 text-center text-sm text-ink-500">
              Select a session to see its speaker and where the audience is coming from.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
