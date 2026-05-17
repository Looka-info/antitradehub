"use client";

import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import gsap from "gsap";

interface BoostToken {
    id: string;
    token: string;
    user_id: string | null;
    boosts_remaining: number;
    status: string;
    expires_at: string | null;
    created_at: string;
}

export default function TokenManagerClient({ initialTokens }: { initialTokens: BoostToken[] }) {
    const [tokens, setTokens] = useState<BoostToken[]>(initialTokens);
    const [newToken, setNewToken] = useState("");
    const [guildId, setGuildId] = useState("");
    const [inviteCode, setInviteCode] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const supabaseRef = useRef<any>(null);

    if (!supabaseRef.current) {
        supabaseRef.current = createClient();
    }
    const supabase = supabaseRef.current;

    const showMessage = (text: string, type: 'success' | 'error') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 5000);
    };

    const addToken = async () => {
        if (!newToken) return;
        setIsProcessing(true);
        try {
            const { data, error } = await supabase
                .from('server_boost_tokens')
                .insert([{ token: newToken, status: 'available' }])
                .select()
                .single();

            if (error) throw error;
            setTokens([data, ...tokens]);
            setNewToken("");
            showMessage("Token added to the swarm.", "success");
        } catch (err: any) {
            showMessage(err.message, "error");
        } finally {
            setIsProcessing(false);
        }
    };

    const removeToken = async (id: string) => {
        try {
            const { error } = await supabase
                .from('server_boost_tokens')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setTokens(tokens.filter(t => t.id !== id));
            showMessage("Token purged.", "success");
        } catch (err: any) {
            showMessage(err.message, "error");
        }
    };

    const simulateAction = (action: string, tokenId: string) => {
        setIsProcessing(true);
        // In a real app, this would call an API that uses the Discord token
        setTimeout(() => {
            setIsProcessing(false);
            showMessage(`${action} request sent for token ${tokenId.slice(0, 5)}...`, "success");
        }, 1500);
    };

    return (
        <div className="max-w-6xl mx-auto px-6">
            {/* Header */}
            <div className="mb-12">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-[#BAFF66] border-4 border-black rounded-2xl flex items-center justify-center brutalist-shadow-sm">
                        <Icon icon="solar:shield-keyhole-bold" className="text-2xl text-white" />
                    </div>
                    <h1 className="text-5xl font-black uppercase tracking-tighter text-white">Token Swarm <span className="text-[#BAFF66]">Manager</span></h1>
                </div>
                <p className="text-zinc-500 font-bold max-w-2xl">Deploy, manage, and utilize server boost tokens across the chaotic landscape. Control your assets with precision.</p>
            </div>

            {/* Notification */}
            {message && (
                <div className={`fixed top-24 right-6 z-50 p-6 border-4 rounded-2xl brutalist-shadow animate-slideIn ${
                    message.type === 'success' ? 'bg-[#BAFF66] border-black text-white' : 'bg-red-500 border-black text-white'
                }`}>
                    <p className="font-black uppercase tracking-tight">{message.text}</p>
                </div>
            )}

            <div className="grid lg:grid-cols-12 gap-8">
                {/* ─── LEFT: Actions ─── */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    {/* Add Token Card */}
                    <div className="bg-zinc-900 border-4 border-white p-8 rounded-[32px] brutalist-shadow-white">
                        <h2 className="text-xl font-black uppercase mb-6 text-white">Inject Token</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase text-zinc-500 mb-2 block">Discord Token</label>
                                <input 
                                    value={newToken}
                                    onChange={(e) => setNewToken(e.target.value)}
                                    placeholder="Paste token here..."
                                    className="w-full bg-[#0a0a0a]/5 border-2 border-white/20 p-4 rounded-xl font-mono text-xs text-[#BAFF66] focus:border-[#BAFF66] outline-none transition-all"
                                />
                            </div>
                            <button 
                                onClick={addToken}
                                disabled={isProcessing}
                                className="w-full bg-[#BAFF66] text-black py-4 rounded-xl font-black uppercase border-2 border-black brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
                            >
                                {isProcessing ? "Processing..." : "Add to Swarm"}
                            </button>
                        </div>
                    </div>

                    {/* Global Actions */}
                    <div className="bg-[#BAFF66] border-4 border-black p-8 rounded-[32px] brutalist-shadow">
                        <h2 className="text-xl font-black uppercase mb-6 text-white">Swarm Control</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase text-white/60 mb-2 block">Target Guild ID</label>
                                <input 
                                    value={guildId}
                                    onChange={(e) => setGuildId(e.target.value)}
                                    placeholder="8923..."
                                    className="w-full bg-[#0a0a0a]/5/10 border-2 border-black p-4 rounded-xl font-bold text-sm text-white placeholder:text-white/30 focus:bg-[#0a0a0a]/20 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-white/60 mb-2 block">Invite Code</label>
                                <input 
                                    value={inviteCode}
                                    onChange={(e) => setInviteCode(e.target.value)}
                                    placeholder="discord.gg/..."
                                    className="w-full bg-[#0a0a0a]/5/10 border-2 border-black p-4 rounded-xl font-bold text-sm text-white placeholder:text-white/30 focus:bg-[#0a0a0a]/20 outline-none transition-all"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <button className="bg-[#0a0a0a]/5 text-white py-3 rounded-xl font-black text-xs uppercase hover:bg-zinc-900 transition-colors">Mass Join</button>
                                <button className="bg-[#0a0a0a]/5 text-white py-3 rounded-xl font-black text-xs uppercase hover:bg-zinc-900 transition-colors">Mass Boost</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── RIGHT: Token List ─── */}
                <div className="lg:col-span-8">
                    <div className="bg-zinc-900/50 border-4 border-white p-8 rounded-[40px] relative overflow-hidden">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-black uppercase tracking-tighter text-white">Active Swarm ({tokens.length})</h2>
                            <div className="flex gap-2">
                                <button className="p-2 border-2 border-white/10 rounded-lg hover:border-[#BAFF66] text-white">
                                    <Icon icon="solar:refresh-bold" />
                                </button>
                                <button className="p-2 border-2 border-white/10 rounded-lg hover:border-red-500 text-white">
                                    <Icon icon="solar:trash-bin-trash-bold" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4 max-h-[700px] overflow-y-auto pr-4 custom-scrollbar">
                            {tokens.length === 0 ? (
                                <div className="text-center py-20 border-2 border-dashed border-white/10 rounded-[32px]">
                                    <Icon icon="solar:ghost-bold" className="text-6xl text-zinc-800 mx-auto mb-4" />
                                    <p className="text-zinc-500 font-bold uppercase">No tokens active in the swarm.</p>
                                </div>
                            ) : (
                                tokens.map((t) => (
                                    <div key={t.id} className="bg-[#0a0a0a]/5 border-2 border-white/10 p-5 rounded-2xl flex items-center gap-4 group hover:border-[#BAFF66] transition-colors">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 ${
                                            t.status === 'available' ? 'bg-[#BAFF66]/10 border-[#BAFF66] text-[#BAFF66]' : 'bg-red-500/10 border-red-500 text-red-500'
                                        }`}>
                                            <Icon icon="solar:key-minimalistic-bold" className="text-2xl" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-mono text-[10px] text-zinc-500">{t.id.split('-')[0]}</span>
                                                <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border ${
                                                    t.status === 'available' ? 'border-[#BAFF66] text-[#BAFF66]' : 'border-red-500 text-red-500'
                                                }`}>
                                                    {t.status}
                                                </span>
                                            </div>
                                            <p className="font-mono text-xs text-white truncate opacity-40 group-hover:opacity-100 transition-opacity">
                                                {t.token.slice(0, 10)}********************************{t.token.slice(-10)}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => simulateAction("Join", t.id)}
                                                className="p-2 bg-zinc-800 border border-white/10 rounded-lg hover:border-[#BAFF66] hover:text-[#BAFF66] transition-all"
                                                title="Join Server"
                                            >
                                                <Icon icon="solar:user-plus-bold" />
                                            </button>
                                            <button 
                                                onClick={() => simulateAction("Boost", t.id)}
                                                className="p-2 bg-zinc-800 border border-white/10 rounded-lg hover:border-[#BAFF66] hover:text-[#BAFF66] transition-all"
                                                title="Boost Server"
                                            >
                                                <Icon icon="solar:fire-bold" />
                                            </button>
                                            <button 
                                                onClick={() => removeToken(t.id)}
                                                className="p-2 bg-zinc-800 border border-white/10 rounded-lg hover:border-red-500 hover:text-red-500 transition-all"
                                                title="Purge Token"
                                            >
                                                <Icon icon="solar:trash-bin-minimalistic-bold" />
                                            </button>
                                        </div>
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
