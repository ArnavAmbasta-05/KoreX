import React, { useState, useEffect, useMemo, useRef } from "react";
import { getApiUrl } from "../lib/api";
import { Pill } from "./ui";
import {
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Activity,
  Zap,
  Search,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

interface NodeItem {
  id: string;
  label: string;
  type: "root" | "session" | "task" | "comm" | "cohort" | "soft_speaker" | "soft_volunteer";
  edgeType: string;
  impactLevel: "hard" | "soft";
  detail: string;
}

interface GraphNode extends NodeItem {
  x: number;
  y: number;
  radius: number;
  color: string;
  borderColor: string;
  ring: number;
  angleDeg: number;
  parentId?: string;
  riskScore: number;
}

export const DependencyGraphView: React.FC = () => {
  const [nodes, setNodes] = useState<NodeItem[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeItem | null>(null);
  const [hoveredNode, setHoveredNode] = useState<NodeItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "hard" | "soft" | "session" | "cohort" | "task">("all");
  const [viewMode, setViewMode] = useState<"diagram" | "grid">("diagram");
  const [zoom, setZoom] = useState<number>(1);
  const [isPulseActive, setIsPulseActive] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch dependency graph from backend API
  useEffect(() => {
    fetch(getApiUrl("/api/v1/scenario/dependencies"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: NodeItem[]) => {
        setNodes(data);
        setSelectedNode(data[0] ?? null);
        setLoadError(null);
      })
      .catch((err) => {
        console.error("Failed to load dependency graph:", err);
        setLoadError("Unable to load the dependency graph from the operations API.");
      });
  }, []);

  const hardCount = nodes.filter((n) => n.impactLevel === "hard").length;
  const softCount = nodes.filter((n) => n.impactLevel === "soft").length;

  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.edgeType.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (filter === "all") return true;
      if (filter === "hard") return n.impactLevel === "hard";
      if (filter === "soft") return n.impactLevel === "soft";
      if (filter === "session") return n.type === "session";
      if (filter === "cohort") return n.type === "cohort";
      if (filter === "task") return n.type === "task";
      return true;
    });
  }, [nodes, filter, searchQuery]);

  // Compute 2D coordinates for Radial Blast Radar Layout
  const graphNodes: GraphNode[] = useMemo(() => {
    if (!nodes.length) return [];

    const centerX = 450;
    const centerY = 340;

    const rootNode = nodes.find((n) => n.type === "root") || nodes[0];
    const sessionNodes = nodes.filter((n) => n.type === "session");
    const taskNodes = nodes.filter((n) => n.type === "task");
    const commNodes = nodes.filter((n) => n.type === "comm");
    const cohortNodes = nodes.filter((n) => n.type === "cohort");
    const softNodes = nodes.filter((n) => n.type.startsWith("soft"));

    const result: GraphNode[] = [];

    // 1. Root Node (Center)
    result.push({
      ...rootNode,
      x: centerX,
      y: centerY,
      radius: 30,
      color: "#d8524a",
      borderColor: "#e46e66",
      ring: 0,
      angleDeg: 0,
      riskScore: 99,
    });

    // 2. Ring 1: Primary Sessions (Radius ~135px)
    const ring1Radius = 135;
    sessionNodes.forEach((node, idx) => {
      const angle = (idx / sessionNodes.length) * 2 * Math.PI - Math.PI / 2;
      const angleDeg = Math.round(((angle * 180) / Math.PI + 360) % 360);
      result.push({
        ...node,
        x: centerX + ring1Radius * Math.cos(angle),
        y: centerY + ring1Radius * Math.sin(angle),
        radius: 22,
        color: "#d8524a",
        borderColor: "#e46e66",
        ring: 1,
        angleDeg,
        parentId: rootNode.id,
        riskScore: 92 - idx * 4,
      });
    });

    // 3. Ring 2: Tasks, Comms, Cohorts (Radius ~240px)
    const ring2Radius = 240;
    const ring2Items = [...taskNodes, ...commNodes, ...cohortNodes];
    ring2Items.forEach((node, idx) => {
      const angle = (idx / ring2Items.length) * 2 * Math.PI - Math.PI / 2;
      const angleDeg = Math.round(((angle * 180) / Math.PI + 360) % 360);
      let color = "#7fa2c4";
      let borderColor = "#9fbad4";
      let riskScore = 75;
      if (node.type === "task") {
        color = "#d98f28";
        borderColor = "#e9a944";
        riskScore = 84;
      } else if (node.type === "cohort") {
        color = "#9fbad4";
        borderColor = "#bfd1e3";
        riskScore = 88;
      }

      result.push({
        ...node,
        x: centerX + ring2Radius * Math.cos(angle),
        y: centerY + ring2Radius * Math.sin(angle),
        radius: 17,
        color,
        borderColor,
        ring: 2,
        angleDeg,
        parentId: rootNode.id,
        riskScore,
      });
    });

    // 4. Ring 3: Soft Edges / VIP Speaker Escorts (Radius ~325px)
    const ring3Radius = 325;
    softNodes.forEach((node, idx) => {
      const angle = (idx / softNodes.length) * 2 * Math.PI - Math.PI / 3;
      const angleDeg = Math.round(((angle * 180) / Math.PI + 360) % 360);
      result.push({
        ...node,
        x: centerX + ring3Radius * Math.cos(angle),
        y: centerY + ring3Radius * Math.sin(angle),
        radius: 15,
        color: "#9fbad4",
        borderColor: "#bfd1e3",
        ring: 3,
        angleDeg,
        parentId: rootNode.id,
        riskScore: 55 - idx * 3,
      });
    });

    return result;
  }, [nodes]);

  // Edges computed connecting root and children
  const edges = useMemo(() => {
    if (!graphNodes.length) return [];
    const root = graphNodes.find((n) => n.ring === 0);
    if (!root) return [];

    return graphNodes
      .filter((n) => n.ring > 0)
      .map((target) => ({
        source: root,
        target,
        isHard: target.impactLevel === "hard",
        type: target.edgeType,
      }));
  }, [graphNodes]);

  const selectedGraphNode = useMemo(() => {
    if (!selectedNode) return graphNodes[0] || null;
    return graphNodes.find((n) => n.id === selectedNode.id) || null;
  }, [graphNodes, selectedNode]);

  const matchingIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);
  const isFiltered = filter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="space-y-6">
      {/* Header: what failed, how far it reaches, and how to look at it */}
      <section className="panel p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-sm text-alarm-300">
              <ShieldAlert className="w-4 h-4" />
              <span>Main Auditorium closed</span>
            </div>
            <h1 className="font-display text-[1.75rem] leading-tight font-semibold text-ink-50">
              What the closure affects
            </h1>
            <p className="text-sm text-ink-400 max-w-[68ch]">
              Everything that depends on the Main Auditorium, from the sessions held there to the tasks, attendee groups and volunteers linked to them. Select an item to see why it is affected.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <label className="relative">
              <span className="sr-only">Search affected items</span>
              <Search className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search sessions, tasks, groups"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-9 pr-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder-ink-500 focus:outline-none focus:border-steel-300 w-60"
              />
            </label>

            <div role="group" aria-label="View" className="flex items-center p-0.5 rounded-md border border-white/10 bg-ink-950 text-sm">
              <button
                onClick={() => setViewMode("diagram")}
                aria-pressed={viewMode === "diagram"}
                className={`h-8 px-3 rounded flex items-center gap-1.5 transition-colors duration-100 ${
                  viewMode === "diagram" ? "bg-white/[0.08] text-ink-50" : "text-ink-400 hover:text-ink-100"}`}
              >
                <Activity className="w-4 h-4" />
                <span>Diagram</span>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={`h-8 px-3 rounded flex items-center gap-1.5 transition-colors duration-100 ${
                  viewMode === "grid" ? "bg-white/[0.08] text-ink-50" : "text-ink-400 hover:text-ink-100"}`}
              >
                <Layers className="w-4 h-4" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-md overflow-hidden border border-white/5 bg-white/5">
          <div className="bg-[var(--surface-1)] p-4">
            <dt className="text-sm text-ink-400">Items affected</dt>
            <dd className="font-display text-[1.75rem] leading-none font-semibold text-ink-50 mt-1.5 tabular-nums">{nodes.length}</dd>
          </div>
          <div className="bg-[var(--surface-1)] p-4">
            <dt className="text-sm text-ink-400">Need action now</dt>
            <dd className="font-display text-[1.75rem] leading-none font-semibold text-alarm-300 mt-1.5 tabular-nums">{hardCount}</dd>
          </div>
          <div className="bg-[var(--surface-1)] p-4">
            <dt className="text-sm text-ink-400">Can wait</dt>
            <dd className="font-display text-[1.75rem] leading-none font-semibold text-ink-50 mt-1.5 tabular-nums">{softCount}</dd>
          </div>
          <div className="bg-[var(--surface-1)] p-4">
            <dt className="text-sm text-ink-400">Attendees affected</dt>
            <dd className="font-display text-[1.75rem] leading-none font-semibold text-ink-50 mt-1.5 tabular-nums">1,410</dd>
          </div>
        </dl>
      </section>

      {loadError && (
        <div role="alert" className="px-4 py-3 rounded-md bg-alarm-500/10 border border-alarm-400/30 text-sm text-alarm-200 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 text-alarm-400" />
          <span>{loadError} Check that the API is running at <span className="font-mono">http://127.0.0.1:8000</span>.</span>
        </div>
      )}

      {/* Main Content Area */}
      {viewMode === "diagram" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Radar Diagram HUD (8 cols) */}
          <div className="lg:col-span-8 panel p-4 relative overflow-hidden flex flex-col h-[700px]">
            {/* HUD Top Control Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 z-10 flex-wrap gap-2">
              {/* Filter Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto text-xs">
                {[
                  { id: "all", label: `All ${nodes.length}` },
                  { id: "hard", label: `Act now ${hardCount}` },
                  { id: "soft", label: `Can wait ${softCount}` },
                  { id: "session", label: "Sessions" },
                  { id: "cohort", label: "Attendee groups" },
                  { id: "task", label: "Tasks" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id as any)}
                    aria-pressed={filter === tab.id}
                    className={`h-7 px-2.5 rounded text-sm whitespace-nowrap transition-colors duration-100 border ${
                      filter === tab.id ? "bg-white/[0.08] text-ink-50 border-white/15" : "text-ink-400 hover:text-ink-100 border-transparent"}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Radar & Zoom Controls */}
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setIsPulseActive(!isPulseActive)}
                  title="Show how the impact spreads"
                  aria-pressed={isPulseActive}
                  className={`h-7 px-2.5 rounded border text-sm flex items-center gap-1.5 transition-colors duration-100 ${
                    isPulseActive ? "bg-white/[0.08] text-ink-50 border-white/15" : "text-ink-400 border-white/10 hover:text-ink-100"}`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Show spread</span>
                </button>
                <button
                  onClick={() => setZoom((z) => Math.min(z + 0.15, 1.8))}
                  className="h-7 w-7 grid place-items-center rounded border border-white/10 text-ink-300 hover:text-ink-50 hover:border-white/20 transition-colors duration-100"
                  title="Zoom in" aria-label="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(z - 0.15, 0.6))}
                  className="h-7 w-7 grid place-items-center rounded border border-white/10 text-ink-300 hover:text-ink-50 hover:border-white/20 transition-colors duration-100"
                  title="Zoom out" aria-label="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoom(1)}
                  className="h-7 w-7 grid place-items-center rounded border border-white/10 text-ink-300 hover:text-ink-50 hover:border-white/20 transition-colors duration-100"
                  title="Reset zoom" aria-label="Reset zoom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* SVG Diagram Canvas */}
            <div
              ref={containerRef}
              className="flex-1 relative flex items-center justify-center overflow-hidden bg-ink-950 rounded-md mt-3 border border-white/5"
            >
              <svg
                viewBox="0 0 900 680"
                className="w-full h-full select-none transition-transform duration-200"
                style={{ transform: `scale(${zoom})` }}
              >
                <defs>
                  {/* Glowing Glow Filters */}
                  <filter id="glow-rose" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="glow-purple" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>

                  {/* Gradient for Links */}
                  <linearGradient id="edge-hard-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#d8524a" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#d8524a" stopOpacity="0.5" />
                  </linearGradient>
                  <linearGradient id="edge-soft-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#d8524a" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#9fbad4" stopOpacity="0.4" />
                  </linearGradient>

                  {/* Radar Sweeper Gradient */}
                  <linearGradient id="radar-sweep" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(216, 82, 74, 0)" />
                    <stop offset="100%" stopColor="rgba(216, 82, 74, 0.25)" />
                  </linearGradient>
                </defs>

                {/* Concentric Radar Wave Guides */}
                <circle cx="450" cy="340" r="135" fill="none" stroke="#d8524a" strokeWidth="1" strokeDasharray="2 6" opacity="0.35" />
                <circle cx="450" cy="340" r="240" fill="none" stroke="#98a1a9" strokeWidth="1" strokeDasharray="2 6" opacity="0.25" />
                <circle cx="450" cy="340" r="325" fill="none" stroke="#98a1a9" strokeWidth="1" strokeDasharray="2 6" opacity="0.2" />

                {/* Crosshair Compass Axis Lines */}
                <line x1="450" y1="20" x2="450" y2="660" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" strokeDasharray="2 4" />
                <line x1="80" y1="340" x2="820" y2="340" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" strokeDasharray="2 4" />

                {/* Pulsating Shockwave Radar Waves around Epicenter */}
                {isPulseActive && (
                  <>
                    <circle cx="450" cy="340" r="45" fill="none" stroke="#d8524a" strokeWidth="2" opacity="0.5">
                      <animate attributeName="r" values="35;100;160" dur="2.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.9;0.3;0" dur="2.5s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="450" cy="340" r="60" fill="none" stroke="#d8524a" strokeWidth="1.5" opacity="0.4">
                      <animate attributeName="r" values="50;150;250" dur="3.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.7;0.2;0" dur="3.5s" repeatCount="indefinite" />
                    </circle>
                  </>
                )}

                {/* Graph Edges / Laser Connector Links */}
                {edges.map((edge, i) => {
                  const targetMatches = !isFiltered || matchingIds.has(edge.target.id);
                  const isHighlighted =
                    selectedNode?.id === edge.target.id ||
                    hoveredNode?.id === edge.target.id ||
                    selectedNode?.id === "ven_main_aud";

                  return (
                    <g key={`edge-${i}`} opacity={targetMatches ? 1 : 0.12}>
                      <line
                        x1={edge.source.x}
                        y1={edge.source.y}
                        x2={edge.target.x}
                        y2={edge.target.y}
                        stroke={edge.isHard ? "url(#edge-hard-grad)" : "url(#edge-soft-grad)"}
                        strokeWidth={isHighlighted ? 3 : edge.isHard ? 1.8 : 1.2}
                        strokeDasharray={edge.isHard ? undefined : "3 4"}
                        opacity={isHighlighted ? 1 : 0.45}
                      />

                      {/* Flowing Animated Laser Particles */}
                      {isPulseActive && (
                        <circle r={edge.isHard ? 3 : 2} fill={edge.isHard ? "#f6d69a" : "#dde7f1"}>
                          <animateMotion
                            path={`M ${edge.source.x} ${edge.source.y} L ${edge.target.x} ${edge.target.y}`}
                            dur={`${1.8 + (i % 3) * 0.4}s`}
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}

                {/* Graph Nodes */}
                {graphNodes.map((node) => {
                  const isSelected = selectedNode?.id === node.id;
                  const isHovered = hoveredNode?.id === node.id;
                  const isRoot = node.ring === 0;
                  const nodeMatches = !isFiltered || isRoot || matchingIds.has(node.id);

                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNode(node)}
                      onMouseEnter={() => setHoveredNode(node)}
                      onMouseLeave={() => setHoveredNode(null)}
                      opacity={nodeMatches ? 1 : 0.18}
                      className="cursor-pointer transition-opacity duration-150"
                    >
                      {/* Target HUD Reticle on Selected Node */}
                      {isSelected && (
                        <g transform={`translate(${node.x}, ${node.y})`}>
                          <circle r={node.radius + 8} fill="none" stroke="#f3f5f6" strokeWidth="1.5" />
                        </g>
                      )}

                      {/* Node Glow Halo for hover */}
                      {isHovered && !isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={node.radius + 6}
                          fill="none"
                          stroke={node.borderColor}
                          strokeWidth="2"
                          opacity="0.8"
                        />
                      )}

                      {/* Node Body */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.radius}
                        fill={node.color}
                        stroke={node.borderColor}
                        strokeWidth={isSelected ? 3.5 : 2}
                        
                      />

                      {/* Node Center Icon / Indicator */}
                      {isRoot ? (
                        <circle cx={node.x} cy={node.y} r="6" fill="#ffffff" />
                      ) : (
                        <circle cx={node.x} cy={node.y} r="3" fill="#ffffff" opacity="0.9" />
                      )}

                      {/* Node Label underneath */}
                      <text
                        x={node.x}
                        y={node.y + node.radius + 13}
                        textAnchor="middle"
                        fill={isSelected ? "#ffffff" : isRoot ? "#ec958f" : "#e6e9eb"}
                        fontSize={isRoot ? "11.5" : "9.5"}
                        fontWeight={isRoot || isSelected ? "bold" : "600"}
                        fontFamily="Barlow, sans-serif"
                        className="pointer-events-none"
                      >
                        {node.label.length > 22 ? `${node.label.substring(0, 20)}…` : node.label}
                      </text>

                      {/* Edge Type & Bearing Badge */}
                      {!isRoot && (
                        <text
                          x={node.x}
                          y={node.y + node.radius + 24}
                          textAnchor="middle"
                          fill={node.impactLevel === "hard" ? "#e46e66" : "#bfd1e3"}
                          fontSize="8.5"
                          fontFamily="Barlow, sans-serif"
                          className="pointer-events-none"
                        >
                          {node.impactLevel === "hard" ? "act now" : "can wait"}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="pt-3 flex items-center flex-wrap gap-x-5 gap-y-2 text-sm text-ink-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-alarm-500" />Closed venue and items that need action now</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-steel-300" />Items that can wait</span>
              <span className="flex items-center gap-1.5"><span className="w-4 border-t border-dashed border-ink-400" />Indirect link</span>
            </div>
          </div>

          {/* Node Deep Inspection HUD Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="panel p-5 flex flex-col justify-between gap-4 h-[700px] overflow-y-auto">
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-ink-100 pb-3 border-b border-white/10">Selected item</h2>

                {selectedGraphNode ? (
                  <div className="space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-semibold text-ink-50 leading-snug">{selectedGraphNode.label}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={selectedGraphNode.impactLevel === "hard" ? "rose" : "slate"}>
                          {selectedGraphNode.impactLevel === "hard" ? "Needs action now" : "Can wait"}
                        </Pill>
                        <span className="font-mono text-xs text-ink-500">{selectedGraphNode.id}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-ink-400">Impact</span>
                        <span className={`tabular-nums font-medium ${selectedGraphNode.riskScore > 80 ? "text-alarm-300" : selectedGraphNode.riskScore > 60 ? "text-caution-300" : "text-ink-200"}`}>
                          {selectedGraphNode.riskScore} / 100
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${selectedGraphNode.riskScore > 80 ? "bg-alarm-400" : selectedGraphNode.riskScore > 60 ? "bg-caution-400" : "bg-ink-300"}`}
                          style={{ width: `${selectedGraphNode.riskScore}%` }}
                        />
                      </div>
                    </div>

                    <dl className="space-y-3 text-sm">
                      <div>
                        <dt className="text-ink-400">Why it is affected</dt>
                        <dd className="text-ink-200 mt-0.5 leading-relaxed">{selectedGraphNode.detail}</dd>
                      </div>
                      <div>
                        <dt className="text-ink-400">Link</dt>
                        <dd className="text-ink-200 mt-0.5 flex items-center gap-1.5 flex-wrap">
                          Main Auditorium <ArrowRight className="w-3 h-3 text-ink-500" />
                          <span className="font-mono text-xs text-ink-300">{selectedGraphNode.edgeType}</span>
                          <ArrowRight className="w-3 h-3 text-ink-500" /> {selectedGraphNode.label}
                        </dd>
                      </div>
                    </dl>

                    {/* CP-SAT Solver Autonomous Resolution Card */}
                    <div className="pt-3 border-t border-white/10 space-y-1 text-sm">
                      <div className="font-medium text-ink-100">What the plan does</div>
                      <p className="text-ink-300 leading-relaxed">
                        {selectedGraphNode.type === "session"
                          ? "Moves to the Campus 7 auditorium or the OAT without clashing with any volunteer shift."
                          : selectedGraphNode.type === "task"
                          ? "AV teardown and setup are scheduled 45 minutes before the moved session starts."
                          : selectedGraphNode.type === "cohort"
                          ? "Attendees get a notice and the signs point to the new venue."
                          : "The guest escort meets them at the Campus 7 green room instead."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-sm text-ink-500 py-20">
                    Select an item in the diagram to see why it is affected.
                  </div>
                )}
              </div>

              <p className="text-xs text-ink-500">Found by following links up to three steps from the Main Auditorium.</p>
            </div>
          </div>
        </div>
      ) : (
        /* Grid Table View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 panel p-5 space-y-4">
            <div className="flex items-center justify-between text-sm text-ink-400">
              <span>{filteredNodes.length} items</span>
              <span>Select one to see why</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredNodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const isRoot = node.type === "root";
                const isHard = node.impactLevel === "hard";

                return (
                  <div
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className={`p-4 rounded-md border cursor-pointer transition-colors duration-100 ${
                      isSelected ? "bg-white/[0.06] border-steel-300/60" : "bg-ink-950/40 border-white/5 hover:border-white/15"} ${isRoot || isHard ? "border-l-2 border-l-alarm-400" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${isRoot || isHard ? "text-alarm-300" : "text-ink-400"}`}>
                        {isRoot ? "Closed venue" : isHard ? "Act now" : "Can wait"}
                      </span>
                      <span className="text-xs text-ink-500 font-mono">{node.id}</span>
                    </div>

                    <h4 className="text-[15px] font-medium text-ink-50 mt-2 leading-snug">{node.label}</h4>
                    <p className="text-sm text-ink-400 mt-1 line-clamp-2 leading-relaxed">{node.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inspector in Grid View */}
          <div className="panel p-5 flex flex-col justify-between gap-4">
            {selectedNode ? (
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-ink-100 pb-3 border-b border-white/10">Selected item</h2>
                <h3 className="font-display text-xl font-semibold text-ink-50 leading-snug">{selectedNode.label}</h3>
                <Pill tone={selectedNode.impactLevel === "hard" ? "rose" : "slate"}>
                  {selectedNode.impactLevel === "hard" ? "Needs action now" : "Can wait"}
                </Pill>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-ink-400">Why it is affected</dt>
                    <dd className="text-ink-200 mt-0.5 leading-relaxed">{selectedNode.detail}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-400">Link</dt>
                    <dd className="text-ink-200 mt-0.5">
                      Main Auditorium, <span className="font-mono text-xs text-ink-300">{selectedNode.edgeType}</span>, <span className="font-mono text-xs text-ink-300">{selectedNode.id}</span>
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="text-center text-sm text-ink-500 py-16">
                Select an item to see why it is affected.
              </div>
            )}

            <p className="pt-4 border-t border-white/5 text-xs text-ink-500">Found by following links up to three steps from the Main Auditorium.</p>
          </div>
        </div>
      )}
    </div>
  );
};
