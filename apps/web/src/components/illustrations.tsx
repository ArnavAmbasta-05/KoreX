import React from "react";

/*
 * KoreX illustrations.
 *
 * One drawing system for the whole product: architectural line drawings in
 * the style of a campus site plan. Hairline ink strokes, hatching for
 * anything closed or out of service, and a single alarm or steel mark for
 * the thing the drawing is about. Every drawing describes the real KBC 2026
 * situation (Main Auditorium closed, sessions moved to the OAT and Campus 7).
 */

const INK = "rgb(230 233 235 / 0.55)";
const INK_SOFT = "rgb(230 233 235 / 0.22)";
const INK_FAINT = "rgb(230 233 235 / 0.08)";
const ALARM = "#e46e66";
const STEEL = "#9fbad4";
const OK = "#8ac7a7";

type IllustrationProps = { className?: string; title?: string };

const Label: React.FC<{ x: number; y: number; children: React.ReactNode; anchor?: "start" | "middle" | "end"; color?: string; size?: number; weight?: number }> = ({
  x,
  y,
  children,
  anchor = "start",
  color = INK,
  size = 11,
  weight = 500,
}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fill={color}
    style={{ fontFamily: '"Barlow Semi Condensed", Barlow, sans-serif', fontSize: size, fontWeight: weight, letterSpacing: 0.1 }}
  >
    {children}
  </text>
);

const Defs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M20 0H0V20" fill="none" stroke={INK_FAINT} strokeWidth="1" />
    </pattern>
    <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke={ALARM} strokeWidth="1.2" strokeOpacity="0.55" />
    </pattern>
    <pattern id={`${id}-hatch-ink`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="5" stroke={INK_SOFT} strokeWidth="1" />
    </pattern>
    <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill={STEEL} />
    </marker>
  </defs>
);

/* ---------------------------------------------------------------------------
 * CampusPlan: site plan of KIIT Campus 6 and 7 during the outage.
 * ------------------------------------------------------------------------- */
export const CampusPlan: React.FC<IllustrationProps & { showMoves?: boolean }> = ({
  className,
  title = "Site plan of Campus 6 and 7. The Main Auditorium is closed; its sessions move to the Open Air Theatre and the Campus 7 seminar hall.",
  showMoves = true,
}) => {
  const id = "cp";
  return (
    <svg viewBox="0 0 560 380" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <Defs id={id} />
      <rect width="560" height="380" fill={`url(#${id}-grid)`} />

      {/* Roads */}
      <g stroke={INK_SOFT} strokeWidth="1" fill="none">
        <path d="M0 246H560M0 262H560" />
        <path d="M292 0V246M308 0V246M292 262V380M308 262V380" />
        <path d="M0 254H560" strokeDasharray="10 8" stroke={INK_FAINT} />
      </g>

      {/* Main Auditorium: closed */}
      <g>
        <rect x="46" y="54" width="186" height="134" fill={`url(#${id}-hatch)`} stroke={ALARM} strokeWidth="1.5" />
        <g stroke={INK} strokeWidth="1" fill="none" opacity="0.7">
          <rect x="112" y="164" width="54" height="14" />
          {[30, 48, 66, 84].map((r) => (
            <path key={r} d={`M${139 - r} 164 A${r} ${r * 0.85} 0 0 1 ${139 + r} 164`} />
          ))}
        </g>
        <Label x={46} y={44} color={ALARM} weight={600}>
          Main Auditorium, closed
        </Label>
      </g>

      {/* Open Air Theatre */}
      <g stroke={INK} strokeWidth="1" fill="none">
        <path d="M352 140 A70 70 0 0 1 492 140" />
        <path d="M368 140 A54 54 0 0 1 476 140" />
        <path d="M384 140 A38 38 0 0 1 460 140" />
        <path d="M400 140 A22 22 0 0 1 444 140" />
        <rect x="396" y="140" width="52" height="18" fill={INK_FAINT} />
        <Label x={352} y={182}>Open Air Theatre</Label>
        <Label x={352} y={196} color={INK_SOFT} size={10}>600 seats</Label>
      </g>

      {/* Campus 7 seminar hall */}
      <g stroke={INK} strokeWidth="1" fill="none">
        <rect x="360" y="286" width="150" height="66" />
        {[300, 312, 324, 336].map((y) => (
          <path key={y} d={`M376 ${y}H494`} stroke={INK_SOFT} />
        ))}
        <rect x="404" y="342" width="62" height="10" fill={INK_FAINT} />
        <Label x={360} y={372}>Campus 7 seminar hall</Label>
      </g>

      {/* Hostels */}
      <g stroke={INK_SOFT} strokeWidth="1" fill={`url(#${id}-hatch-ink)`}>
        <rect x="40" y="290" width="56" height="34" />
        <rect x="108" y="290" width="56" height="34" />
        <rect x="176" y="290" width="56" height="34" />
      </g>
      <Label x={40} y={342} color={INK_SOFT} size={10}>Hostels 1 to 3</Label>

      {/* Gate */}
      <g stroke={INK} strokeWidth="1.2">
        <path d="M528 236V272M544 236V272" />
        <path d="M528 254H544" strokeDasharray="2 2" />
      </g>
      <Label x={540} y={228} anchor="middle" color={INK_SOFT} size={10}>Gate 3</Label>

      {/* Shuttle loop */}
      <path d="M68 254H520" stroke={OK} strokeWidth="1.2" strokeDasharray="1 5" strokeLinecap="round" fill="none" />
      {[68, 204, 300, 432].map((x) => (
        <circle key={x} cx={x} cy={254} r="4" fill="#1d2226" stroke={OK} strokeWidth="1.2" />
      ))}

      {/* Relocations */}
      {showMoves && (
        <g fill="none" stroke={STEEL} strokeWidth="1.4">
          <path d="M232 92 C 290 70, 320 70, 352 108" markerEnd={`url(#${id}-arrow)`} />
          <path d="M210 188 C 260 300, 300 316, 356 318" markerEnd={`url(#${id}-arrow)`} />
          <Label x={262} y={64} color={STEEL} size={10}>3 sessions</Label>
          <Label x={232} y={300} color={STEEL} size={10}>Keynote</Label>
        </g>
      )}

      {/* North arrow and scale */}
      <g stroke={INK} strokeWidth="1" fill="none">
        <path d="M530 26L536 44L530 40L524 44Z" fill={INK_SOFT} />
        <Label x={530} y={58} anchor="middle" size={10}>N</Label>
        <path d="M440 30H500M440 26V34M470 28V32M500 26V34" />
        <Label x={440} y={20} size={10} color={INK_SOFT}>0</Label>
        <Label x={500} y={20} size={10} color={INK_SOFT} anchor="end">100 m</Label>
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------------------
 * ShuttleLine: the campus loop drawn as a transit line.
 * ------------------------------------------------------------------------- */
export const ShuttleLine: React.FC<IllustrationProps> = ({
  className,
  title = "Shuttle loop from the hostels through Gate 3 to Campus 6 and Campus 7.",
}) => {
  const stops = [
    { x: 30, name: "Hostels" },
    { x: 150, name: "Gate 3" },
    { x: 270, name: "Campus 6" },
    { x: 390, name: "Campus 7" },
  ];
  return (
    <svg viewBox="0 0 420 80" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M30 34H390" stroke={OK} strokeWidth="3" strokeLinecap="round" />
      {stops.map((s, i) => (
        <g key={s.name}>
          <circle cx={s.x} cy={34} r="7" fill="#1d2226" stroke={i === 2 ? ALARM : OK} strokeWidth="2.5" />
          <Label x={s.x} y={64} anchor="middle" color={i === 2 ? ALARM : INK}>
            {s.name}
          </Label>
        </g>
      ))}
      <rect x="196" y="24" width="22" height="20" rx="3" fill="#1d2226" stroke={INK} strokeWidth="1.2" />
      <path d="M200 30H214M200 36H214" stroke={INK_SOFT} />
    </svg>
  );
};

/* ---------------------------------------------------------------------------
 * SeatingPlan: section of an auditorium, used when no venue is selected.
 * ------------------------------------------------------------------------- */
export const SeatingPlan: React.FC<IllustrationProps> = ({ className, title = "Seating plan of an auditorium." }) => (
  <svg viewBox="0 0 240 150" className={className} role="img" aria-label={title}>
    <title>{title}</title>
    <g fill="none" stroke={INK} strokeWidth="1">
      <rect x="80" y="122" width="80" height="16" fill={INK_FAINT} />
      {[24, 40, 56, 72, 88, 104].map((r) => (
        <path key={r} d={`M${120 - r} 120 A${r} ${r * 0.8} 0 0 1 ${120 + r} 120`} stroke={r > 80 ? INK_SOFT : INK} />
      ))}
      <path d="M120 120V16" stroke={INK_FAINT} strokeDasharray="3 4" />
    </g>
    <Label x={120} y={134} anchor="middle" size={9} color={INK_SOFT}>
      Stage
    </Label>
  </svg>
);

/* ---------------------------------------------------------------------------
 * SyncDiagram: KoreX plan pages written to Notion databases.
 * ------------------------------------------------------------------------- */
export const SyncDiagram: React.FC<IllustrationProps> = ({
  className,
  title = "Approved changes in KoreX are written to the matching Notion databases.",
}) => (
  <svg viewBox="0 0 320 120" className={className} role="img" aria-label={title}>
    <title>{title}</title>
    <defs>
      <marker id="sd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0L10 5L0 10z" fill={STEEL} />
      </marker>
    </defs>
    <g fill="#1d2226" stroke={INK} strokeWidth="1">
      <rect x="20" y="22" width="78" height="80" rx="3" />
      <path d="M32 40H86M32 52H76M32 64H86M32 76H70" stroke={INK_SOFT} />
      <rect x="32" y="84" width="22" height="8" fill={OK} stroke="none" opacity="0.6" />
    </g>
    <Label x={20} y={14} size={10}>Recovery plan</Label>
    {[0, 1, 2].map((i) => (
      <g key={i} fill="#1d2226" stroke={INK} strokeWidth="1">
        <rect x={214 + i * 8} y={30 - i * 8} width="76" height="72" rx="3" />
      </g>
    ))}
    <path d="M230 46H276M230 58H266M230 70H276" stroke={INK_SOFT} />
    <Label x={214} y={112} size={10}>Notion databases</Label>
    <path d="M108 62H200" stroke={STEEL} strokeWidth="1.4" markerEnd="url(#sd-arrow)" />
    <Label x={154} y={54} anchor="middle" size={10} color={STEEL}>
      after approval
    </Label>
  </svg>
);

/* ---------------------------------------------------------------------------
 * PassCard: a participant's gate pass.
 * ------------------------------------------------------------------------- */
export const PassCard: React.FC<IllustrationProps> = ({ className, title = "A participant gate pass with a QR code." }) => {
  const cells = [
    [0, 0], [1, 0], [2, 0], [4, 0], [6, 0], [7, 0], [8, 0],
    [0, 1], [2, 1], [3, 1], [6, 1], [8, 1],
    [0, 2], [1, 2], [2, 2], [5, 2], [6, 2], [7, 2], [8, 2],
    [3, 3], [4, 3], [7, 3],
    [1, 4], [2, 4], [4, 4], [5, 4], [8, 4],
    [0, 5], [3, 5], [6, 5], [7, 5],
    [0, 6], [1, 6], [2, 6], [4, 6], [5, 6], [8, 6],
    [0, 7], [2, 7], [3, 7], [7, 7],
    [0, 8], [1, 8], [2, 8], [5, 8], [6, 8], [8, 8],
  ];
  return (
    <svg viewBox="0 0 200 128" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <rect x="8" y="8" width="184" height="112" rx="6" fill="#242a2f" stroke={INK} strokeWidth="1" />
      <path d="M128 8V120" stroke={INK_SOFT} strokeDasharray="3 3" />
      <g transform="translate(140 36)">
        {cells.map(([x, y], i) => (
          <rect key={i} x={x * 5.5} y={y * 5.5} width="5" height="5" fill={INK} />
        ))}
      </g>
      <path d="M22 30H96" stroke={INK} strokeWidth="2" />
      <path d="M22 44H78M22 56H90" stroke={INK_SOFT} strokeWidth="1.5" />
      <rect x="22" y="80" width="40" height="16" rx="3" fill="none" stroke={OK} strokeWidth="1.2" />
      <Label x={42} y={92} anchor="middle" size={9} color={OK}>
        Gate 3
      </Label>
    </svg>
  );
};

/* ---------------------------------------------------------------------------
 * ImpactRings: how one outage reaches sessions, then people, then tasks.
 * ------------------------------------------------------------------------- */
export const ImpactRings: React.FC<IllustrationProps> = ({
  className,
  title = "One closed venue affects sessions first, then attendees and speakers, then tasks.",
}) => {
  const ring = (r: number, n: number, offset = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + offset;
      return [130 + r * Math.cos(a), 110 + r * Math.sin(a)] as const;
    });
  const r1 = ring(40, 4, 0.4);
  const r2 = ring(72, 7, 0.1);
  const r3 = ring(100, 10, 0.25);
  return (
    <svg viewBox="0 0 260 220" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <g fill="none" stroke={INK_FAINT}>
        <circle cx="130" cy="110" r="40" />
        <circle cx="130" cy="110" r="72" />
        <circle cx="130" cy="110" r="100" />
      </g>
      <g stroke={INK_SOFT} strokeWidth="1">
        {r1.map(([x, y], i) => (
          <line key={`a${i}`} x1={130} y1={110} x2={x} y2={y} stroke={ALARM} strokeOpacity="0.6" />
        ))}
        {r2.map(([x, y], i) => {
          const [px, py] = r1[i % r1.length];
          return <line key={`b${i}`} x1={px} y1={py} x2={x} y2={y} />;
        })}
        {r3.map(([x, y], i) => {
          const [px, py] = r2[i % r2.length];
          return <line key={`c${i}`} x1={px} y1={py} x2={x} y2={y} strokeDasharray="2 3" />;
        })}
      </g>
      {r3.map(([x, y], i) => (
        <circle key={`n3${i}`} cx={x} cy={y} r="3" fill="#1d2226" stroke={INK_SOFT} />
      ))}
      {r2.map(([x, y], i) => (
        <circle key={`n2${i}`} cx={x} cy={y} r="4" fill="#1d2226" stroke={INK} />
      ))}
      {r1.map(([x, y], i) => (
        <circle key={`n1${i}`} cx={x} cy={y} r="5" fill="#1d2226" stroke={ALARM} strokeWidth="1.4" />
      ))}
      <rect x="120" y="100" width="20" height="20" fill={ALARM} />
    </svg>
  );
};
