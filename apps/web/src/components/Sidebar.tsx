import React from "react";
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  GitBranch,
  Share2,
  MapPin,
  Users2,
  Bot,
  QrCode,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from "lucide-react";
import { getRole } from "../lib/roles";

export type NavSection =
  | "overview"
  | "venues"
  | "schedule"
  | "dependencies"
  | "simulation"
  | "map"
  | "volunteers"
  | "notion-ai"
  | "participant";

interface NavMeta {
  label: string;
  icon: LucideIcon;
  group: "Situation" | "Plan" | "Field" | "Connect";
}

/** Plain names for each module, grouped by the job an operator is doing. */
export const NAV_META: Record<NavSection, NavMeta> = {
  overview: { label: "Overview", icon: LayoutDashboard, group: "Situation" },
  dependencies: { label: "Impact map", icon: Share2, group: "Situation" },
  map: { label: "Campus map", icon: MapPin, group: "Situation" },
  simulation: { label: "Recovery plans", icon: GitBranch, group: "Plan" },
  schedule: { label: "Schedule", icon: CalendarDays, group: "Plan" },
  venues: { label: "Venues", icon: Building2, group: "Plan" },
  volunteers: { label: "Volunteers", icon: Users2, group: "Field" },
  participant: { label: "Passes & attendance", icon: QrCode, group: "Field" },
  "notion-ai": { label: "Notion & assistant", icon: Bot, group: "Connect" },
};

const GROUP_ORDER: NavMeta["group"][] = ["Situation", "Plan", "Field", "Connect"];

interface SidebarProps {
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;
  hasActiveBranch: boolean;
  incidentCount: number;
  currentRole: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionChange,
  hasActiveBranch,
  incidentCount,
  currentRole,
  collapsed,
  onToggleCollapse,
}) => {
  const role = getRole(currentRole);
  const allowed = new Set(role.sections);

  const badgeFor = (id: NavSection): { text: string; className: string } | null => {
    if (id === "overview" && incidentCount > 0)
      return { text: `${incidentCount}`, className: "bg-alarm-500 text-ink-950" };
    if (id === "simulation" && hasActiveBranch)
      return { text: "Draft", className: "bg-white/10 text-ink-200" };
    return null;
  };

  return (
    <aside
      className={`relative z-20 flex flex-col shrink-0 select-none border-r border-white/[0.07] bg-ink-900 transition-[width] duration-150 ease-out ${
        collapsed ? "w-[64px]" : "w-[232px]"
      }`}
    >
      {/* Brand */}
      <div className={`h-14 flex items-center gap-2.5 border-b border-white/[0.07] ${collapsed ? "justify-center px-0" : "px-4"}`}>
        <img src="/logo.png" alt="KoreX" className="h-7 w-auto object-contain shrink-0" />
      </div>

      <nav aria-label="Modules" className="flex-1 overflow-y-auto py-3">
        {GROUP_ORDER.map((group) => {
          const items = (Object.keys(NAV_META) as NavSection[]).filter(
            (id) => NAV_META[id].group === group && allowed.has(id)
          );
          if (items.length === 0) return null;
          return (
            <div key={group} className="mb-3">
              {!collapsed && <div className="px-4 pb-1 text-xs font-medium text-ink-500">{group}</div>}
              <ul className="px-2 space-y-px">
                {items.map((id) => {
                  const meta = NAV_META[id];
                  const Icon = meta.icon;
                  const isActive = activeSection === id;
                  const badge = badgeFor(id);
                  return (
                    <li key={id}>
                      <button
                        data-nav={id}
                        onClick={() => onSectionChange(id)}
                        title={collapsed ? meta.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={`relative w-full flex items-center gap-2.5 h-9 rounded-md text-left transition-colors duration-100 ${
                          collapsed ? "justify-center px-0" : "px-2.5"
                        } ${
                          isActive
                            ? "bg-white/[0.07] text-ink-50"
                            : "text-ink-400 hover:text-ink-100 hover:bg-white/[0.035]"
                        }`}
                      >
                        {isActive && (
                          <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-steel-300" />
                        )}
                        <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={1.75} />
                        {!collapsed && <span className="text-sm font-medium truncate flex-1">{meta.label}</span>}
                        {badge && !collapsed && (
                          <span className={`text-2xs font-semibold px-1.5 rounded ${badge.className}`}>{badge.text}</span>
                        )}
                        {badge && collapsed && (
                          <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-alarm-500" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className={`border-t border-white/[0.07] p-2 flex items-center ${collapsed ? "justify-center" : "justify-between"}`}>
        {!collapsed && (
          <div className="min-w-0 px-2">
            <div className="text-xs font-medium text-ink-200 truncate">{role.name}</div>
            <div className="text-2xs text-ink-500 capitalize">{role.clearance} access</div>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 rounded-md text-ink-500 hover:text-ink-100 hover:bg-white/[0.05] flex items-center justify-center transition-colors"
          title={collapsed ? "Expand navigation" : "Collapse navigation"}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
