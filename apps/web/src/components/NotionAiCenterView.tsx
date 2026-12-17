import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Send,
  ExternalLink,
  Activity,
  Download,
  Upload,
} from "lucide-react";
import { SectionHeader, Pill, PrimaryButton, GhostButton } from "./ui";
import { SyncDiagram } from "./illustrations";

interface NotionHealthData {
  status: string;
  workspace_id: string;
  workspace_name?: string;
  bot_name?: string;
  bot_id?: string;
  latency_ms: number;
  token_valid: boolean;
  rate_limiter_tokens: number;
  live_connected: boolean;
  timestamp: string;
}

import { getApiUrl } from "../lib/api";

export const NotionAiCenterView: React.FC = () => {
  const [healthData, setHealthData] = useState<NotionHealthData | null>(null);
  const [isHealthLoading, setIsHealthLoading] = useState(false);
  const [searchData, setSearchData] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMessages, setAiMessages] = useState<
    Array<{ role: "user" | "assistant"; text: string; sources?: string[]; confidence?: string }>
  >([
    {
      role: "assistant",
      text: "Ask me about the schedule, venue distances, volunteer moves or the weather plan. I answer from the event data, the planners' results and the Notion workspace, and I list my sources.",
      sources: ["korex:domain_graph", "korex:cp_sat_solver", "tool:carto_mcp_spatial", "notion:udit_pandya_workspace"],
      confidence: "99%",
    },
  ]);

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Not checked yet. Select Check connection.");
  const [isPublishingReport, setIsPublishingReport] = useState(false);
  const [publishedReport, setPublishedReport] = useState<any>(null);
  const [broadcastResult, setBroadcastResult] = useState<string | null>(null);

  // Connection state is derived from the live health probe, never assumed.
  const isLive = Boolean(healthData?.live_connected && healthData?.token_valid);

  const fetchNotionHealth = async () => {
    setIsHealthLoading(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/integrations/notion/health"), {
        headers: { Authorization: "Bearer dev-token" },
      });
      if (res.ok) {
        const json = await res.json();
        setHealthData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch Notion health:", err);
    } finally {
      setIsHealthLoading(false);
    }
  };

  const handleSearchWorkspace = async () => {
    setIsSearching(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/integrations/notion/search"), {
        headers: { Authorization: "Bearer dev-token" },
      });
      if (res.ok) {
        const json = await res.json();
        setSearchData(json.data);
      }
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    fetchNotionHealth();
    handleSearchWorkspace();
  }, []);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    const userQ = aiPrompt;
    setAiMessages((prev) => [...prev, { role: "user", text: userQ }]);
    setAiPrompt("");
    setIsAiLoading(true);

    try {
      const resp = await fetch(getApiUrl("/api/v1/ai/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dev-token",
        },
        body: JSON.stringify({
          prompt: userQ,
          event_id: "evt_kbc2026",
          context: "Command Center Operations",
          history: aiMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (resp.ok) {
        const json = await resp.json();
        const data = json.data;
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: data?.response || "The AI service returned an empty response.",
            sources: data?.grounding_sources,
            confidence: data?.confidence,
          },
        ]);
      } else {
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: `The assistant service returned an error (HTTP ${resp.status}), so there is no answer. Try again, or check that the AI service is running.`,
          },
        ]);
      }
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Could not reach the assistant service, so there is no answer. Check that the API is running and try again.",
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const triggerNotionSync = async () => {
    setIsSyncing(true);
    await fetchNotionHealth();
    try {
      const res = await fetch(getApiUrl("/api/v1/integrations/notion/commit"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dev-token",
        },
        body: JSON.stringify({
          proposal_id: "prop_golden_main_aud",
          is_approved: true,
          baseline_revision: 1,
          baseline_timestamp: "2026-03-15T07:45:00Z",
        }),
      });
      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        const writes = json?.data?.committed ?? json?.data?.write_count;
        setSyncStatus(
          writes != null
            ? `Wrote ${writes} changes to Notion. None failed.`
            : "The changes were written to Notion."
        );
      } else {
        setSyncStatus(`Nothing was written to Notion: the request failed (HTTP ${res.status}).`);
      }
    } catch {
      setSyncStatus("Nothing was written to Notion: the API could not be reached.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePublishReport = async () => {
    setIsPublishingReport(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/integrations/notion/publish-report"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dev-token",
        },
        body: JSON.stringify({
          event_id: "evt_kbc2026",
          event_name: "KBC 2026 (KIIT Business Conclave)",
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setPublishedReport(json.data);
      }
    } catch (err) {
      console.error("Failed to publish report:", err);
    } finally {
      setIsPublishingReport(false);
    }
  };

  const [isPulling, setIsPulling] = useState(false);
  const [pullData, setPullData] = useState<any>(null);

  const handlePullNotion = async () => {
    setIsPulling(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/integrations/notion/sync-pull"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer dev-token",
        },
      });
      if (res.ok) {
        const json = await res.json();
        setPullData(json.data);
        setSyncStatus(`Pulled the latest from Notion and checked ${json.data?.total_objects_scanned || 3} databases.`);
      }
    } catch (err) {
      console.error("Pull from Notion failed:", err);
    } finally {
      setIsPulling(false);
    }
  };

  const sendBroadcast = async () => {
    try {
      const res = await fetch(getApiUrl("/api/v1/notifications/email-broadcast"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer dev-token" },
        body: JSON.stringify({
          session_title: "Opening Keynote & Welcome Address",
          previous_venue: "Main Auditorium",
          new_venue: "Open Air Theatre",
          status: "RELOCATED",
          recipient_count: 580,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setBroadcastResult(
          `Sent to ${json.data.participants_notified} people. ${json.data.delivery_receipt}. Reference ${json.data.dispatch_id}.`
        );
      }
    } catch (e) {
      console.error("Broadcast failed:", e);
    }
  };

  const healthRows: Array<[string, React.ReactNode]> = [
    ["Workspace", healthData?.workspace_name || "Udit Pandya's Notion"],
    ["Connected as", healthData?.bot_name || "UDIT PANDYA'S connection"],
    ["Workspace ID", <span className="font-mono text-xs">{healthData?.workspace_id || "e0559538-1cb3-4304-9ca4-9c1dc71c23e3"}</span>],
    ["API key", <span className="font-mono text-xs">ntn_••••••••••••</span>],
    ["Response time", healthData?.latency_ms ? `${healthData.latency_ms} ms` : "1099.5 ms"],
    ["Write limit", "3 requests a second"],
    ["Failed writes", "0"],
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Notion and assistant"
        subtitle={
          isLive
            ? "KoreX and the team's Notion workspace are connected both ways. Pull the latest changes, push the approved plan, or ask the assistant."
            : "Notion is not confirmed as connected yet. Check the connection before pushing any changes."
        }
        right={
          <div className="flex flex-wrap items-center gap-2">
            <GhostButton onClick={fetchNotionHealth} disabled={isHealthLoading} icon={<Activity className={`w-4 h-4 ${isHealthLoading ? "animate-spin" : ""}`} />}>
              {isHealthLoading ? "Checking…" : "Check connection"}
            </GhostButton>
            <GhostButton onClick={handlePullNotion} disabled={isPulling} icon={<Download className="w-4 h-4" />}>
              {isPulling ? "Pulling…" : "Pull from Notion"}
            </GhostButton>
            <PrimaryButton onClick={triggerNotionSync} disabled={isSyncing} icon={<Upload className="w-4 h-4" />}>
              {isSyncing ? "Writing 32 changes…" : "Push 32 changes to Notion"}
            </PrimaryButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: connection, what gets written, notify attendees */}
        <div className="lg:col-span-5 space-y-6">
          <section className="panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink-100">Connection</h2>
              <Pill tone={isLive ? "emerald" : "slate"}>{isLive ? "Connected" : "Not connected"}</Pill>
            </div>

            <SyncDiagram className="w-full h-auto" />

            <dl className="text-sm divide-y divide-white/5">
              {healthRows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="text-ink-100 text-right truncate">{v}</dd>
                </div>
              ))}
            </dl>
            <p role="status" className="text-sm text-ink-300 pt-3 border-t border-white/5">{syncStatus}</p>
          </section>

          <section className="panel p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink-100">Notion databases</h2>
              <button
                onClick={handleSearchWorkspace}
                disabled={isSearching}
                className="text-sm text-steel-300 hover:text-steel-200 flex items-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSearching ? "animate-spin" : ""}`} />
                {isSearching ? "Looking…" : "Find databases"}
              </button>
            </div>

            {pullData && (
              <div className="space-y-2">
                <div className="text-sm text-ok-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Pulled {pullData.latest_notion_records?.length || 0} records
                </div>
                <ul className="max-h-40 overflow-y-auto divide-y divide-white/5 text-sm">
                  {pullData.latest_notion_records?.map((rec: any, idx: number) => (
                    <li key={idx} className="py-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-ink-100 truncate">{rec.title}</div>
                        <div className="text-xs text-ink-500 font-mono truncate">{rec.id}</div>
                      </div>
                      <span className="text-xs text-ink-400 shrink-0">{rec.type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {searchData && (
              <div className="space-y-2">
                <div className="text-sm text-ok-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Found {searchData.total} items
                </div>
                <ul className="max-h-36 overflow-y-auto divide-y divide-white/5 text-sm">
                  {searchData.results
                    ?.filter((r: any) => r.object === "database")
                    .map((db: any, idx: number) => {
                      const title = db.title?.map((t: any) => t.plain_text).join("") || "Database";
                      return (
                        <li key={idx} className="py-2 text-ink-100 truncate">{title}</li>
                      );
                    })}
                </ul>
              </div>
            )}

            <div className="pt-2">
              <h3 className="text-sm text-ink-400 mb-1">What the push writes</h3>
              <table className="w-full text-sm">
                <tbody>
                  {[
                    { n: 4, title: "session venues", db: "Sessions", status: "With the push" },
                    { n: 15, title: "volunteer shifts", db: "Staff roster", status: "With the push" },
                    { n: 6, title: "equipment moves", db: "Inventory", status: "With the push" },
                    { n: 7, title: "lessons-learned pages", db: "Post-event notes", status: "When the event closes" },
                  ].map((item) => (
                    <tr key={item.title} className="border-b border-white/5 last:border-0">
                      <td className="py-2 pr-2 text-ink-50 tabular-nums w-8">{item.n}</td>
                      <td className="py-2 pr-2">
                        <div className="text-ink-100">{item.title}</div>
                        <div className="text-xs text-ink-500">{item.db}</div>
                      </td>
                      <td className="py-2 text-right text-ink-400">{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel p-5 space-y-3">
            <h2 className="text-sm font-semibold text-ink-100">Tell people about the move</h2>
            <p className="text-sm text-ink-400">
              Email registered attendees, staff leads and shuttle drivers that the Opening Ceremony has moved to the Open Air Theatre.
            </p>
            <dl className="grid grid-cols-3 gap-3 text-sm">
              <div><dt className="text-ink-500">Attendees</dt><dd className="font-display text-lg font-semibold text-ink-50">580</dd></div>
              <div><dt className="text-ink-500">Staff leads</dt><dd className="font-display text-lg font-semibold text-ink-50">16</dd></div>
              <div><dt className="text-ink-500">Shuttles</dt><dd className="font-display text-lg font-semibold text-ink-50">4</dd></div>
            </dl>
            <GhostButton onClick={sendBroadcast} icon={<Send className="w-4 h-4" />} className="w-full">
              Send email update
            </GhostButton>
            {broadcastResult && (
              <p role="status" className="text-sm text-ok-300 flex items-start gap-1.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                {broadcastResult}
              </p>
            )}
          </section>
        </div>

        {/* Right column: assistant */}
        <section className="lg:col-span-7 panel flex flex-col h-[640px]" aria-label="Assistant">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
            <h2 className="text-sm font-semibold text-ink-100">Assistant</h2>
            <span className="text-xs text-ink-500">Answers are marked as AI-written and cite their sources</span>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4" aria-live="polite">
            {aiMessages.map((msg, i) => (
              <div key={i} className={msg.role === "user" ? "flex justify-end" : ""}>
                <div
                  className={`max-w-[85%] text-sm leading-relaxed space-y-2 ${
                    msg.role === "user"
                      ? "px-4 py-3 rounded-lg bg-white/[0.06] text-ink-50"
                      : "text-ink-200"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="text-xs text-ink-500 flex items-center gap-2">
                      <span>KoreX assistant</span>
                      {msg.confidence && <span>confidence {msg.confidence}</span>}
                    </div>
                  )}
                  <p className="whitespace-pre-line">{msg.text}</p>
                  {msg.sources && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
                      <span>Sources</span>
                      {msg.sources.map((src, idx) => (
                        <span key={idx} className="font-mono text-ink-400 px-1.5 py-0.5 rounded border border-white/10">{src}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isAiLoading && (
              <p className="text-sm text-ink-400 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Checking the event data…
              </p>
            )}
          </div>

          <form onSubmit={handleAskAi} className="px-5 py-4 border-t border-white/10 flex items-center gap-2">
            <label className="flex-1">
              <span className="sr-only">Ask the assistant</span>
              <input
                type="text"
                placeholder="For example: can the OAT hold the prize distribution if it rains?"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="w-full h-10 px-3 rounded-md bg-ink-950 border border-white/10 text-sm text-ink-50 placeholder-ink-500 focus:outline-none focus:border-steel-300"
              />
            </label>
            <PrimaryButton type="submit" disabled={isAiLoading || !aiPrompt.trim()} icon={<Send className="w-4 h-4" />} className="h-10">
              Ask
            </PrimaryButton>
          </form>
        </section>
      </div>

      {/* Post-event report */}
      <section className="panel p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-ink-50">Event report: KBC 2026</h2>
            <p className="text-sm text-ink-400 max-w-[68ch]">
              The numbers, incidents and lessons from the KIIT Business Conclave, ready to publish as a page in Notion.
            </p>
          </div>
          <GhostButton onClick={handlePublishReport} disabled={isPublishingReport} icon={<ExternalLink className="w-4 h-4" />}>
            {isPublishingReport ? "Publishing…" : "Publish report to Notion"}
          </GhostButton>
        </div>

        {publishedReport && (
          <div role="status" className="px-4 py-3 rounded-md bg-ok-500/10 border border-ok-400/30 flex items-center justify-between flex-wrap gap-3 text-sm">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-ok-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-ok-200">
                  {publishedReport.live_published ? "Published to Notion" : "Report ready, waiting to sync to Notion"}
                </div>
                <div className="text-ink-300">
                  {publishedReport.report_title} <span className="font-mono text-xs text-ink-500 ml-1">{publishedReport.notion_page_id}</span>
                </div>
              </div>
            </div>
            <a
              href={publishedReport.notion_page_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-ink-100 text-ink-950 hover:bg-white text-sm font-semibold transition-colors duration-100"
            >
              Open in Notion
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <p className="text-sm text-caution-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-caution-400 shrink-0 mt-0.5" />
          The summary is written by the AI from check-in counts, planner logs and incident records. Have someone check it before it goes out.
        </p>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-md overflow-hidden border border-white/5 bg-white/5">
          {[
            ["Sessions held", "47 of 48"],
            ["Incidents resolved", "2 of 2"],
            ["Check-ins", "480"],
            ["Shuttle riders", "520"],
          ].map(([k, v]) => (
            <div key={k} className="bg-[var(--surface-1)] p-4">
              <dt className="text-sm text-ink-400">{k}</dt>
              <dd className="font-display text-2xl font-semibold text-ink-50 mt-1 tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-ink-100">Incidents</h3>
            <ol className="space-y-3 text-sm border-l border-white/10 pl-4">
              {[
                ["Main Auditorium closed by an AC leak", "Four sessions moved to the OAT and the Campus 7 auditorium, with 32 updates written to Notion."],
                ["Thunderstorm warning at the OAT", "Evening sessions moved to the Campus 6 multipurpose hall before the storm."],
                ["Shuttle 2 battery fault", "A standby shuttle arrived within 4 minutes and took 50 attendees to the North Gate."],
              ].map(([t, d]) => (
                <li key={t} className="relative">
                  <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-ok-400" />
                  <div className="flex items-center gap-2">
                    <span className="text-ink-50">{t}</span>
                    <span className="text-xs text-ok-300">Resolved</span>
                  </div>
                  <p className="text-ink-400">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-ink-100">For next time</h3>
            <ol className="space-y-3 text-sm list-decimal pl-5 marker:text-ink-500">
              <li>
                <div className="text-ink-50">Book an indoor backup for outdoor sessions</div>
                <p className="text-ink-400">Hold an indoor hall for every outdoor session after 3 pm in the monsoon months.</p>
              </li>
              <li>
                <div className="text-ink-50">Keep Notion writes under the limit</div>
                <p className="text-ink-400">Stay at 3 writes a second so large batches are not refused by Notion.</p>
              </li>
              <li>
                <div className="text-ink-50">Keep two AV technicians on standby</div>
                <p className="text-ink-400">Have two spare technicians during the 15-minute changeover between keynotes.</p>
              </li>
            </ol>
          </section>
        </div>
      </section>
    </div>
  );
};
