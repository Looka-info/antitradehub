import TokenManagerClient from "@/components/admin/TokenManagerClient";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = 'force-dynamic';

export default async function TokenManagerPage() {
    const supabase = createAdminClient();
    
    // Fetch current tokens
    const { data: tokens } = await supabase
        .from('server_boost_tokens')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <div className="animate-fadeIn">
            <div className="mb-8">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
                    Token <span className="text-[#BAFF66]">Manager</span>
                </h1>
                <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">Manage Server Boost &amp; Access Tokens</p>
            </div>
            <TokenManagerClient initialTokens={tokens || []} />
        </div>
    );
}
