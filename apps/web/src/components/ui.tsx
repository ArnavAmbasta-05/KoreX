import React from "react";
import type { Variants } from "framer-motion";
import clsx from "clsx";

/* ----------------------------------------------------------------------------
 * Motion
 *
 * The console keeps motion for moments that answer an action (opening a
 * menu, switching a tab, confirming a write). Content does not animate in on
 * scroll, so these wrappers render their children as-is. They keep their
 * names so existing views need no structural changes.
 * ------------------------------------------------------------------------- */
export const easeOutExpo = [0.2, 0.8, 0.2, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
};

export const stagger: Variants = {
  hidden: {},
  show: {},
};

type WrapperProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "li";
};

export const Reveal: React.FC<WrapperProps> = ({ children, className, as = "div" }) => {
  const Tag = as;
  return <Tag className={className}>{children}</Tag>;
};

export const RevealGroup: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => <div className={className}>{children}</div>;

export const Item: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => <div className={className}>{children}</div>;

/* ----------------------------------------------------------------------------
 * AnimatedNumber: kept for API compatibility. Figures render at their real
 * value immediately; an operator should never read a count-up in progress.
 * ------------------------------------------------------------------------- */
export const AnimatedNumber: React.FC<{
  value: number;
  decimals?: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}> = ({ value, decimals = 0, className, prefix = "", suffix = "" }) => (
  <span className={clsx("tabular-nums", className)}>
    {prefix}
    {value.toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}
    {suffix}
  </span>
);

/* Tilt: formerly a 3D hover surface. Now a plain wrapper. */
export const Tilt: React.FC<{
  children: React.ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
}> = ({ children, className }) => <div className={clsx("relative", className)}>{children}</div>;

/* ----------------------------------------------------------------------------
 * SectionHeader: title first, with an optional quiet context line.
 * ------------------------------------------------------------------------- */
export const SectionHeader: React.FC<{
  label?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}> = ({ label, title, subtitle, icon, right, className }) => (
  <div className={clsx("flex flex-col md:flex-row md:items-end justify-between gap-4", className)}>
    <div className="space-y-1 min-w-0">
      {label && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-400">
          {icon && <span className="text-ink-500">{icon}</span>}
          <span>{label}</span>
        </div>
      )}
      <h1 className="font-display text-[1.75rem] leading-tight font-semibold text-ink-50">{title}</h1>
      {subtitle && <p className="text-sm text-ink-400 max-w-[68ch]">{subtitle}</p>}
    </div>
    {right && <div className="shrink-0">{right}</div>}
  </div>
);

/* ----------------------------------------------------------------------------
 * Pill: status tag. Colour only when the status needs attention.
 * ------------------------------------------------------------------------- */
const PILL_TONES: Record<string, string> = {
  cyan: "bg-steel-500/15 text-steel-200 border-steel-400/30",
  violet: "bg-steel-500/15 text-steel-200 border-steel-400/30",
  emerald: "bg-ok-500/15 text-ok-200 border-ok-400/30",
  amber: "bg-caution-500/15 text-caution-200 border-caution-400/35",
  rose: "bg-alarm-500/15 text-alarm-200 border-alarm-400/35",
  slate: "bg-white/[0.04] text-ink-300 border-white/10",
};

export const Pill: React.FC<{
  children: React.ReactNode;
  tone?: "cyan" | "emerald" | "amber" | "rose" | "violet" | "slate";
  className?: string;
}> = ({ children, tone = "slate", className }) => (
  <span
    className={clsx(
      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border",
      PILL_TONES[tone],
      className
    )}
  >
    {children}
  </span>
);

export const LiveDot: React.FC<{ color?: string; className?: string }> = ({
  color = "#64b088",
  className,
}) => <span className={clsx("live-dot", className)} style={{ backgroundColor: color }} />;

/* ----------------------------------------------------------------------------
 * Buttons. One primary per screen region; everything else is secondary.
 * ------------------------------------------------------------------------- */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: React.ReactNode };

export const PrimaryButton: React.FC<ButtonProps> = ({ children, className, icon, ...rest }) => (
  <button
    className={clsx(
      "inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md text-sm font-semibold",
      "bg-ink-100 text-ink-950 hover:bg-white active:bg-ink-200 transition-colors duration-100",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      className
    )}
    {...rest}
  >
    {icon}
    {children}
  </button>
);

export const GhostButton: React.FC<ButtonProps> = ({ children, className, icon, ...rest }) => (
  <button
    className={clsx(
      "inline-flex items-center justify-center gap-2 h-9 px-3.5 rounded-md text-sm font-medium text-ink-200",
      "border border-white/10 hover:border-white/20 hover:bg-white/[0.04] hover:text-ink-50 transition-colors duration-100",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      className
    )}
    {...rest}
  >
    {icon}
    {children}
  </button>
);

/* ----------------------------------------------------------------------------
 * StatCard: a read-out. Label, figure, one line of context.
 * `tone` colours only the figure's icon, and only when it signals a state.
 * ------------------------------------------------------------------------- */
export const StatCard: React.FC<{
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: string;
}> = ({ label, value, decimals, suffix, prefix, hint, icon, tone }) => (
  <div className="panel h-full p-4 flex flex-col gap-2">
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-ink-300">{label}</span>
      {icon && (
        <span className="text-ink-500" style={tone ? { color: tone } : undefined}>
          {icon}
        </span>
      )}
    </div>
    <div className="font-display text-[2rem] leading-none font-semibold text-ink-50">
      <AnimatedNumber value={value} decimals={decimals} prefix={prefix} suffix={suffix} />
    </div>
    {hint && <p className="text-xs text-ink-400 leading-relaxed">{hint}</p>}
  </div>
);

/* ----------------------------------------------------------------------------
 * Panel: the standard container. `featured` adds a steel edge for the one
 * thing on a screen that needs the operator's attention first.
 * ------------------------------------------------------------------------- */
export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
  featured?: boolean;
  hover?: boolean;
}> = ({ children, className, featured, hover }) => (
  <div
    className={clsx(
      "panel",
      featured && "border-steel-400/40",
      hover && "panel-interactive",
      className
    )}
  >
    {children}
  </div>
);
