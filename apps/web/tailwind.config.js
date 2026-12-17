/**
 * KoreX design tokens.
 *
 * The console follows control-room practice (ISA-101 "high performance HMI"):
 * the normal state is calm and grey, and saturated colour is reserved for
 * things an operator must act on. Four families carry meaning:
 *   ink      neutral graphite surfaces and text
 *   steel    interactive elements, selection and links
 *   alarm    outages, failures, critical impact
 *   caution  warnings, at-risk items, things to check
 *   ok       confirmed, in service, committed
 *
 * @type {import('tailwindcss').Config}
 */
const ink = {
  50: "#f2f4f5",
  100: "#e6e9eb",
  200: "#d2d7db",
  300: "#b5bcc2",
  400: "#98a1a9",
  500: "#7b858d",
  600: "#5f6870",
  700: "#474f56",
  800: "#323a40",
  850: "#2a3136",
  900: "#242a2f",
  950: "#1d2226",
};
const steel = {
  50: "#eef3f8",
  100: "#dde7f1",
  200: "#bfd1e3",
  300: "#9fbad4",
  400: "#7fa2c4",
  500: "#6189b0",
  600: "#4d7196",
  700: "#3e5b78",
  800: "#33495f",
  900: "#2a3b4c",
  950: "#1f2b37",
};
const alarm = {
  50: "#fcefee",
  100: "#f9dcda",
  200: "#f3bcb8",
  300: "#ec958f",
  400: "#e46e66",
  500: "#d8524a",
  600: "#bb3f38",
  700: "#93322d",
  800: "#6c2723",
  900: "#4a1d1a",
  950: "#311513",
};
const caution = {
  50: "#fdf6ea",
  100: "#fbebcd",
  200: "#f6d69a",
  300: "#f0c06a",
  400: "#e9a944",
  500: "#d98f28",
  600: "#b8741c",
  700: "#8f5a19",
  800: "#674217",
  900: "#463015",
  950: "#2f2211",
};
const ok = {
  50: "#eef7f2",
  100: "#d8eee2",
  200: "#b3dcc6",
  300: "#8ac7a7",
  400: "#64b088",
  500: "#4a976f",
  600: "#3b7c5a",
  700: "#316349",
  800: "#284d3a",
  900: "#1f392c",
  950: "#172a21",
};

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        white: "#f3f5f6",
        black: "#121517",
        ink,
        steel,
        alarm,
        caution,
        ok,
      },
      fontFamily: {
        sans: ["Barlow", "system-ui", "sans-serif"],
        display: ['"Barlow Semi Condensed"', "Barlow", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      fontSize: {
        // Modular scale (1.2) anchored on a 15px body.
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        xs: ["0.75rem", { lineHeight: "1.125rem" }],
        sm: ["0.875rem", { lineHeight: "1.375rem" }],
        base: ["0.9375rem", { lineHeight: "1.5rem" }],
      },
      borderRadius: {
        // Radius follows role: controls are tight, panels slightly softer.
        DEFAULT: "4px",
        md: "5px",
        lg: "6px",
        xl: "8px",
        "2xl": "10px",
        "3xl": "12px",
        "4xl": "14px",
      },
      boxShadow: {
        raise: "0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 1px 2px 0 rgb(0 0 0 / 0.25)",
        pop: "0 12px 32px -8px rgb(0 0 0 / 0.55), 0 0 0 1px rgb(255 255 255 / 0.06)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
