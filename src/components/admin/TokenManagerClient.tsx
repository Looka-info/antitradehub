"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";

interface BoostToken {
    id: string;
    token: string;
    user_id: string | null;
    boosts_remaining?: number;
    status: string;
    expires_at: string | null;
    created_at: string;
    guild_id?: string | null;
}

interface ActionResult {
    label: string;
    type: "success" | "error" | "info";
    detail: string;
}

export default function TokenManagerClient({ initialTokens }: { initialTokens: BoostToken[] }) {
    const [tokens, setTokens] = useState<BoostToken[]>(initialTokens);
    const [bulkInput, setBulkInput] = useState("");
    const [guildId, setGuildId] = useState("");
    const [inviteCode, setInviteCode] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [actionResult, setActionResult] = useState<ActionResult | null>(null);
    const [activeTab, setActiveTab] = useState<"inject" | "swarm">("inject");

    const showResult = (label: string, detail: string, type: "success" | "error" | "info" = "success") => {
        setActionResult({ label, detail, type });
        setTimeout(() => setActionResult(null), 7000);
    };

    // ── Bulk Token Upload ──────────────────────────────────────────────────
    const uploadBulk = async () => {
        const lines = bulkInput.split("\n").map((t) => t.trim()).filter(Boolean);
        if (lines.length === 0) return;
        setIsProcessing(true);
        try {
            const res = await fetch("/api/admin/tokens/bulk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tokens: lines, guild_id: guildId || null }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Bulk upload failed.");

            if (result.tokens) {
                setTokens([...result.tokens, ...tokens]);
            }
            setBulkInput("");
            showResult(
                "Bulk Inject Complete",
                `Inserted: ${result.inserted} • Skipped (duplicates): ${result.skipped}`,
                "success"
            );
        } catch (err: any) {
            showResult("Inject Failed", err.message, "error");
        } finally {
            setIsProcessing(false);
        }
    };

    // ── Remove Token ──────────────────────────────────────────────────────
    const removeToken = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/tokens/${id}`, { method: "DELETE" });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Delete failed.");
            setTokens(tokens.filter((t) => t.id !== id));
            showResult("Token Purged", "Asset removed from the swarm.", "success");
        } catch (err: any) {
            showResult("Purge Failed", err.message, "error");
        }
    };

    // ── Mass Join ─────────────────────────────────────────────────────────
    const massJoin = async () => {
        if (!inviteCode) return showResult("Missing Input", "Enter an invite code first.", "error");
        setIsProcessing(true);
        showResult("Deployment Active", "Tokens joining server — please wait...", "info");
        try {
            const res = await fetch("/api/admin/tokens/join", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ invite_code: inviteCode, guild_id: guildId || null }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Join operation failed.");
            showResult(
                "Mass Join Complete",
                `Joined: ${result.joined} • Failed: ${result.failed} / ${result.total} tokens`,
                "success"
            );
        } catch (err: any) {
            showResult("Mass Join Failed", err.message, "error");
        } finally {
            setIsProcessing(false);
        }
    };

    // ── Mass Boost ────────────────────────────────────────────────────────
    const massBoost = async () => {
        if (!inviteCode || !guildId)
            return showResult("Missing Input", "Both invite code and Guild ID are required.", "error");
        setIsProcessing(true);
        showResult("Boost Active", "Tokens joining & boosting — please wait...", "info");
        try {
            const res = await fetch("/api/admin/tokens/boost", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ invite_code: inviteCode, guild_id: guildId }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Boost operation failed.");
            showResult(
                "Mass Boost Complete",
                `Boosted: ${result.boosted} • Failed: ${result.failed} / ${result.total} tokens`,
                "success"
            );
        } catch (err: any) {
            showResult("Mass Boost Failed", err.message, "error");
        } finally {
            setIsProcessing(false);
        }
    };

    const resultColors = {
        success: "bg-[#BAFF66] border-black text-black",
        error: "bg-red-500 border-black text-white",
        info: "bg-blue-500 border-black text-white",
    };

    return (
        <div className="max-w-6xl mx-auto px-6">
            {/* Header */}
            <div className="mb-12">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-[#BAFF66] border-4 border-black rounded-2xl flex items-center justify-center">
                        <Icon icon="solar:shield-keyhole-bold" className="text-2xl text-black" />
                    </div>
                    <h1 className="text-5xl font-black uppercase tracking-tighter text-white">
                        Token Swarm <span className="text-[#BAFF66]">Manager</span>
                    </h1>
                </div>
                <p className="text-zinc-500 font-bold max-w-2xl">
                    Bulk inject, deploy, and manage server boost tokens. Control your assets with precision.
                </p>
            </div>

            {/* Notification */}
            {actionResult && (
                <div className={`fixed top-24 right-6 z-50 p-6 border-4 rounded-2xl shadow-2xl max-w-sm ${resultColors[actionResult.type]}`}>
                    <p className="font-black uppercase tracking-tight text-sm">{actionResult.label}</p>
                    <p className="font-bold text-xs mt-1 opacity-80">{actionResult.detail}</p>
                </div>
            )}

            <div className="grid lg:grid-cols-12 gap-8">
                {/* ─── LEFT: Actions ─── */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    {/* Tab switcher */}
                    <div className="flex bg-zinc-900 border-4 border-white rounded-2xl overflow-hidden">
                        <button
                            onClick={() => setActiveTab("inject")}
                            className={`flex-1 py-3 font-black uppercase text-xs transition-colors ${activeTab === "inject" ? "bg-[#BAFF66] text-black" : "text-zinc-400 hover:text-white"}`}
                        >
                            📥 Inject
                        </button>
                        <button
                            onClick={() => setActiveTab("swarm")}
                            className={`flex-1 py-3 font-black uppercase text-xs transition-colors ${activeTab === "swarm" ? "bg-[#BAFF66] text-black" : "text-zinc-400 hover:text-white"}`}
                        >
                            🚀 Deploy
                        </button>
                    </div>

                    {/* Inject Tokens Card */}
                    {activeTab === "inject" && (
                        <div className="bg-zinc-900 border-4 border-white p-8 rounded-[32px]">
                            <h2 className="text-xl font-black uppercase mb-4 text-white">Bulk Token Inject</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">
                                        Discord Tokens (one per line)
                                    </label>
                                    <textarea
                                        value={bulkInput}
                                        onChange={(e) => setBulkInput(e.target.value)}
                                        placeholder={"mfa.xxxx...\nmfa.yyyy...\nmfa.zzzz..."}
                                        rows={8}
                                        className="w-full bg-[#0a0a0a] border-2 border-white/20 p-4 rounded-xl font-mono text-xs text-[#BAFF66] focus:border-[#BAFF66] outline-none transition-all resize-none"
                                    />
                                    <p className="text-zinc-600 text-[10px] font-bold mt-1">
                                        {bulkInput.split("\n").filter((l) => l.trim()).length} token(s) detected
                                    </p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">
                                        Guild ID (optional)
                                    </label>
                                    <input
                                        value={guildId}
                                        onChange={(e) => setGuildId(e.target.value)}
                                        placeholder="14956567..."
                                        className="w-full bg-[#0a0a0a] border-2 border-white/20 p-3 rounded-xl font-mono text-xs text-white focus:border-[#BAFF66] outline-none transition-all"
                                    />
                                </div>
                                <button
                                    onClick={uploadBulk}
                                    disabled={isProcessing || !bulkInput.trim()}
                                    className="w-full bg-[#BAFF66] text-black py-4 rounded-xl font-black uppercase border-2 border-black hover:translate-x-0.5 hover:translate-y-0.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {isProcessing ? "Injecting..." : `Inject ${bulkInput.split("\n").filter((l) => l.trim()).length || ""} Tokens`}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Swarm Control Card */}
                    {activeTab === "swarm" && (
                        <div className="bg-zinc-900 border-4 border-white p-8 rounded-[32px]">
                            <h2 className="text-xl font-black uppercase mb-4 text-white">Swarm Control</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">
                                        Target Guild ID *
                                    </label>
                                    <input
                                        value={guildId}
                                        onChange={(e) => setGuildId(e.target.value)}
                                        placeholder="8923..."
                                        className="w-full bg-[#0a0a0a] border-2 border-white/20 p-3 rounded-xl font-mono text-xs text-white focus:border-[#BAFF66] outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">
                                        Invite Code / URL *
                                    </label>
                                    <input
                                        value={inviteCode}
                                        onChange={(e) => setInviteCode(e.target.value)}
                                        placeholder="discord.gg/xxxx or just xxxx"
                                        className="w-full bg-[#0a0a0a] border-2 border-white/20 p-3 rounded-xl font-mono text-xs text-white focus:border-[#BAFF66] outline-none transition-all"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <button
                                        onClick={massJoin}
                                        disabled={isProcessing}
                                        className="bg-blue-600 text-white py-3 rounded-xl font-black text-xs uppercase border-2 border-black hover:bg-blue-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {isProcessing ? "⏳" : "🌐"} Mass Join
                                    </button>
                                    <button
                                        onClick={massBoost}
                                        disabled={isProcessing}
                                        className="bg-[#BAFF66] text-black py-3 rounded-xl font-black text-xs uppercase border-2 border-black hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {isProcessing ? "⏳" : "🚀"} Mass Boost
                                    </button>
                                </div>
                                <p className="text-zinc-600 text-[9px] font-bold uppercase">
                                    Mass Boost will join server first, then apply all available boost slots.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ─── RIGHT: Token List ─── */}
                <div className="lg:col-span-8">
                    <div className="bg-zinc-900/50 border-4 border-white p-8 rounded-[40px] relative overflow-hidden">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-black uppercase tracking-tighter text-white">
                                Active Swarm ({tokens.length})
                            </h2>
                            <div className="flex gap-2 text-xs text-zinc-500 font-bold uppercase">
                                <span className="px-3 py-1 border border-[#BAFF66]/40 rounded-lg text-[#BAFF66]">
                                    {tokens.filter((t) => t.status === "available").length} available
                                </span>
                            </div>
                        </div>

                        <div className="space-y-3 max-h-[680px] overflow-y-auto pr-2 custom-scrollbar">
                            {tokens.length === 0 ? (
                                <div className="text-center py-20 border-2 border-dashed border-white/10 rounded-[32px]">
                                    <Icon icon="solar:ghost-bold" className="text-6xl text-zinc-800 mx-auto mb-4" />
                                    <p className="text-zinc-500 font-bold uppercase">No tokens active in the swarm.</p>
                                </div>
                            ) : (
                                tokens.map((t) => (
                                    <div
                                        key={t.id}
                                        className="bg-[#111] border border-white/10 p-4 rounded-2xl flex items-center gap-4 group hover:border-[#BAFF66]/50 transition-colors"
                                    >
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                                                t.status === "available"
                                                    ? "bg-[#BAFF66]/10 border-[#BAFF66] text-[#BAFF66]"
                                                    : "bg-red-500/10 border-red-500 text-red-500"
                                            }`}
                                        >
                                            <Icon icon="solar:key-minimalistic-bold" className="text-lg" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className="font-mono text-[9px] text-zinc-600">{t.id.split("-")[0]}</span>
                                                <span
                                                    className={`text-[7px] font-black uppercase px-1.5 py-0.5 rounded border ${
                                                        t.status === "available"
                                                            ? "border-[#BAFF66] text-[#BAFF66]"
                                                            : "border-red-500 text-red-500"
                                                    }`}
                                                >
                                                    {t.status}
                                                </span>
                                                {t.guild_id && (
                                                    <span className="text-[7px] font-bold text-zinc-600 border border-zinc-700 px-1.5 py-0.5 rounded">
                                                        Guild: {t.guild_id.slice(0, 8)}...
                                                    </span>
                                                )}
                                            </div>
                                            <p className="font-mono text-xs text-white/30 truncate group-hover:text-white/70 transition-opacity">
                                                {t.token.slice(0, 12)}••••••••••••••••••••{t.token.slice(-8)}
                                            </p>
                                            <p className="text-[9px] text-zinc-700 font-bold mt-0.5">
                                                Added {new Date(t.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => removeToken(t.id)}
                                            className="p-2 bg-zinc-900 border border-white/10 rounded-lg hover:border-red-500 hover:text-red-500 text-zinc-500 transition-all"
                                            title="Purge Token"
                                        >
                                            <Icon icon="solar:trash-bin-minimalistic-bold" className="text-sm" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
