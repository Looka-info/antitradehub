"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Icon } from "@iconify/react";
import { toast } from "sonner";
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";

/* ─────────── Types ─────────── */
export interface Server {
  id: string;
  name: string;
  ip_address: string;
  status: "running" | "stopped" | "restarting";
  plan_type: "bot" | "vps";
  plan_name: string;
  cpu_cores: number;
  ram_mb: number;
  storage_gb: number;
  bandwidth_tb: number;
  bandwidth_used: number;
  os_distro: string;
  ssh_key: string | null;
  root_password?: string | null;
}
interface Props { initialServers: Server[]; demoMode?: boolean; }
type Tab = "overview" | "logs" | "console" | "metrics" | "backups" | "variables" | "settings";

/* ─────────── Mock data ─────────── */
const ACTIVITY = [
  { icon: "solar:git-commit-bold",     color: "text-purple-400", text: "feat: implement core bot framework with event handlers", time: "31m ago" },
  { icon: "solar:git-commit-bold",     color: "text-purple-400", text: "feat: add tokenManager utility for batch DB insertion",  time: "3h ago"  },
  { icon: "solar:git-commit-bold",     color: "text-purple-400", text: "feat: implement interactionCreate event handlers",        time: "5h ago"  },
  { icon: "solar:refresh-circle-bold", color: "text-cyan-400",   text: "Rebuild triggered",                                      time: "19h ago" },
  { icon: "solar:git-commit-bold",     color: "text-purple-400", text: "chore: remove unused env variables",                     time: "19h ago" },
  { icon: "solar:stop-circle-bold",    color: "text-red-400",    text: "Application stopped",                                    time: "19h ago" },
];
const LVL: Record<string, string> = {
  info: "text-cyan-400", debug: "text-purple-400", warn: "text-yellow-400", error: "text-red-400",
};
const NAV_ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview",  label: "Overview",  icon: "solar:home-2-bold-duotone"         },
  { id: "metrics",   label: "Metrics",   icon: "solar:chart-square-bold-duotone"   },
  { id: "logs",      label: "Logs",      icon: "solar:document-text-bold-duotone"  },
  { id: "console",   label: "Console",   icon: "solar:terminal-bold-duotone"       },
  { id: "backups",   label: "Backups",   icon: "solar:database-bold-duotone"       },
  { id: "variables", label: "Variables", icon: "solar:code-bold-duotone"           },
  { id: "settings",  label: "Settings",  icon: "solar:settings-bold-duotone"       },
];

/* ─────────── Component ─────────── */
export default function HostingDashboardClient({ initialServers, demoMode = false }: Props) {
  const [servers, setServers]           = useState<Server[]>(initialServers);
  const [activeId, setActiveId]         = useState<string>(initialServers[0]?.id ?? "");
  const [tab, setTab]                   = useState<Tab>("overview");
  const [isLoading, setIsLoading]       = useState(false);
  const [sidebarOpen, setSidebarOpen]   = useState(true);

  const [envVarsByServer, setEnvVarsByServer] = useState<Record<string, { key: string; value: string }[]>>({});
  const [newKey, setNewKey]             = useState("");
  const [newVal, setNewVal]             = useState("");

  const [consoleLogsByServer, setConsoleLogsByServer] = useState<Record<string, { text: string; type: "output"|"input"|"system" }[]>>({});
  const [cInput, setCInput]             = useState("");
  const cEnd                            = useRef<HTMLDivElement>(null);

  const [backupsByServer, setBackupsByServer] = useState<Record<string, { id: string; name: string; size: string; time: string }[]>>({});
  const [logsByServer, setLogsByServer] = useState<Record<string, { t: string; lvl: string; msg: string }[]>>({});

  const [metrics, setMetrics]           = useState<any[]>([]);
  const [sshKey, setSshKey]             = useState("");
  const [selOs, setSelOs]               = useState("ubuntu-22.04");
  const [reinWord, setReinWord]         = useState("");
  const [logQ, setLogQ]                 = useState("");

  const [uptimeByServer, setUptimeByServer] = useState<Record<string, number>>({});

  const server = useMemo(() => servers.find(s => s.id === activeId) ?? null, [servers, activeId]);

  const cLogs = useMemo(() => {
    if (!server) return [];
    if (consoleLogsByServer[server.id]) return consoleLogsByServer[server.id];
    return [{ text: `[Hosting] Secure shell connection established to ${server.name} (${server.ip_address}).`, type: "system" as const }];
  }, [consoleLogsByServer, server]);

  const setCLogs = (updater: any) => {
    if (!server) return;
    setConsoleLogsByServer(prev => {
      const current = prev[server.id] || [
        { text: `[Hosting] Secure shell connection established to ${server.name} (${server.ip_address}).`, type: "system" as const },
      ];
      const next = typeof updater === "function" ? updater(current) : updater;
      return { ...prev, [server.id]: next };
    });
  };

  const uptime = useMemo(() => {
    if (!server) return 0;
    if (uptimeByServer[server.id] !== undefined) return uptimeByServer[server.id];
    return server.status === "running" ? 32 : 0;
  }, [uptimeByServer, server]);

  const setUptime = (val: number | ((prev: number) => number)) => {
    if (!server) return;
    setUptimeByServer(prev => {
      const curr = prev[server.id] ?? (server.status === "running" ? 32 : 0);
      const next = typeof val === "function" ? val(curr) : val;
      return { ...prev, [server.id]: next };
    });
  };

  const getEnvVarsForServer = (srv: Server) => {
    if (envVarsByServer[srv.id]) return envVarsByServer[srv.id];
    if (srv.plan_type === "bot") {
      return [
        { key: "DISCORD_TOKEN", value: "MTc4MzE3MTU4MTMwN.GxZ92X.J2f41..." },
        { key: "DATABASE_URL", value: "postgresql://postgres:password@localhost:5432" },
        { key: "PREFIX", value: "!" },
      ];
    }
    return [
      { key: "PORT", value: "8000" },
      { key: "SSH_USER", value: "root" },
      { key: "NODE_ENV", value: "production" },
    ];
  };

  const setEnvVarsForServer = (srvId: string, vars: { key: string; value: string }[]) => {
    setEnvVarsByServer(prev => ({ ...prev, [srvId]: vars }));
  };

  const getBackupsForServer = (srv: Server) => {
    if (backupsByServer[srv.id]) return backupsByServer[srv.id];
    if (srv.plan_type === "vps") {
      return [{ id: `snap-auto-${srv.id}`, name: "daily-backup-auto.tar.gz", size: "24.5 MB", time: "1 day ago" }];
    }
    return [];
  };

  const currentLogs = useMemo(() => {
    if (!server) return [];
    if (logsByServer[server.id]) return logsByServer[server.id];
    return server.status === "stopped"
      ? [{ t: new Date().toLocaleTimeString(), lvl: "info", msg: `[SYSTEM] Server daemon stopped.` }]
      : [
          { t: "20:41:56", lvl: "info",  msg: `[SYNC] Legitimacy proof in #are-we-legit is already up to date.` },
          { t: "20:42:01", lvl: "debug", msg: `[DB]   Refreshed session token — TTL extended 3600s.` },
          { t: "20:42:10", lvl: "warn",  msg: `[NET]  Connection latency spike detected: 245 ms.` },
          { t: "20:42:29", lvl: "info",  msg: `[SYNC] Legitimacy proof in #are-we-legit is already up to date.` },
          { t: "20:42:29", lvl: "debug", msg: `[CMD]  Received interaction: /config automod` },
          { t: "20:43:15", lvl: "info",  msg: `[SYSTEM] Server ${server.name} is active and listening on ${server.ip_address}.` }
        ];
  }, [logsByServer, server]);

  useEffect(() => {
    const g = () => {
      const on = server?.status === "running";
      return {
        t:   new Date().toTimeString().slice(0, 8),
        mem: on ? ~~(Math.random() * 200 + 60) : 0,
        cpu: on ? ~~(Math.random() * 12 + 1)   : 0,
        dr:  on ? (Math.random() > 0.7 ? ~~(Math.random() * 8 + 1) : 0)   : 0,
        dw:  on ? (Math.random() > 0.8 ? +(Math.random() * 2).toFixed(1) : 0) : 0,
        nu:  on ? +(Math.random() * 4 + 0.5).toFixed(1) : 0,
        nd:  on ? +(Math.random() * 9 + 1).toFixed(1)   : 0,
      };
    };
    setMetrics(Array.from({ length: 20 }, g));
    const id = setInterval(() => setMetrics(p => [...p.slice(1), g()]), 3000);
    return () => clearInterval(id);
  }, [activeId, server?.status]);

  useEffect(() => {
    if (server?.status !== "running") return;
    const id = setInterval(() => setUptime(m => m + 1), 60_000);
    return () => clearInterval(id);
  }, [server?.status]);

  useEffect(() => { cEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [cLogs]);
  useEffect(() => { setSshKey(server?.ssh_key ?? ""); }, [activeId]);

  const doAction = async (action: string, extra?: Record<string, any>) => {
    if (!server) return;
    setIsLoading(true);

    if (demoMode) {
      setTimeout(() => {
        setIsLoading(false);
        let consoleOutput = "";
        setServers(prev => prev.map(s => {
          if (s.id !== server.id) return s;
          const u = { ...s };
          if (action === "START") { u.status = "running"; consoleOutput = "Starting virtual environment...\nService daemon spawned successfully.\nStatus: RUNNING."; }
          if (action === "STOP")  { u.status = "stopped"; setUptime(0); consoleOutput = "Sending SIGTERM to process group...\nCleaning up runtime sockets...\nStatus: STOPPED."; }
          if (action === "RESTART") {
            u.status = "restarting"; setUptime(0);
            consoleOutput = "Restart command received.\nRebooting kernel...\nRemounting file systems...\nInitializing runtime services...\nStatus: RUNNING.";
            setTimeout(() => {
              setServers((p: Server[]) => p.map(x => x.id === s.id ? { ...x, status: "running" } : x));
              setCLogs((c: any[]) => [...c, { text: `[SYSTEM] Reboot sequence completed. Status: RUNNING`, type: "system" as const }]);
            }, 3000);
          }
          if (action === "UPDATE_SSH") { u.ssh_key = extra?.sshKey; consoleOutput = "Injecting new SSH public key into authorized_keys...\nSSH key configuration reloaded."; }
          if (action === "REINSTALL") {
            u.status = "running"; u.os_distro = extra?.osDistro; setUptime(0);
            u.root_password = Math.random().toString(36).slice(-10) + "!";
            consoleOutput = `Initializing operating system teardown...\nFormatting virtual block device...\nExtracting base OS archive: ${extra?.osDistro}...\nGenerating random root password...\nRestarting system...\nStatus: RUNNING.`;
          }
          return u;
        }));
        if (consoleOutput) {
          setCLogs((p: any[]) => [...p, ...consoleOutput.split("\n").map((line: string) => ({ text: line, type: "system" as const }))]);
        }
        const timeStr = new Date().toTimeString().slice(0, 8);
        let logMsg = ""; let logLvl = "info";
        if (action === "START")      logMsg = `[SYSTEM] Started server.`;
        if (action === "STOP")     { logMsg = `[SYSTEM] Stopped server.`;                       logLvl = "warn"; }
        if (action === "RESTART")    logMsg = `[SYSTEM] Triggered reboot sequence.`;
        if (action === "UPDATE_SSH") logMsg = `[SSH] SSH Key updated.`;
        if (action === "REINSTALL") { logMsg = `[SYSTEM] OS Reinstall to ${extra?.osDistro} executed.`; logLvl = "warn"; }
        if (logMsg) {
          setLogsByServer((prev: Record<string, any[]>) => {
            const list = prev[server.id] || [];
            return { ...prev, [server.id]: [...list, { t: timeStr, lvl: logLvl, msg: logMsg }] };
          });
        }
        toast.success(`[Demo Mode] ${action} executed successfully.`);
      }, 600);
      return;
    }

    try {
      const res  = await fetch("/api/hosting/server-action", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serverId: server.id, action, data: extra }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Action failed");
      setServers(prev => prev.map(s => {
        if (s.id !== server.id) return s;
        const u = { ...s };
        if (action === "START")      u.status = "running";
        if (action === "STOP")     { u.status = "stopped";    setUptime(0); }
        if (action === "RESTART")  { u.status = "restarting"; setUptime(0);
          setTimeout(() => setServers(p => p.map(x => x.id === s.id ? { ...x, status: "running" } : x)), 3000); }
        if (action === "UPDATE_SSH") u.ssh_key   = extra?.sshKey;
        if (action === "REINSTALL") { u.status = "running"; u.os_distro = extra?.osDistro; setUptime(0); }
        return json.server ? { ...s, ...json.server } : u;
      }));
      if (json.consoleOutput) {
        setCLogs((p: any[]) => [...p, ...json.consoleOutput.split("\n").map((line: string) => ({ text: line, type: "system" as const }))]);
      }
      toast.success(json.message ?? `${action} completed`);
    } catch (e: any) { toast.error(e.message ?? "Failed"); }
    finally           { setIsLoading(false); }
  };

  const submitCmd = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = cInput.trim(); if (!cmd) return;
    const sid = server?.id.slice(0, 12) ?? "node";
    const push = (text: string, type: "output"|"input"|"system" = "output") =>
      setCLogs((p: any[]) => [...p, { text, type }]);
    push(`$ ${cmd}`, "input");
    switch (cmd.toLowerCase()) {
      case "help":   push("Commands: status | logs | start | stop | restart | neofetch | clear"); break;
      case "status": push(`Status: ${server?.status?.toUpperCase()}`);
                     push(`CPU: ${server?.cpu_cores} vCPU  RAM: ${server?.ram_mb} MB  Disk: ${server?.storage_gb} GB`); break;
      case "logs":   currentLogs.slice(-5).forEach(l => push(`[${l.t}] [${l.lvl.toUpperCase()}] ${l.msg}`)); break;
      case "start":
        if (server?.status === "running") push("Error: Server is already running.", "system");
        else { push("Initiating start command...", "system"); doAction("START"); }
        break;
      case "stop": case "shutdown":
        if (server?.status === "stopped") push("Error: Server is already offline.", "system");
        else { push("Initiating shutdown command...", "system"); doAction("STOP"); }
        break;
      case "restart": case "reboot":
        if (server?.status === "stopped") push("Error: Server is offline. Start it first.", "system");
        else { push("Initiating reboot sequence...", "system"); doAction("RESTART"); }
        break;
      case "neofetch": push(`root@${sid}  OS: ${server?.os_distro}  Uptime: ${server?.status === "running" ? uptime + "m" : "OFFLINE"}  CPU: AMD EPYC x${server?.cpu_cores}`); break;
      case "clear":  setCLogs([{ text: "[Hosting] Session cleared.", type: "system" }]); setCInput(""); return;
      default:       push(`bash: ${cmd}: command not found`);
    }
    setCInput("");
  };

  const filteredLogs = useMemo(
    () => currentLogs.filter(l => l.msg.toLowerCase().includes(logQ.toLowerCase())),
    [currentLogs, logQ],
  );

  const ttip = { background: "#07070a", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "10px", fontSize: "10px", color: "#d4d4d8" };

  /* ══════════════════ RENDER ══════════════════ */
  return (
    <div className="h-screen text-zinc-300 flex overflow-hidden" style={{ background: "#030303", backgroundImage: "radial-gradient(ellipse at 50% -20%, rgba(186,255,102,0.06) 0%, transparent 55%)", fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Grid pattern */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)",
        backgroundSize: "52px 52px"
      }} />

      {/* ── SIDEBAR ── */}
      <aside className="w-[260px] shrink-0 flex flex-col z-10 border-r border-white/[0.05]" style={{ background: "rgba(6,6,8,0.92)", backdropFilter: "blur(20px)" }}>

        {/* Brand */}
        <div className="h-[62px] flex items-center gap-3 px-5 border-b border-white/[0.05] shrink-0">
          <div className="relative w-9 h-9 shrink-0">
            <div className="absolute inset-0 rounded-xl bg-[#BAFF66] opacity-25 blur-xl" />
            <div className="relative w-9 h-9 rounded-xl bg-[#BAFF66] flex items-center justify-center">
              <Icon icon="solar:server-path-bold" className="text-black text-[18px]" />
            </div>
          </div>
          <div>
            <p className="text-white font-black text-[13px] leading-none tracking-tight">Hosting</p>
            <p className="text-[#BAFF66] text-[9px] font-black uppercase leading-none mt-[3px] opacity-80" style={{ letterSpacing: "0.15em" }}>Control Panel</p>
          </div>
        </div>

        {/* Server list */}
        <div className="px-3 pt-4 pb-2 shrink-0">
          <p className="text-[9px] font-black text-zinc-600 uppercase px-2 mb-2" style={{ letterSpacing: "0.15em" }}>Your Servers</p>
          <div className="space-y-1">
            {servers.map(s => {
              const active = s.id === activeId;
              const isBot  = s.plan_type === "bot";
              return (
                <button key={s.id} onClick={() => setActiveId(s.id)}
                  className={`w-full flex items-center gap-3 px-3 py-[10px] rounded-xl transition-all duration-150 text-left relative overflow-hidden ${
                    active ? "border border-[#BAFF66]/20" : "border border-transparent hover:border-white/[0.05]"
                  }`}
                  style={active ? { background: "rgba(186,255,102,0.07)" } : {}}>
                  {active && <div className="absolute inset-0 bg-gradient-to-r from-[#BAFF66]/[0.06] to-transparent pointer-events-none" />}
                  <div className={`relative w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${isBot ? "bg-purple-500/10 border-purple-500/20" : "bg-cyan-500/10 border-cyan-500/20"}`}>
                    <Icon icon={isBot ? "solar:cpu-bold-duotone" : "solar:server-bold-duotone"} className={`text-[13px] ${isBot ? "text-purple-400" : "text-cyan-400"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[12px] font-black truncate ${active ? "text-[#BAFF66]" : "text-zinc-300"}`}>{s.name}</p>
                    <div className="flex items-center gap-1.5 mt-[2px]">
                      <span className={`w-[5px] h-[5px] rounded-full shrink-0 ${s.status === "running" ? "bg-emerald-400" : s.status === "restarting" ? "bg-amber-400" : "bg-red-400"}`}
                        style={s.status === "running" ? { boxShadow: "0 0 6px rgba(52,211,153,0.9)" } : {}} />
                      <span className="text-[9px] text-zinc-600 font-bold uppercase" style={{ letterSpacing: "0.06em" }}>{s.status}</span>
                    </div>
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0 ${isBot ? "text-purple-400 bg-purple-500/10" : "text-cyan-400 bg-cyan-500/10"}`}>{s.plan_type}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-4 my-2 h-px bg-white/[0.04]" />

        {/* Nav */}
        <nav className="px-3 space-y-0.5 flex-1 overflow-y-auto">
          {NAV_ITEMS.map(n => {
            const active = tab === n.id;
            return (
              <button key={n.id} onClick={() => setTab(n.id)}
                className={`w-full flex items-center gap-3 px-3 py-[10px] rounded-xl font-bold text-[11px] tracking-wide transition-all duration-150 text-left ${
                  active ? "text-[#BAFF66] border border-[#BAFF66]/20" : "text-zinc-500 hover:text-zinc-200 border border-transparent hover:border-white/[0.04]"
                }`}
                style={active ? { background: "rgba(186,255,102,0.07)" } : {}}>
                <Icon icon={n.icon} className={`text-[15px] shrink-0 ${active ? "text-[#BAFF66]" : ""}`} />
                <span>{n.label}</span>
                {active && <div className="ml-auto w-[3px] h-4 rounded-full bg-[#BAFF66] opacity-80" />}
              </button>
            );
          })}
        </nav>

        {/* User card */}
        <div className="p-3 border-t border-white/[0.04] shrink-0">
          <div className="flex items-center gap-3 rounded-xl p-3 border border-white/[0.05]" style={{ background: "rgba(255,255,255,0.025)" }}>
            <div className="w-8 h-8 rounded-lg bg-[#BAFF66]/10 border border-[#BAFF66]/20 flex items-center justify-center shrink-0">
              <Icon icon="solar:user-bold-duotone" className="text-[#BAFF66] text-sm" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-black text-white truncate">My Account</p>
              <p className="text-[9px] text-zinc-600 font-bold">{demoMode ? "Demo Mode" : "Authenticated"}</p>
            </div>
            {demoMode && (
              <span className="text-[8px] font-black text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">Demo</span>
            )}
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col overflow-hidden z-10 min-w-0">

        {/* Header */}
        <header className="h-[62px] border-b border-white/[0.05] px-6 flex items-center gap-5 shrink-0" style={{ background: "rgba(6,6,8,0.85)", backdropFilter: "blur(20px)" }}>
          {server ? (
            <>
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="relative shrink-0">
                  <div className={`absolute inset-0 rounded-xl blur-lg opacity-40 ${server.plan_type === "bot" ? "bg-purple-500" : "bg-cyan-500"}`} />
                  <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center border ${server.plan_type === "bot" ? "bg-purple-500/10 border-purple-500/20" : "bg-cyan-500/10 border-cyan-500/20"}`}>
                    <Icon icon={server.plan_type === "bot" ? "solar:cpu-bold-duotone" : "solar:server-bold-duotone"} className={`text-xl ${server.plan_type === "bot" ? "text-purple-400" : "text-cyan-400"}`} />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-white font-black text-[13px] truncate">{server.name}</h1>
                    <span className={`inline-flex items-center gap-1.5 text-[8.5px] font-black uppercase px-2.5 py-[3px] rounded-full border ${
                      server.status === "running" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                      server.status === "restarting" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                      "bg-red-500/10 text-red-400 border-red-500/20"
                    }`} style={{ letterSpacing: "0.12em" }}>
                      <span className={`w-[5px] h-[5px] rounded-full ${server.status === "running" ? "bg-emerald-400 animate-ping" : server.status === "restarting" ? "bg-amber-400 animate-pulse" : "bg-red-400"}`} />
                      {server.status}
                    </span>
                    {server.status === "running" && (
                      <span className="text-[10px] text-zinc-600 font-bold hidden sm:flex items-center gap-1">
                        <Icon icon="solar:clock-circle-linear" className="text-[11px]" />{uptime}m uptime
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-600 font-mono mt-[2px] truncate">
                    {server.plan_name} &bull; {server.ip_address} &bull; {server.os_distro}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {server.status !== "stopped" && (
                  <button disabled={isLoading} onClick={() => doAction("STOP")}
                    className="h-9 px-4 rounded-xl font-black text-[10px] uppercase tracking-wider transition-all duration-150 disabled:opacity-30 flex items-center gap-1.5 border border-red-500/20 text-red-400 hover:bg-red-500/15"
                    style={{ background: "rgba(239,68,68,0.08)", letterSpacing: "0.08em" }}>
                    <Icon icon="solar:stop-circle-bold" /> Stop
                  </button>
                )}
                {server.status === "stopped" && (
                  <button onClick={() => doAction("START")} disabled={isLoading}
                    className="relative h-9 px-5 rounded-xl font-black text-[10px] uppercase tracking-wider overflow-hidden group disabled:opacity-40"
                    style={{ letterSpacing: "0.08em" }}>
                    <div className="absolute inset-0 bg-[#BAFF66]" />
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                    <span className="relative text-black flex items-center gap-1.5"><Icon icon="solar:play-circle-bold" /> Start</span>
                  </button>
                )}
                <button disabled={server.status === "stopped" || isLoading} onClick={() => doAction("RESTART")}
                  className="h-9 px-4 rounded-xl font-black text-[10px] uppercase tracking-wider transition-all duration-150 disabled:opacity-30 flex items-center gap-1.5 border border-white/[0.08] text-zinc-400 hover:text-[#BAFF66] hover:border-[#BAFF66]/25"
                  style={{ background: "rgba(255,255,255,0.035)", letterSpacing: "0.08em" }}>
                  <Icon icon="solar:restart-square-bold" /> Restart
                </button>
              </div>
            </>
          ) : (
            <p className="text-zinc-600 text-sm">No server selected</p>
          )}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* ══ OVERVIEW ══ */}
          {tab === "overview" && server && (
            <div className="space-y-5 max-w-6xl">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { lbl: "Memory",  val: server.status === "running" ? "67.5 MB" : "0 MB",             sub: `/ ${server.ram_mb >= 1024 ? (server.ram_mb/1024)+"GB" : server.ram_mb+"MB"} limit`, icon: "solar:server-bold-duotone",       glow: "#BAFF66", txt: "text-[#BAFF66]"  },
                  { lbl: "vCPU",    val: `${server.cpu_cores} Core${server.cpu_cores > 1 ? "s" : ""}`, sub: "AMD EPYC 7003",                                                                        icon: "solar:cpu-bold-duotone",          glow: "#22d3ee", txt: "text-cyan-400"   },
                  { lbl: "Storage", val: `${server.storage_gb} GB`,                                      sub: "NVMe SSD",                                                                             icon: "solar:database-bold-duotone",     glow: "#a855f7", txt: "text-purple-400" },
                  { lbl: "Uptime",  val: server.status === "running" ? `${uptime}m` : "Offline",         sub: server.status === "running" ? "Running" : "Stopped",                                   icon: "solar:clock-circle-bold-duotone", glow: "#34d399", txt: "text-emerald-400"},
                ].map((c, i) => (
                  <div key={i} className="relative rounded-2xl p-5 flex flex-col gap-3.5 overflow-hidden border border-white/[0.05] hover:border-white/[0.09] transition-all duration-200"
                    style={{ background: "rgba(10,10,14,0.85)" }}>
                    <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-[0.08] blur-3xl pointer-events-none" style={{ background: c.glow }} />
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-zinc-600 font-black uppercase" style={{ letterSpacing: "0.14em" }}>{c.lbl}</span>
                      <Icon icon={c.icon} className={`text-[18px] ${c.txt}`} />
                    </div>
                    <div>
                      <p className="text-[22px] font-black text-white leading-none">{c.val}</p>
                      <p className="text-[10px] text-zinc-600 font-bold mt-1.5">{c.sub}</p>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${c.glow}33, transparent)` }} />
                  </div>
                ))}
              </div>

              <div className="rounded-2xl p-6 space-y-3 border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Icon icon="solar:chart-square-bold-duotone" className="text-[#BAFF66] text-base" /> Memory Allocation
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {server.status === "running" ? "67.5 MB" : "0 MB"} / {server.ram_mb >= 1024 ? (server.ram_mb/1024)+"GB" : server.ram_mb+"MB"}
                  </span>
                </div>
                <div className="w-full bg-white/[0.04] h-[7px] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: server.status === "running" ? `${Math.min((67.5 / server.ram_mb) * 1000, 100)}%` : "0%", background: "linear-gradient(90deg, #BAFF66, #86efac)" }} />
                </div>
                <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-600">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#BAFF66]" /> App usage</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white/[0.06] border border-zinc-700" /> Available</span>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                <div className="rounded-2xl p-6 border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                  <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-5 flex items-center gap-2" style={{ letterSpacing: "0.14em" }}>
                    <Icon icon="solar:history-bold-duotone" className="text-[#BAFF66] text-base" /> Recent Activity
                  </h3>
                  <div className="space-y-4">
                    {ACTIVITY.map((a, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border border-white/[0.05]" style={{ background: "rgba(255,255,255,0.03)" }}>
                          <Icon icon={a.icon} className={`text-[11px] ${a.color}`} />
                        </div>
                        <p className="flex-1 min-w-0 text-[11px] text-zinc-400 font-medium truncate">{a.text}</p>
                        <span className="text-[10px] text-zinc-600 font-bold shrink-0">{a.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl p-6 border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                  <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-5 flex items-center gap-2" style={{ letterSpacing: "0.14em" }}>
                    <Icon icon="solar:info-square-bold-duotone" className="text-[#BAFF66] text-base" /> Server Details
                  </h3>
                  <div className="space-y-3">
                    {[
                      { lbl: "Server ID",    val: server.id.slice(0, 16) + "…", mono: true },
                      { lbl: "IP Address",   val: server.ip_address, mono: true },
                      { lbl: "Plan",         val: server.plan_name },
                      { lbl: "OS / Runtime", val: server.os_distro },
                      { lbl: "Type",         val: server.plan_type === "bot" ? "Bot Process" : "VPS (KVM)" },
                      { lbl: "Bandwidth",    val: `${server.bandwidth_used} TB / ${server.bandwidth_tb} TB` },
                    ].map((r, i) => (
                      <div key={i} className="flex items-center justify-between gap-4 text-[11px] py-2 border-b border-white/[0.03] last:border-0">
                        <span className="text-zinc-600 font-bold">{r.lbl}</span>
                        <span className={`font-bold text-right ${r.mono ? "font-mono text-[#BAFF66] select-all text-[10px]" : "text-zinc-200"}`}>{r.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══ METRICS ══ */}
          {tab === "metrics" && (
            <div className="space-y-5 max-w-6xl">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] font-black uppercase text-white tracking-wider flex items-center gap-2">
                  <Icon icon="solar:chart-square-bold-duotone" className="text-[#BAFF66] text-lg" /> Live Metrics
                </h2>
                <span className="text-[9px] font-black text-[#BAFF66] border border-[#BAFF66]/20 px-3 py-1.5 rounded-full flex items-center gap-1.5"
                  style={{ background: "rgba(186,255,102,0.07)" }}>
                  <span className="w-[5px] h-[5px] rounded-full bg-[#BAFF66] animate-ping" /> Live
                </span>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <ChartCard title="Memory Usage" sub={`Limit: ${server?.ram_mb ?? 1024} MB`} dot="#BAFF66">
                  <ResponsiveContainer width="100%" height={175}>
                    <AreaChart data={metrics} margin={{ left: -20, right: 5, top: 5, bottom: 0 }}>
                      <defs><linearGradient id="gM" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#BAFF66" stopOpacity={0.22} /><stop offset="95%" stopColor="#BAFF66" stopOpacity={0} /></linearGradient></defs>
                      <XAxis dataKey="t" tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => v === 0 ? "0" : `${v}M`} />
                      <Tooltip contentStyle={ttip} />
                      <ReferenceLine y={server?.ram_mb ?? 1024} stroke="#ef4444" strokeDasharray="4 3" strokeWidth={1} />
                      <Area type="monotone" dataKey="mem" stroke="#BAFF66" strokeWidth={1.5} fill="url(#gM)" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="CPU Usage" sub="Limit: 100%" dot="#22d3ee">
                  <ResponsiveContainer width="100%" height={175}>
                    <AreaChart data={metrics} margin={{ left: -20, right: 5, top: 5, bottom: 0 }}>
                      <defs><linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22d3ee" stopOpacity={0.22} /><stop offset="95%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient></defs>
                      <XAxis dataKey="t" tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
                      <Tooltip contentStyle={ttip} />
                      <ReferenceLine y={100} stroke="#ef4444" strokeDasharray="4 3" strokeWidth={1} />
                      <Area type="monotone" dataKey="cpu" stroke="#22d3ee" strokeWidth={1.5} fill="url(#gC)" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Disk I/O" sub="Read / Write KB/s" dot="#f59e0b">
                  <ResponsiveContainer width="100%" height={175}>
                    <LineChart data={metrics} margin={{ left: -20, right: 5, top: 5, bottom: 0 }}>
                      <XAxis dataKey="t" tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}K`} />
                      <Tooltip contentStyle={ttip} />
                      <Line type="monotone" dataKey="dr" stroke="#f59e0b" strokeWidth={1.5} dot={false} isAnimationActive={false} name="Read" />
                      <Line type="monotone" dataKey="dw" stroke="#ef4444" strokeWidth={1.5} dot={false} isAnimationActive={false} name="Write" />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Network" sub="Upload / Download KB/s" dot="#a855f7">
                  <ResponsiveContainer width="100%" height={175}>
                    <AreaChart data={metrics} margin={{ left: -20, right: 5, top: 5, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gU" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.18} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient>
                        <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.18} /><stop offset="95%" stopColor="#a855f7" stopOpacity={0} /></linearGradient>
                      </defs>
                      <XAxis dataKey="t" tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: "#52525b", fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}K`} />
                      <Tooltip contentStyle={ttip} />
                      <Area type="monotone" dataKey="nu" stroke="#22c55e" strokeWidth={1.5} fill="url(#gU)" isAnimationActive={false} name="Upload" />
                      <Area type="monotone" dataKey="nd" stroke="#a855f7" strokeWidth={1.5} fill="url(#gD)" isAnimationActive={false} name="Download" />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            </div>
          )}

          {/* ══ LOGS ══ */}
          {tab === "logs" && (
            <div className="space-y-4 max-w-6xl">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Icon icon="solar:magnifer-linear" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 text-sm" />
                  <input value={logQ} onChange={e => setLogQ(e.target.value)} placeholder="Search logs…"
                    className="w-full rounded-xl pl-10 pr-4 py-2.5 text-[11px] font-mono text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:border-[#BAFF66]/25 transition-colors border border-white/[0.06]"
                    style={{ background: "rgba(10,10,14,0.9)" }} />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { l: "Info",  v: currentLogs.filter(x => x.lvl === "info").length,  c: "text-cyan-400 border-cyan-700/30",     bg: "rgba(34,211,238,0.07)"  },
                    { l: "Debug", v: currentLogs.filter(x => x.lvl === "debug").length, c: "text-purple-400 border-purple-700/30", bg: "rgba(168,85,247,0.07)"  },
                    { l: "Warn",  v: currentLogs.filter(x => x.lvl === "warn").length,  c: "text-yellow-400 border-yellow-700/30", bg: "rgba(234,179,8,0.07)"   },
                    { l: "Error", v: 0,                                                   c: "text-red-400 border-red-700/30",       bg: "rgba(239,68,68,0.07)"   },
                  ].map(b => (
                    <span key={b.l} className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-lg border ${b.c}`} style={{ background: b.bg, letterSpacing: "0.12em" }}>
                      {b.l} <span className="opacity-60">{b.v}</span>
                    </span>
                  ))}
                </div>
                <span className="text-[9px] font-black text-[#BAFF66] border border-[#BAFF66]/20 px-3 py-1.5 rounded-full flex items-center gap-1.5"
                  style={{ background: "rgba(186,255,102,0.07)" }}>
                  <span className="w-[5px] h-[5px] rounded-full bg-[#BAFF66] animate-ping" /> Live
                </span>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/[0.05]" style={{ background: "rgba(4,4,6,0.95)" }}>
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.04]" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <span className="text-[10px] font-black text-zinc-500 uppercase flex items-center gap-2" style={{ letterSpacing: "0.12em" }}>
                    <Icon icon="solar:document-text-bold-duotone" className="text-[#BAFF66]" /> System Logs
                  </span>
                  <span className="text-[9px] text-zinc-700 font-mono">{filteredLogs.length} entries</span>
                </div>
                <div className="p-5 h-[480px] overflow-y-auto font-mono text-[11px] space-y-1">
                  {filteredLogs.map((l, i) => (
                    <div key={i} className="flex items-start gap-4 hover:bg-white/[0.018] px-2 py-0.5 rounded-lg transition-colors group">
                      <span className="text-zinc-700 shrink-0 select-none group-hover:text-zinc-500 transition-colors">{l.t}</span>
                      <span className={`shrink-0 font-black uppercase text-[8.5px] w-10 ${LVL[l.lvl]}`} style={{ letterSpacing: "0.1em" }}>{l.lvl}</span>
                      <span className="text-zinc-400 select-text leading-relaxed">{l.msg}</span>
                    </div>
                  ))}
                  {filteredLogs.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                      <Icon icon="solar:magnifer-bold-duotone" className="text-4xl text-zinc-800" />
                      <p className="text-zinc-700 text-sm">No logs match your search.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ══ CONSOLE ══ */}
          {tab === "console" && server && (
            <div className="max-w-6xl">
              <div className="rounded-2xl overflow-hidden flex flex-col h-[580px] border border-white/[0.05]" style={{ background: "rgba(3,3,5,0.98)", boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}>
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.05]" style={{ background: "rgba(12,12,16,0.9)" }}>
                  <div className="flex items-center gap-2">
                    <span className="w-[11px] h-[11px] rounded-full bg-red-500" />
                    <span className="w-[11px] h-[11px] rounded-full bg-yellow-500" />
                    <span className="w-[11px] h-[11px] rounded-full bg-emerald-500" />
                    <span className="ml-4 text-[10px] font-mono text-zinc-600">{server.name.toLowerCase().replace(/\s/g, "-")}@node — bash — 80×24</span>
                  </div>
                  <button onClick={() => setCLogs([{ text: "[Hosting] Session cleared.", type: "system" }])}
                    className="text-[10px] font-black text-zinc-600 hover:text-zinc-300 uppercase tracking-wider border border-white/[0.06] px-3 py-1.5 rounded-lg transition-all hover:border-white/[0.12]"
                    style={{ background: "rgba(255,255,255,0.035)" }}>
                    Clear
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-5 font-mono text-[11px] space-y-1.5">
                  {cLogs.map((l, i) => (
                    <div key={i} className={l.type === "system" ? "text-[#BAFF66]" : l.type === "input" ? "text-zinc-200" : "text-zinc-500"}>{l.text}</div>
                  ))}
                  <div ref={cEnd} />
                </div>
                <form onSubmit={submitCmd} className="border-t border-white/[0.05] flex items-center px-5 py-3.5 gap-2" style={{ background: "rgba(10,10,14,0.9)" }}>
                  <span className="text-[#BAFF66] font-mono text-[11px] shrink-0 select-none">
                    {server.name.toLowerCase().replace(/\s/g, "-")}@node:~$
                  </span>
                  <input value={cInput} onChange={e => setCInput(e.target.value)}
                    placeholder="Type 'help' for commands…"
                    className="flex-1 bg-transparent text-zinc-200 text-[11px] font-mono focus:outline-none placeholder:text-zinc-700"
                    autoComplete="off" />
                  <span className="w-[5px] h-[15px] bg-[#BAFF66] opacity-60 animate-pulse rounded-sm shrink-0" />
                </form>
              </div>
            </div>
          )}

          {/* ══ BACKUPS ══ */}
          {tab === "backups" && server && (
            <div className="space-y-5 max-w-4xl">
              <div className="rounded-2xl overflow-hidden border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                <div className="px-6 py-5 border-b border-white/[0.04] flex items-center justify-between" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <div>
                    <h3 className="text-[13px] font-black text-white flex items-center gap-2">
                      <Icon icon="solar:database-bold-duotone" className="text-[#BAFF66]" /> Automatic Backups
                    </h3>
                    <p className="text-zinc-600 text-[11px] mt-1 max-w-md">Daily snapshots retained for 7 days. Available on Diamond plans and above.</p>
                  </div>
                  <span className="text-[9px] font-black uppercase text-zinc-600 border border-white/[0.05] px-3 py-1.5 rounded-full"
                    style={{ background: "rgba(255,255,255,0.03)", letterSpacing: "0.08em" }}>
                    {getBackupsForServer(server).length} snapshots
                  </span>
                </div>
                {getBackupsForServer(server).length > 0 ? (
                  <div className="divide-y divide-white/[0.04]">
                    {getBackupsForServer(server).map(b => (
                      <div key={b.id} className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.018] transition-colors group">
                        <div className="flex items-center gap-4">
                          <div className="w-9 h-9 rounded-xl bg-[#BAFF66]/[0.08] border border-[#BAFF66]/20 flex items-center justify-center shrink-0">
                            <Icon icon="solar:folder-archive-bold-duotone" className="text-[17px] text-[#BAFF66]" />
                          </div>
                          <div>
                            <p className="text-[11px] font-black text-white font-mono">{b.name}</p>
                            <p className="text-[10px] text-zinc-600 font-bold mt-0.5">{b.size} &bull; {b.time}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setIsLoading(true);
                              toast.info(`Restoring backup: ${b.name}...`);
                              setTimeout(() => {
                                setIsLoading(false);
                                toast.success(`Backup "${b.name}" restored successfully!`);
                                setCLogs((p: any[]) => [
                                  ...p,
                                  { text: `[SYSTEM] Initiating restore from backup: ${b.name}`, type: "system" as const },
                                  { text: `[SYSTEM] Uncompressing filesystem archive...`, type: "system" as const },
                                  { text: `[SYSTEM] Restoring application state...`, type: "system" as const },
                                  { text: `[SYSTEM] Rebooting kernel to apply backup state...`, type: "system" as const },
                                  { text: `[SYSTEM] Restore sequence completed. Status: RUNNING`, type: "system" as const }
                                ]);
                                setServers((prev: Server[]) => prev.map(s => s.id === server.id ? { ...s, status: "running" } : s));
                              }, 1500);
                            }}
                            disabled={isLoading}
                            className="text-[10px] font-black uppercase tracking-wider text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/[0.07] hover:border-[#BAFF66]/25 transition-all disabled:opacity-50"
                            style={{ background: "rgba(255,255,255,0.04)" }}>
                            Restore
                          </button>
                          <button
                            onClick={() => {
                              setBackupsByServer((prev: Record<string, any[]>) => {
                                const list = prev[server.id] || getBackupsForServer(server);
                                return { ...prev, [server.id]: list.filter(x => x.id !== b.id) };
                              });
                              toast.success("Backup snapshot deleted.");
                              setCLogs((p: any[]) => [...p, { text: `[SYSTEM] Deleted backup archive: ${b.name}`, type: "system" as const }]);
                            }}
                            disabled={isLoading}
                            className="text-zinc-600 hover:text-red-400 p-2 transition-colors disabled:opacity-50 rounded-lg hover:bg-red-500/10">
                            <Icon icon="solar:trash-bin-trash-bold" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="w-16 h-16 border border-white/[0.05] rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.025)" }}>
                      <Icon icon="solar:folder-archive-bold-duotone" className="text-3xl text-zinc-700" />
                    </div>
                    <div className="text-center">
                      <p className="text-[13px] font-black text-zinc-400">No backups found</p>
                      <p className="text-[11px] text-zinc-700 mt-1">Take a manual snapshot to create a backup.</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="rounded-2xl p-6 flex items-center justify-between gap-6 border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                <div>
                  <h3 className="text-[13px] font-black text-white flex items-center gap-2">
                    <Icon icon="solar:camera-add-bold-duotone" className="text-[#BAFF66]" /> Manual Snapshot
                  </h3>
                  <p className="text-[11px] text-zinc-600 mt-1">Generate an on-demand snapshot of the current server state.</p>
                </div>
                <button
                  onClick={() => {
                    setIsLoading(true);
                    toast.info("Generating manual snapshot...");
                    setTimeout(() => {
                      setIsLoading(false);
                      const now = new Date();
                      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
                      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                      const newBackup = {
                        id: `snap-manual-${Date.now()}`,
                        name: `manual-snap-${dateStr}-${now.getSeconds()}.tar.gz`,
                        size: `${(Math.random() * 15 + 10).toFixed(1)} MB`,
                        time: `Just now at ${timeStr}`
                      };
                      setBackupsByServer((prev: Record<string, any[]>) => ({
                        ...prev,
                        [server.id]: [newBackup, ...(prev[server.id] || getBackupsForServer(server))]
                      }));
                      toast.success("Backup snapshot generated!");
                      setCLogs((p: any[]) => [
                        ...p,
                        { text: `[SYSTEM] Generating on-demand block device snapshot...`, type: "system" as const },
                        { text: `[SYSTEM] Compressing files to archive ${newBackup.name} (${newBackup.size})...`, type: "system" as const },
                        { text: `[SYSTEM] Uploading backup chunk to secure registry...`, type: "system" as const },
                        { text: `[SYSTEM] Snapshot created successfully.`, type: "system" as const }
                      ]);
                    }, 1500);
                  }}
                  disabled={isLoading}
                  className="relative overflow-hidden shrink-0 font-black text-[10px] uppercase tracking-widest px-6 py-3 rounded-xl transition-all disabled:opacity-50 group">
                  <div className="absolute inset-0 bg-[#BAFF66]" />
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                  <span className="relative text-black flex items-center gap-2"><Icon icon="solar:camera-add-bold-duotone" /> Snapshot Now</span>
                </button>
              </div>
            </div>
          )}

          {/* ══ VARIABLES ══ */}
          {tab === "variables" && server && (
            <div className="max-w-3xl">
              <div className="rounded-2xl overflow-hidden border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                <div className="px-6 py-5 border-b border-white/[0.04]" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <h3 className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2" style={{ letterSpacing: "0.14em" }}>
                    <Icon icon="solar:code-bold-duotone" className="text-[#BAFF66] text-base" /> Environment Variables
                  </h3>
                  <p className="text-[11px] text-zinc-700 mt-1">Injected at startup. Restart required to apply changes.</p>
                </div>
                <div className="divide-y divide-white/[0.04]">
                  {getEnvVarsForServer(server).map(v => (
                    <div key={v.key} className="px-6 py-4 flex items-center justify-between gap-4 group hover:bg-white/[0.018] transition-colors">
                      <div className="font-mono text-[11px] space-y-0.5 min-w-0">
                        <p className="text-[#BAFF66] font-bold">{v.key}</p>
                        <p className="text-zinc-500 truncate">{v.value}</p>
                      </div>
                      <button
                        onClick={() => {
                          setEnvVarsForServer(server.id, getEnvVarsForServer(server).filter(x => x.key !== v.key));
                          toast.success("Deleted");
                          setCLogs((p: any[]) => [...p, { text: `[SYSTEM] Environment variable ${v.key} unset.`, type: "system" as const }]);
                        }}
                        className="text-zinc-700 hover:text-red-400 transition-colors shrink-0 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10">
                        <Icon icon="solar:trash-bin-trash-bold" className="text-base" />
                      </button>
                    </div>
                  ))}
                  {getEnvVarsForServer(server).length === 0 && (
                    <div className="px-6 py-12 flex flex-col items-center gap-3">
                      <Icon icon="solar:code-bold-duotone" className="text-3xl text-zinc-800" />
                      <p className="text-zinc-700 text-[11px] italic">No environment variables set.</p>
                    </div>
                  )}
                </div>
                <div className="px-6 py-5 border-t border-white/[0.04] grid sm:grid-cols-2 gap-3" style={{ background: "rgba(255,255,255,0.015)" }}>
                  <div>
                    <label className="text-[9px] text-zinc-600 font-black uppercase block mb-1.5" style={{ letterSpacing: "0.14em" }}>Key</label>
                    <input value={newKey} onChange={e => setNewKey(e.target.value)} placeholder="VARIABLE_NAME"
                      className="w-full rounded-xl px-4 py-2.5 text-[11px] font-mono text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-[#BAFF66]/25 transition-colors border border-white/[0.06]"
                      style={{ background: "rgba(12,12,16,0.9)" }} />
                  </div>
                  <div>
                    <label className="text-[9px] text-zinc-600 font-black uppercase block mb-1.5" style={{ letterSpacing: "0.14em" }}>Value</label>
                    <input value={newVal} onChange={e => setNewVal(e.target.value)} placeholder="value here"
                      className="w-full rounded-xl px-4 py-2.5 text-[11px] font-mono text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-[#BAFF66]/25 transition-colors border border-white/[0.06]"
                      style={{ background: "rgba(12,12,16,0.9)" }} />
                  </div>
                  <button
                    onClick={() => {
                      if (!newKey.trim() || !newVal.trim()) { toast.error("Both fields required"); return; }
                      const currentVars = getEnvVarsForServer(server);
                      if (currentVars.some(x => x.key === newKey.trim().toUpperCase())) { toast.error("Variable already exists"); return; }
                      setEnvVarsForServer(server.id, [...currentVars, { key: newKey.trim().toUpperCase(), value: newVal.trim() }]);
                      setNewKey(""); setNewVal(""); toast.success("Variable added");
                      setCLogs((p: any[]) => [...p, { text: `[SYSTEM] Environment variable ${newKey.trim().toUpperCase()} set. Restart required to apply.`, type: "system" as const }]);
                    }}
                    className="sm:col-span-2 relative overflow-hidden font-black text-[10px] uppercase tracking-widest py-2.5 rounded-xl group">
                    <div className="absolute inset-0 bg-[#BAFF66]" />
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                    <span className="relative text-black">Add Variable</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ══ SETTINGS ══ */}
          {tab === "settings" && server && (
            <div className="max-w-3xl space-y-5">
              <div className="rounded-2xl overflow-hidden border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
                <div className="px-6 py-5 border-b border-white/[0.04]" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <h3 className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2" style={{ letterSpacing: "0.14em" }}>
                    <Icon icon="solar:key-bold-duotone" className="text-[#BAFF66] text-base" /> SSH Public Key
                  </h3>
                  <p className="text-[11px] text-zinc-700 mt-1">Paste your RSA or Ed25519 public key for passwordless access.</p>
                </div>
                <div className="p-6 space-y-4">
                  <textarea value={sshKey} onChange={e => setSshKey(e.target.value)} rows={4}
                    placeholder="ssh-rsa AAAA… user@host"
                    className="w-full rounded-xl p-4 font-mono text-[11px] text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:border-[#BAFF66]/25 resize-none transition-colors border border-white/[0.06]"
                    style={{ background: "rgba(12,12,16,0.9)" }} />
                  <button onClick={() => doAction("UPDATE_SSH", { sshKey })} disabled={isLoading}
                    className="relative overflow-hidden font-black text-[10px] uppercase tracking-widest px-6 py-2.5 rounded-xl disabled:opacity-50 group">
                    <div className="absolute inset-0 bg-[#BAFF66]" />
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                    <span className="relative text-black">Save Key</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-red-500/20" style={{ background: "rgba(10,10,14,0.85)" }}>
                <div className="px-6 py-5 border-b border-red-500/10" style={{ background: "rgba(239,68,68,0.04)" }}>
                  <h3 className="text-[10px] font-black uppercase text-red-500 flex items-center gap-2" style={{ letterSpacing: "0.14em" }}>
                    <Icon icon="solar:danger-bold-duotone" /> Danger Zone — OS Reinstall
                  </h3>
                  <p className="text-[11px] text-zinc-600 mt-1 leading-relaxed">
                    Completely wipes and rebuilds the server. All data, variables, and packages will be permanently lost.
                  </p>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-zinc-600 font-black uppercase block mb-1.5" style={{ letterSpacing: "0.14em" }}>Target OS</label>
                      <select value={selOs} onChange={e => setSelOs(e.target.value)}
                        className="w-full rounded-xl px-4 py-2.5 text-[11px] text-zinc-200 focus:outline-none focus:border-red-500/25 transition-colors border border-white/[0.06]"
                        style={{ background: "rgba(12,12,16,0.9)" }}>
                        <option value="ubuntu-22.04">Ubuntu 22.04 LTS</option>
                        <option value="ubuntu-24.04">Ubuntu 24.04 LTS</option>
                        <option value="debian-12">Debian 12</option>
                        <option value="nodejs-20">Node.js 20 (Managed)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-600 font-black uppercase block mb-1.5" style={{ letterSpacing: "0.14em" }}>Type &quot;confirm&quot;</label>
                      <input value={reinWord} onChange={e => setReinWord(e.target.value)} placeholder="confirm"
                        className="w-full rounded-xl px-4 py-2.5 text-[11px] text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-red-500/25 transition-colors border border-white/[0.06]"
                        style={{ background: "rgba(12,12,16,0.9)" }} />
                    </div>
                  </div>
                  <button
                    onClick={() => { if (reinWord !== "confirm") { toast.error("Type 'confirm' to proceed"); return; } doAction("REINSTALL", { osDistro: selOs }); setReinWord(""); }}
                    disabled={reinWord !== "confirm" || isLoading}
                    className="border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white hover:border-transparent font-black text-[10px] uppercase tracking-widest px-6 py-2.5 rounded-xl transition-all duration-150 disabled:opacity-30 flex items-center gap-2"
                    style={{ background: "rgba(239,68,68,0.08)" }}>
                    <Icon icon="solar:danger-triangle-bold-duotone" /> Execute Reinstall
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

/* ─── Chart card wrapper ─── */
function ChartCard({ title, sub, dot, children }: { title: string; sub: string; dot: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden border border-white/[0.05]" style={{ background: "rgba(10,10,14,0.85)" }}>
      <div className="px-5 py-4 border-b border-white/[0.04] flex items-start justify-between"
        style={{ background: `linear-gradient(135deg, ${dot}0d 0%, transparent 60%)` }}>
        <div>
          <h4 className="text-[11px] font-black text-white uppercase tracking-wider">{title}</h4>
          <p className="text-[10px] text-zinc-600 font-bold mt-0.5">{sub}</p>
        </div>
        <div className="w-2.5 h-2.5 rounded-full mt-0.5" style={{ backgroundColor: dot, boxShadow: `0 0 10px ${dot}90` }} />
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
