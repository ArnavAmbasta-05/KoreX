import React, { useState, useEffect } from "react";
import {
  Users,
  Tv,
  MapPin,
  AlertTriangle,
  CloudRain,
  Search,
} from "lucide-react";
import { SectionHeader, Pill } from "./ui";
import { SeatingPlan } from "./illustrations";

export interface VenueDetail {
  id: string;
  name: string;
  campus: string;
  building: string;
  capacity: number;
  currentOccupancy: number;
  type: "Indoor Auditorium" | "Outdoor Amphitheatre" | "Seminar Hall" | "Lecture Complex";
  status: "disrupted" | "active" | "standby" | "weather_warning";
  disruptionReason?: string;
  requiredStaff: {
    stageLead: number;
    avTechnicians: number;
    volunteers: number;
    security: number;
  };
  equipmentInventory: string[];
  powerBackup: string;
  coordinates: { lat: number; lng: number };
  weatherSensors?: {
    temp: string;
    rainRisk: string;
    windSpeed: string;
  };
}

import { getApiUrl } from "../lib/api";

export const VenuesView: React.FC = () => {
  const [venues, setVenues] = useState<VenueDetail[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedVenue, setSelectedVenue] = useState<VenueDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Load venues from the backend scenario service (same source the solver uses).
  useEffect(() => {
    fetch(getApiUrl("/api/v1/scenario/venues"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: VenueDetail[]) => {
        setVenues(data);
        setSelectedVenue(data[0] ?? null);
        setLoadError(null);
      })
      .catch((err) => {
        console.error("Failed to load venues:", err);
        setLoadError("Unable to load venues from the operations API.");
      });
  }, []);

  useEffect(() => {
    // Fetch live meteorological telemetry for Patia, Bhubaneswar
    fetch(getApiUrl("/api/v1/weather/live-bhubaneswar"))
      .then((res) => res.json())
      .then((data) => {
        if (data && data.temperature_celsius) {
          setVenues((prev) =>
            prev.map((v) =>
              v.id === "ven_open_air"
                ? {
                    ...v,
                    weatherSensors: {
                      temp: `${data.temperature_celsius}°C`,
                      rainRisk: `${data.precipitation_mm_per_hr > 0 ? "Rain, " + data.precipitation_mm_per_hr + " mm/h" : "None"}`,
                      windSpeed: `${data.wind_speed_kmh} km/h`,
                    },
                  }
                : v
            )
          );
        }
      })
      .catch((err) => console.warn("Live weather background fetch:", err));
  }, []);

  const filteredVenues = venues.filter((venue) => {
    const matchesSearch =
      venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.campus.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.building.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || venue.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const TYPE_LABELS: Record<string, string> = {
    all: "All",
    "Indoor Auditorium": "Auditoriums",
    "Outdoor Amphitheatre": "Open air",
    "Seminar Hall": "Seminar halls",
    "Lecture Complex": "Lecture halls",
  };
  const staffTotal = (v: VenueDetail) =>
    v.requiredStaff.stageLead + v.requiredStaff.avTechnicians + v.requiredStaff.volunteers + v.requiredStaff.security;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Venues"
        subtitle="Every hall, auditorium and open-air stage on campus, with what each one holds and the crew it needs."
        right={
          <dl className="flex items-center gap-6 text-sm">
            <div>
              <dt className="text-ink-400">Total seats</dt>
              <dd className="font-display text-xl font-semibold text-ink-50 tabular-nums">
                {venues.reduce((sum, v) => sum + v.capacity, 0).toLocaleString("en-IN")}
              </dd>
            </div>
            <div>
              <dt className="text-ink-400">Venues</dt>
              <dd className="font-display text-xl font-semibold text-ink-50 tabular-nums">{venues.length}</dd>
            </div>
          </dl>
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
          <span className="sr-only">Search venues</span>
          <Search className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by venue, campus or building"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder-ink-500 focus:outline-none focus:border-steel-300"
          />
        </label>

        <div role="group" aria-label="Venue type" className="flex items-center gap-1 overflow-x-auto">
          {["all", "Indoor Auditorium", "Outdoor Amphitheatre", "Seminar Hall", "Lecture Complex"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              aria-pressed={typeFilter === t}
              className={`h-8 px-3 rounded text-sm whitespace-nowrap border transition-colors duration-100 ${
                typeFilter === t ? "bg-white/[0.08] text-ink-50 border-white/15" : "text-ink-400 hover:text-ink-100 border-transparent"}`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ul className="lg:col-span-7 space-y-3">
          {filteredVenues.map((venue) => {
            const isSelected = selectedVenue?.id === venue.id;
            const occupancyPct = Math.round((venue.currentOccupancy / venue.capacity) * 100);

            return (
              <li key={venue.id}>
                <button
                  type="button"
                  onClick={() => setSelectedVenue(venue)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-5 rounded-lg border transition-colors duration-100 ${
                    isSelected ? "bg-[var(--surface-2)] border-steel-300/50" : "bg-[var(--surface-1)] border-[var(--line)] hover:border-white/15"} ${
                    venue.status === "disrupted" ? "border-l-2 border-l-alarm-400" : ""}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink-50">{venue.name}</h3>
                        {venue.status === "disrupted" && <Pill tone="rose">Closed</Pill>}
                        {venue.status === "active" && <Pill tone="emerald">In use</Pill>}
                        {venue.status === "standby" && <Pill>Free</Pill>}
                        {venue.status === "weather_warning" && <Pill tone="amber">Weather warning</Pill>}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-ink-400 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-ink-500" />
                        <span>{venue.campus}, {venue.building}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display text-xl font-semibold text-ink-50 tabular-nums">{venue.capacity.toLocaleString("en-IN")}</div>
                      <div className="text-xs text-ink-500">seats</div>
                    </div>
                  </div>

                  {venue.disruptionReason && (
                    <p className={`mt-3 text-sm ${venue.status === "disrupted" ? "text-alarm-200" : "text-ink-300"}`}>{venue.disruptionReason}</p>
                  )}

                  <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-400">
                    <div className="flex items-center gap-4">
                      <span>Crew <span className="text-ink-200 tabular-nums">{staffTotal(venue)}</span></span>
                      <span>Equipment <span className="text-ink-200 tabular-nums">{venue.equipmentInventory.length}</span></span>
                    </div>
                    {venue.currentOccupancy > 0 && (
                      <span>
                        <span className="text-ink-200 tabular-nums">{venue.currentOccupancy.toLocaleString("en-IN")}</span> seated, {occupancyPct}%
                      </span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lg:col-span-5">
          {selectedVenue ? (
            <aside className="panel p-6 sticky top-6 space-y-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-sm text-ink-400">
                  <span>{selectedVenue.type}</span>
                  <span className="font-mono text-xs text-ink-500">{selectedVenue.id}</span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-ink-50">{selectedVenue.name}</h2>
                <p className="text-sm text-ink-400">{selectedVenue.campus}, {selectedVenue.building}</p>
              </div>

              <figure className="rounded-md border border-white/5 bg-ink-950/50 p-4">
                <SeatingPlan className="w-full h-auto max-h-28" />
                <figcaption className="mt-2 text-xs text-ink-500">
                  {selectedVenue.capacity.toLocaleString("en-IN")} seats
                  {selectedVenue.currentOccupancy > 0 && `, ${selectedVenue.currentOccupancy.toLocaleString("en-IN")} taken`}
                </figcaption>
              </figure>

              {selectedVenue.weatherSensors && (
                <section className="space-y-2">
                  <h3 className="text-sm font-semibold text-ink-100 flex items-center gap-1.5">
                    <CloudRain className="w-4 h-4 text-ink-400" />
                    Weather now
                  </h3>
                  <dl className="grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-ink-500">Temperature</dt>
                      <dd className="text-ink-100">{selectedVenue.weatherSensors.temp}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-500">Rain</dt>
                      <dd className="text-ink-100">{selectedVenue.weatherSensors.rainRisk}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-500">Wind</dt>
                      <dd className="text-ink-100">{selectedVenue.weatherSensors.windSpeed}</dd>
                    </div>
                  </dl>
                </section>
              )}

              <section className="space-y-2">
                <h3 className="text-sm font-semibold text-ink-100 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-ink-400" />
                  Crew needed
                </h3>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                  {[
                    ["Stage leads", selectedVenue.requiredStaff.stageLead],
                    ["AV technicians", selectedVenue.requiredStaff.avTechnicians],
                    ["Volunteers", selectedVenue.requiredStaff.volunteers],
                    ["Security", selectedVenue.requiredStaff.security],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex justify-between border-b border-white/5 py-1.5">
                      <dt className="text-ink-400">{k}</dt>
                      <dd className="text-ink-100 tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-semibold text-ink-100 flex items-center gap-1.5">
                  <Tv className="w-4 h-4 text-ink-400" />
                  Equipment
                </h3>
                <ul className="text-sm text-ink-200 space-y-1 list-disc pl-5 marker:text-ink-600">
                  {selectedVenue.equipmentInventory.map((eq, i) => (
                    <li key={i}>{eq}</li>
                  ))}
                </ul>
              </section>

              <section className="pt-4 border-t border-white/5 text-sm">
                <h3 className="text-ink-400">Backup power</h3>
                <p className="text-ink-200 mt-0.5">{selectedVenue.powerBackup}</p>
              </section>
            </aside>
          ) : (
            <div className="panel p-12 text-center text-sm text-ink-500">
              Select a venue to see its seating, crew and equipment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
