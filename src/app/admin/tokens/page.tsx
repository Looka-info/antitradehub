import TokenManagerClient from "@/components/admin/TokenManagerClient";
import { createClient } from "@/lib/supabase/server";

export const dynamic = 'force-dynamic';

export default async function TokenManagerPage() {
    const supabase = await createClient();
    
    // Fetch current tokens
    const { data: tokens } = await supabase
        .from('server_boost_tokens')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <div className="min-h-screen pt-20 pb-20 bg-black">
            <TokenManagerClient initialTokens={tokens || []} />
        </div>
    );
}
