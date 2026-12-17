import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, ChevronDown, Bell, Check, LogOut, Info } from "lucide-react";
import { NavSection, NAV_META } from "./Sidebar";
import { ROLES, getRole } from "../lib/roles";

interface HeaderProps {
  currentRole: string;
  onRoleChange: (role: string) => void;
  /** Switch persona — routes through the login screen to re-authenticate. */
  onSwitchPersona: (role: string) => void;
  /** Sign out of the current persona. */
  onLogout: () => void;
  /** Open the public product features page. */
  onOpenFeatures: () => void;
  activeSection: NavSection;
  onRefresh: () => void;
  isSimulating: boolean;
}


function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onSwitchPersona,
  onLogout,
  onOpenFeatures,
  activeSection,
  onRefresh,
  isSimulating,
}) => {
  const role = getRole(currentRole);
  const clock = useClock();
  const [roleOpen, setRoleOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setRoleOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const notifications = [
    { t: "Main Auditorium marked unavailable", s: "Estate Office, 08:00", tone: "#d8524a" },
    { t: "4 sessions moved to the Open Air Theatre and Campus 7", s: "Venue planner, 08:01", tone: "#64b088" },
    { t: "Arjun Sharma called in for keynote AV", s: "Volunteer planner, 08:02", tone: "#98a1a9" },
  ];

  const menuClass =
    "absolute right-0 top-[calc(100%+6px)] bg-ink-900 border border-white/10 rounded-lg shadow-pop p-1.5 z-50 flex flex-col origin-top-right";

  return (
    <header
      ref={rootRef}
      className="relative z-30 h-14 shrink-0 px-5 md:px-8 flex items-center justify-between gap-4 border-b border-white/[0.07] bg-ink-950"
    >
      <div className="flex items-center gap-4 min-w-0">
        <h2 className="font-display text-lg font-semibold text-ink-50 truncate">{NAV_META[activeSection].label}</h2>
        <span className="hidden lg:inline-flex items-center gap-2 h-7 pl-2 pr-2.5 rounded bg-alarm-500/12 border border-alarm-500/30 text-xs text-alarm-200">
          <span className="live-dot alarm-blink bg-alarm-400" />
          1 active incident
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <div className="hidden xl:flex items-center gap-2 pr-3 mr-1.5 border-r border-white/[0.07] text-xs text-ink-400">
          <span className="live-dot bg-ok-400" />
          <span>Live</span>
          <span className="font-display text-sm font-medium text-ink-200 tabular-nums">{clock}</span>
          <span>IST</span>
        </div>

        <button
          onClick={onOpenFeatures}
          title="About KoreX"
          className="hidden sm:flex items-center gap-1.5 h-8 px-2.5 rounded-md text-sm text-ink-300 hover:text-ink-50 hover:bg-white/[0.05] transition-colors"
        >
          <Info className="w-4 h-4" />
          <span>About</span>
        </button>

        <button
          onClick={onRefresh}
          disabled={isSimulating}
          title="Re-run the planners"
          aria-label="Re-run the planners"
          className="w-8 h-8 rounded-md flex items-center justify-center text-ink-400 hover:text-ink-50 hover:bg-white/[0.05] disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isSimulating ? "animate-spin" : ""}`} />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setRoleOpen(false);
            }}
            aria-label="Incident log"
            aria-expanded={notifOpen}
            className="relative w-8 h-8 rounded-md flex items-center justify-center text-ink-400 hover:text-ink-50 hover:bg-white/[0.05] transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-alarm-400" />
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                className={`${menuClass} w-80 max-w-[calc(100vw-1.5rem)]`}
                style={{ maxHeight: "min(340px, calc(100vh - 100px))" }}
              >
                <div className="px-2.5 pt-1.5 pb-2 text-xs font-medium text-ink-400">Incident log</div>
                <ol className="overflow-y-auto overscroll-contain flex-1">
                  {notifications.map((n, i) => (
                    <li key={i} className="flex items-start gap-2.5 px-2.5 py-2 rounded-md">
                      <span className="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: n.tone }} />
                      <div className="min-w-0">
                        <div className="text-sm text-ink-100 leading-snug">{n.t}</div>
                        <div className="text-xs text-ink-500 mt-0.5">{n.s}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Role switcher */}
        <div className="relative pl-1.5">
          <button
            onClick={() => {
              setRoleOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-expanded={roleOpen}
            className="flex items-center gap-2 h-9 pl-1.5 pr-2 rounded-md hover:bg-white/[0.05] transition-colors"
          >
            <span
              className="w-6 h-6 rounded flex items-center justify-center text-2xs font-semibold text-ink-950 shrink-0"
              style={{ backgroundColor: role.accent[0] }}
            >
              {role.tag.slice(0, 2)}
            </span>
            <span className="text-sm font-medium text-ink-100 hidden md:block max-w-[160px] truncate">{role.name}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-ink-500 transition-transform duration-100 ${roleOpen ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {roleOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                className={`${menuClass} w-72 max-w-[calc(100vw-1.5rem)]`}
                style={{ maxHeight: "min(380px, calc(100vh - 100px))" }}
              >
                <div className="px-2.5 pt-1.5 pb-2 text-xs font-medium text-ink-400">Switch role (you will sign in again)</div>
                <div className="overflow-y-auto overscroll-contain flex-1">
                  {ROLES.map((r) => {
                    const active = r.id === currentRole;
                    return (
                      <button
                        key={r.id}
                        onClick={() => {
                          setRoleOpen(false);
                          onSwitchPersona(r.id);
                        }}
                        title="Sign in with this role"
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                          active ? "bg-white/[0.06]" : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded flex items-center justify-center text-2xs font-semibold text-ink-950 shrink-0"
                          style={{ backgroundColor: r.accent[0] }}
                        >
                          {r.tag.slice(0, 2)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm text-ink-100 truncate">{r.name}</div>
                          <div className="text-xs text-ink-500 truncate">
                            {r.sections.length} modules, {r.clearance} access
                          </div>
                        </div>
                        {active && <Check className="w-4 h-4 text-ink-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <div className="shrink-0 pt-1.5 mt-1.5 border-t border-white/[0.07]">
                  <button
                    onClick={() => {
                      setRoleOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-left text-sm text-ink-300 hover:text-ink-50 hover:bg-white/[0.04] transition-colors"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
