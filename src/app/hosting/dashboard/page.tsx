import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";
import HostingDashboardClient, { Server } from "@/components/HostingDashboardClient";

export default async function HostingDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const supabase = createAdminClient();
  let servers: Server[] = [];
  let demoMode = false;

  try {
    // Attempt to select from user_servers
    const { data: dbServers, error: fetchError } = await supabase
      .from("user_servers")
      .select("*")
      .or(`user_id.eq.${session.id},user_id.eq.${session.email}`)
      .order("created_at", { ascending: true });

    if (fetchError) {
      // Table doesn't exist (undefined_table) or DB error, trigger demo fallback
      if (fetchError.code === "42P01" || fetchError.message?.includes("does not exist")) {
        console.warn("user_servers table not found. Using client-side demo mode.");
        demoMode = true;
      } else {
        throw fetchError;
      }
    }

    if (dbServers && dbServers.length > 0) {
      // Servers found in DB, convert snake_case DB columns to camelCase expected by component
      servers = dbServers.map((s: any) => ({
        id: s.id,
        name: s.name,
        ip_address: s.ip_address,
        status: s.status,
        plan_type: s.plan_type,
        plan_name: s.plan_name,
        cpu_cores: s.cpu_cores,
        ram_mb: s.ram_mb,
        storage_gb: s.storage_gb,
        bandwidth_tb: Number(s.bandwidth_tb || 1.0),
        bandwidth_used: Number(s.bandwidth_used || 0.0),
        os_distro: s.os_distro,
        ssh_key: s.ssh_key,
        root_password: s.root_password,
      }));
    } else if (!demoMode) {
      // Table exists but is empty for this user. Let's auto-seed two demo servers for them in the DB!
      const defaultDemoServers = [
        {
          user_id: session.id,
          name: "Valkyrie Node-1 (VPS)",
          ip_address: "185.220.101.4",
          status: "running",
          plan_type: "vps",
          plan_name: "Standard VPS",
          cpu_cores: 2,
          ram_mb: 2048,
          storage_gb: 40,
          bandwidth_tb: 2.0,
          bandwidth_used: 0.45,
          os_distro: "ubuntu-22.04",
          root_password: "root-password-temp-123!",
        },
        {
          user_id: session.id,
          name: "Ecosystem Sales Bot (Bot)",
          ip_address: "185.220.101.5",
          status: "stopped",
          plan_type: "bot",
          plan_name: "Starter Bot",
          cpu_cores: 1,
          ram_mb: 256,
          storage_gb: 1,
          bandwidth_tb: 0.1,
          bandwidth_used: 0.02,
          os_distro: "nodejs-20",
          root_password: "bot-password-temp-123!",
        }
      ];

      const { data: insertedServers, error: insertError } = await supabase
        .from("user_servers")
        .insert(defaultDemoServers)
        .select();

      if (insertError) {
        console.error("Failed to seed default user servers:", insertError.message);
        demoMode = true;
      } else if (insertedServers && insertedServers.length > 0) {
        servers = insertedServers.map((s: any) => ({
          id: s.id,
          name: s.name,
          ip_address: s.ip_address,
          status: s.status,
          plan_type: s.plan_type,
          plan_name: s.plan_name,
          cpu_cores: s.cpu_cores,
          ram_mb: s.ram_mb,
          storage_gb: s.storage_gb,
          bandwidth_tb: Number(s.bandwidth_tb || 1.0),
          bandwidth_used: Number(s.bandwidth_used || 0.0),
          os_distro: s.os_distro,
          ssh_key: s.ssh_key,
          root_password: s.root_password,
        }));
      }
    }
  } catch (error) {
    console.error("Failed to query user servers, enabling demo fallback:", error);
    demoMode = true;
  }

  // Seeding local mock list if in demo fallback mode
  if (demoMode || servers.length === 0) {
    servers = [
      {
        id: "demo-vps-uuid-1",
        name: "Valkyrie Node-1 [DEMO VPS]",
        ip_address: "185.220.101.4",
        status: "running",
        plan_type: "vps",
        plan_name: "Standard VPS",
        cpu_cores: 2,
        ram_mb: 2048,
        storage_gb: 40,
        bandwidth_tb: 2.0,
        bandwidth_used: 0.45,
        os_distro: "ubuntu-22.04",
        ssh_key: null,
      },
      {
        id: "demo-bot-uuid-2",
        name: "Ecosystem Sales Bot [DEMO BOT]",
        ip_address: "185.220.101.5",
        status: "stopped",
        plan_type: "bot",
        plan_name: "Starter Bot",
        cpu_cores: 1,
        ram_mb: 256,
        storage_gb: 1,
        bandwidth_tb: 0.1,
        bandwidth_used: 0.02,
        os_distro: "nodejs-20",
        ssh_key: null,
      }
    ];
  }

  return (
    <HostingDashboardClient 
      initialServers={servers} 
      demoMode={demoMode} 
    />
  );
}
