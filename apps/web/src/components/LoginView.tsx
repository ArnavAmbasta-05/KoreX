import React, { useState, useEffect } from "react";
import { Lock, User, AlertTriangle, Loader2 } from "lucide-react";
import { ROLES, getRole } from "../lib/roles";
import { MOCK_CREDENTIALS, verifyCredentials } from "../lib/mockAuth";
import { CampusPlan } from "./illustrations";

interface LoginViewProps {
  preselectRole?: string;
  onLogin: (roleId: string) => void;
  onViewFeatures?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ preselectRole, onLogin, onViewFeatures }) => {
  const [selectedRole, setSelectedRole] = useState<string>(preselectRole ?? "event_commander");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const role = getRole(selectedRole);
  const cred = MOCK_CREDENTIALS[selectedRole];

  // Clear any error and credentials when the persona changes.
  useEffect(() => {
    setError(null);
    setUsername("");
    setPassword("");
  }, [selectedRole]);

  const autofill = () => {
    if (cred) {
      setUsername(cred.username);
      setPassword(cred.password);
      setError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    // Mock check — no network, no token. See lib/mockAuth.ts.
    const ok = verifyCredentials(selectedRole, username, password);
    window.setTimeout(() => {
      if (ok) {
        onLogin(selectedRole);
      } else {
        setError("That username and password don't match this role. Use the demo credentials below.");
        setSubmitting(false);
      }
    }, 350);
  };

  const inputClass =
    "w-full h-10 pl-9 pr-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder:text-ink-500 focus:outline-none focus:border-steel-400";

  return (
    <div className="min-h-screen w-screen overflow-y-auto bg-ink-950 text-ink-200 font-sans">
      <div className="max-w-[1200px] mx-auto px-5 md:px-10 py-6 md:py-8 min-h-screen flex flex-col">
        <header className="flex items-center justify-between">
          <img src="/logo.png" alt="KoreX" className="h-8 w-auto object-contain" />
          {onViewFeatures && (
            <button
              onClick={onViewFeatures}
              className="text-sm font-medium text-ink-300 hover:text-ink-50 underline-offset-4 hover:underline"
            >
              How KoreX works
            </button>
          )}
        </header>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-16 items-center py-10">
          {/* Situation */}
          <section className="order-2 lg:order-1">
            <h1 className="font-display text-[2.5rem] md:text-[3.25rem] leading-[1.02] font-semibold text-ink-50 max-w-[16ch]">
              KBC 2026 operations console
            </h1>
            <p className="mt-4 text-base text-ink-300 max-w-[52ch]">
              KoreX keeps the KIIT Business Conclave running when plans break. It shows what a disruption
              affects, drafts a recovery plan, and changes nothing until a lead approves it.
            </p>
            <figure className="mt-8 panel p-3">
              <CampusPlan className="w-full h-auto" />
              <figcaption className="px-1 pt-2 text-xs text-ink-500">
                Today, 08:00. A ceiling leak closed the Main Auditorium. Its four sessions are moving to the
                Open Air Theatre and Campus 7.
              </figcaption>
            </figure>
          </section>

          {/* Sign in */}
          <section className="order-1 lg:order-2 panel p-6 md:p-7 w-full max-w-md lg:justify-self-end">
            <h2 className="font-display text-2xl font-semibold text-ink-50">Sign in</h2>
            <p className="mt-1 text-sm text-ink-400">Each role opens the modules that role needs.</p>

            <div
              role="note"
              className="mt-4 flex items-start gap-2 px-3 py-2 rounded-md bg-caution-500/10 border border-caution-500/30 text-xs text-caution-200"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
              <span>Demo sign-in. Credentials are checked in the browser only; there is no real account.</span>
            </div>

            <fieldset className="mt-5">
              <legend className="label mb-2">Role</legend>
              <div className="grid grid-cols-2 gap-1.5" role="radiogroup">
                {ROLES.map((r) => {
                  const active = r.id === selectedRole;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedRole(r.id)}
                      className={`flex items-center gap-2 h-9 px-2.5 rounded-md text-left text-sm border transition-colors duration-100 ${
                        active
                          ? "bg-white/[0.07] border-steel-300/60 text-ink-50"
                          : "border-white/[0.07] text-ink-300 hover:border-white/15 hover:text-ink-100"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: r.accent[0] }} />
                      <span className="truncate">{r.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-ink-500">
                {role.name}: {role.mandate} {role.sections.length} modules.
              </p>
            </fieldset>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <label className="block">
                <span className="label">Username</span>
                <span className="relative mt-1 block">
                  <User className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={inputClass}
                  />
                </span>
              </label>
              <label className="block">
                <span className="label">Password</span>
                <span className="relative mt-1 block">
                  <Lock className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                  />
                </span>
              </label>

              {error && (
                <div role="alert" className="px-3 py-2 rounded-md bg-alarm-500/10 border border-alarm-500/30 text-xs text-alarm-200 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !username || !password}
                className="w-full h-10 rounded-md bg-ink-100 hover:bg-white text-ink-950 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors duration-100"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Signing in
                  </>
                ) : (
                  <>Sign in as {role.name}</>
                )}
              </button>
            </form>

            {cred && (
              <div className="mt-4 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3 text-sm">
                <div className="text-ink-400">
                  Demo: <span className="font-mono text-xs text-ink-200">{cred.username}</span> /{" "}
                  <span className="font-mono text-xs text-ink-200">{cred.password}</span>
                </div>
                <button type="button" onClick={autofill} className="text-sm font-medium text-steel-300 hover:text-steel-200">
                  Fill in
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
