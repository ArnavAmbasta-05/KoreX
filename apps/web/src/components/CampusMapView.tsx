import React, { useState } from "react";
import {
  MapPin,
  ExternalLink,
  Navigation,
  Footprints,
  Bus,
  AlertTriangle,
} from "lucide-react";
import { CampusPlan } from "./illustrations";
import { SectionHeader } from "./ui";

export interface GISMarker {
  id: string;
  name: string;
  campus: string;
  category: "auditorium" | "oat" | "shuttle" | "gate" | "corridor";
  status: "disrupted" | "active" | "standby" | "warning";
  lat: number;
  lng: number;
  capacity?: number;
  currentCount?: number;
  details: string;
  googleMapsUrl: string;
  googleMapsDirectionsUrl: string;
  walkingDistanceMetersFromMainAud: number;
  walkingTimeMinutesFromMainAud: number;
  shuttleTimeMinutesFromMainAud: number;
}

export const KIIT_GIS_LOCATIONS: GISMarker[] = [
  {
    id: "ven_main_aud",
    name: "Main Auditorium (Campus 6)",
    campus: "Campus 6 — International Convention Wing",
    category: "auditorium",
    status: "disrupted",
    lat: 20.3540,
    lng: 85.8180,
    capacity: 500,
    currentCount: 0,
    details: "Closed: the Estate Office reported a ceiling AC leak at 08:00 IST. Four sessions have to move.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Auditorium+Campus+6+KIIT+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&destination=20.3540,85.8180",
    walkingDistanceMetersFromMainAud: 0,
    walkingTimeMinutesFromMainAud: 0,
    shuttleTimeMinutesFromMainAud: 0,
  },
  {
    id: "ven_open_air",
    name: "Open Air Theatre (OAT)",
    campus: "Campus 6 — Rose Garden Complex",
    category: "oat",
    status: "active",
    lat: 20.3552,
    lng: 85.8188,
    capacity: 600,
    currentCount: 570,
    details: "Now hosting the Opening Ceremony and the valedictory. A rain canopy is on standby.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Open+Air+Theatre+KIIT+Campus+6+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&origin=20.3540,85.8180&destination=20.3552,85.8188",
    walkingDistanceMetersFromMainAud: 120,
    walkingTimeMinutesFromMainAud: 1.5,
    shuttleTimeMinutesFromMainAud: 1,
  },
  {
    id: "ven_seminar",
    name: "Campus 7 Auditorium / Seminar Hall",
    campus: "Campus 7 — Technology Core",
    category: "auditorium",
    status: "active",
    lat: 20.3582,
    lng: 85.8210,
    capacity: 250,
    currentCount: 180,
    details: "Now hosting the AI in FinTech keynote. PA system is set up.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Campus+7+Auditorium+KIIT+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&origin=20.3540,85.8180&destination=20.3582,85.8210",
    walkingDistanceMetersFromMainAud: 450,
    walkingTimeMinutesFromMainAud: 5.0,
    shuttleTimeMinutesFromMainAud: 2,
  },
  {
    id: "ven_ksac_chintan",
    name: "Chintan Auditorium (KSAC)",
    campus: "Campus 15 — Student Activity Centre",
    category: "auditorium",
    status: "standby",
    lat: 20.3620,
    lng: 85.8242,
    capacity: 200,
    currentCount: 95,
    details: "Free as a backup hall. Set up for live streaming.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=KIIT+Student+Activity+Centre+KSAC+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&origin=20.3540,85.8180&destination=20.3620,85.8242",
    walkingDistanceMetersFromMainAud: 850,
    walkingTimeMinutesFromMainAud: 9.0,
    shuttleTimeMinutesFromMainAud: 3,
  },
  {
    id: "ven_multipurpose",
    name: "Multipurpose Hall (Campus 6)",
    campus: "Campus 6 — Indoor Sports Block",
    category: "auditorium",
    status: "standby",
    lat: 20.3548,
    lng: 85.8172,
    capacity: 350,
    currentCount: 0,
    details: "Indoor backup stage in case of evening lightning.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Campus+6+Indoor+Stadium+KIIT+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&origin=20.3540,85.8180&destination=20.3548,85.8172",
    walkingDistanceMetersFromMainAud: 110,
    walkingTimeMinutesFromMainAud: 1.0,
    shuttleTimeMinutesFromMainAud: 1,
  },
  {
    id: "ven_campus3_conf",
    name: "Campus 3 Conference Hall",
    campus: "Campus 3 — Civil / Mechanical Wing",
    category: "auditorium",
    status: "active",
    lat: 20.3518,
    lng: 85.8145,
    capacity: 150,
    currentCount: 110,
    details: "Breakout sessions and speaker green rooms.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=KIIT+Campus+3+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&destination=20.3518,85.8145",
    walkingDistanceMetersFromMainAud: 650,
    walkingTimeMinutesFromMainAud: 7.0,
    shuttleTimeMinutesFromMainAud: 3,
  },
  {
    id: "m_shuttle_1",
    name: "EV Shuttle Loop #1 (Campus 6 <-> 7)",
    campus: "Main Transit Loop",
    category: "shuttle",
    status: "active",
    lat: 20.3560,
    lng: 85.8195,
    capacity: 25,
    currentCount: 18,
    details: "A shuttle every 3 minutes between Campus 6 and Campus 7 for attendees of moved sessions.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=KIIT+Road+Campus+6+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&destination=20.3560,85.8195",
    walkingDistanceMetersFromMainAud: 250,
    walkingTimeMinutesFromMainAud: 3.0,
    shuttleTimeMinutesFromMainAud: 1,
  },
  {
    id: "m_bus_standby",
    name: "Coach Bus A (Active Dispatch)",
    campus: "KIIT Road — Bay 4 Terminal",
    category: "shuttle",
    status: "active",
    lat: 20.3570,
    lng: 85.8205,
    capacity: 50,
    currentCount: 32,
    details: "Extra shuttle between the KP-6 hostels, Campus 6 and Campus 7.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=KIIT+Campus+7+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&destination=20.3570,85.8205",
    walkingDistanceMetersFromMainAud: 350,
    walkingTimeMinutesFromMainAud: 4.0,
    shuttleTimeMinutesFromMainAud: 1,
  },
  {
    id: "m_gate_1",
    name: "Gate 1 (Campus 6 Main VIP Gate)",
    campus: "Campus 6 — Main Entry",
    category: "gate",
    status: "active",
    lat: 20.3535,
    lng: 85.8175,
    details: "Entry counters are on: 380 people scanned in for the Opening Ceremony.",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=KIIT+Campus+6+Gate+1+Bhubaneswar",
    googleMapsDirectionsUrl: "https://www.google.com/maps/dir/?api=1&destination=20.3535,85.8175",
    walkingDistanceMetersFromMainAud: 80,
    walkingTimeMinutesFromMainAud: 1.0,
    shuttleTimeMinutesFromMainAud: 1,
  },
];

export const CampusMapView: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<GISMarker | null>(KIIT_GIS_LOCATIONS[0]);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [mapStyle, setMapStyle] = useState<"satellite" | "streets" | "plan">("streets");

  const filteredLocations = KIIT_GIS_LOCATIONS.filter((loc) => {
    if (activeFilter === "all") return true;
    return loc.category === activeFilter;
  });

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    selectedLocation
      ? `${selectedLocation.name}, KIIT University, Bhubaneswar`
      : "KIIT University Campus 6 Bhubaneswar"
  )}&t=${mapStyle === "satellite" ? "k" : "m"}&z=17&ie=UTF8&iwloc=&output=embed`;

  const FILTERS = [
    { id: "all", label: "All" },
    { id: "auditorium", label: "Auditoriums" },
    { id: "oat", label: "Open air" },
    { id: "shuttle", label: "Shuttle stops" },
    { id: "gate", label: "Gates" },
  ];
  const segBtn = (active: boolean) =>
    `h-8 px-3 rounded text-sm whitespace-nowrap border transition-colors duration-100 ${
      active ? "bg-white/[0.08] text-ink-50 border-white/15" : "text-ink-400 hover:text-ink-100 border-transparent"}`;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Campus map"
        subtitle="Where each venue, gate and shuttle stop is, and how far it is from the closed Main Auditorium."
        right={
          <div role="group" aria-label="Show on map" className="flex items-center gap-1 overflow-x-auto">
            {FILTERS.map((f) => (
              <button key={f.id} onClick={() => setActiveFilter(f.id)} aria-pressed={activeFilter === f.id} className={segBtn(activeFilter === f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/5">
              <div className="flex items-center gap-2 text-sm min-w-0">
                <MapPin className="w-4 h-4 text-ink-400 shrink-0" />
                <span className="text-ink-50 truncate">{selectedLocation ? selectedLocation.name : "KIIT University"}</span>
                {selectedLocation && (
                  <span className="font-mono text-xs text-ink-500 hidden sm:inline">
                    {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}
                  </span>
                )}
              </div>
              <div role="group" aria-label="Map type" className="flex items-center gap-1 shrink-0">
                <button onClick={() => setMapStyle("streets")} aria-pressed={mapStyle === "streets"} className={segBtn(mapStyle === "streets")}>Map</button>
                <button onClick={() => setMapStyle("satellite")} aria-pressed={mapStyle === "satellite"} className={segBtn(mapStyle === "satellite")}>Satellite</button>
                <button onClick={() => setMapStyle("plan")} aria-pressed={mapStyle === "plan"} className={segBtn(mapStyle === "plan")}>Site plan</button>
              </div>
            </div>

            <div className="relative w-full h-[540px] bg-ink-950">
              {mapStyle === "plan" ? (
                <div className="w-full h-full p-6 flex items-center justify-center">
                  <CampusPlan className="w-full h-full" />
                </div>
              ) : (
                <iframe
                  title={`Google Maps: ${selectedLocation ? selectedLocation.name : "KIIT University"}`}
                  src={googleMapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {selectedLocation ? (
            <aside className="panel p-6 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-sm text-ink-400">
                  <span className="capitalize">{selectedLocation.category === "oat" ? "Open air" : selectedLocation.category}</span>
                  <span className="font-mono text-xs text-ink-500">
                    {selectedLocation.lat.toFixed(4)}° N, {selectedLocation.lng.toFixed(4)}° E
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-ink-50">{selectedLocation.name}</h2>
                <p className="text-sm text-ink-400">{selectedLocation.campus}</p>
              </div>

              <p
                className={`text-sm leading-relaxed ${
                  selectedLocation.status === "disrupted"
                    ? "px-4 py-3 rounded-md bg-alarm-500/10 border border-alarm-400/30 text-alarm-200"
                    : "text-ink-200"}`}
              >
                {selectedLocation.status === "disrupted" && <AlertTriangle className="w-4 h-4 inline mr-1.5 -mt-0.5" />}
                {selectedLocation.details}
              </p>

              <section className="space-y-2">
                <h3 className="text-sm font-semibold text-ink-100">From the Main Auditorium</h3>
                <dl className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-ink-500 flex items-center gap-1"><Footprints className="w-3 h-3" /> Distance</dt>
                    <dd className="font-display text-lg font-semibold text-ink-50 tabular-nums">{selectedLocation.walkingDistanceMetersFromMainAud} m</dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">On foot</dt>
                    <dd className="font-display text-lg font-semibold text-ink-50 tabular-nums">{selectedLocation.walkingTimeMinutesFromMainAud} min</dd>
                  </div>
                  <div>
                    <dt className="text-ink-500 flex items-center gap-1"><Bus className="w-3 h-3" /> By shuttle</dt>
                    <dd className="font-display text-lg font-semibold text-ink-50 tabular-nums">{selectedLocation.shuttleTimeMinutesFromMainAud} min</dd>
                  </div>
                </dl>
              </section>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-white/5">
                <a
                  href={selectedLocation.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold transition-colors duration-100"
                >
                  <MapPin className="w-4 h-4" />
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={selectedLocation.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-9 px-3.5 rounded-md border border-white/10 hover:border-white/20 text-sm text-ink-200 hover:text-ink-50 transition-colors duration-100"
                >
                  <Navigation className="w-4 h-4" />
                  Directions
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </aside>
          ) : (
            <div className="panel p-12 text-center text-sm text-ink-500">
              Select a place to see how far it is from the Main Auditorium.
            </div>
          )}

          <section className="panel">
            <h3 className="px-4 pt-4 pb-2 text-sm font-semibold text-ink-100">
              Places <span className="text-ink-500 font-normal tabular-nums">{filteredLocations.length}</span>
            </h3>
            <ul className="max-h-60 overflow-y-auto pb-2">
              {filteredLocations.map((loc) => {
                const active = selectedLocation?.id === loc.id;
                return (
                  <li key={loc.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedLocation(loc)}
                      aria-pressed={active}
                      className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 text-sm transition-colors duration-100 ${
                        active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"}`}
                    >
                      <span className={`truncate ${active ? "text-ink-50" : "text-ink-200"}`}>
                        {loc.status === "disrupted" && <span className="inline-block w-1.5 h-1.5 rounded-full bg-alarm-400 mr-2 align-middle" />}
                        {loc.name}
                      </span>
                      <span className="text-ink-500 tabular-nums shrink-0">{loc.walkingDistanceMetersFromMainAud} m</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
