import HostingDashboardClient, { Server } from "@/components/HostingDashboardClient";

export const metadata = {
  title: "Hosting Console Test Environment - Anti Tradehub",
  description: "Bypasses authentication to allow local preview and test coverage of the interactive server console panel.",
};

const mockTestServers: Server[] = [
  {
    id: "test-vps-1",
    name: "Aether Node-1 (Standard VPS)",
    ip_address: "145.220.100.41",
    status: "running",
    plan_type: "vps",
    plan_name: "Standard VPS",
    cpu_cores: 2,
    ram_mb: 2048,
    storage_gb: 40,
    bandwidth_tb: 2.0,
    bandwidth_used: 0.12,
    os_distro: "ubuntu-22.04",
    ssh_key: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDf... dev@local",
    root_password: "root-temp-passwd-test!",
  },
  {
    id: "test-bot-2",
    name: "Nebula Syncer (Managed Bot)",
    ip_address: "145.220.100.42",
    status: "stopped",
    plan_type: "bot",
    plan_name: "Starter Bot",
    cpu_cores: 1,
    ram_mb: 256,
    storage_gb: 1,
    bandwidth_tb: 0.1,
    bandwidth_used: 0.01,
    os_distro: "nodejs-20",
    ssh_key: null,
  },
  {
    id: "test-vps-3",
    name: "Kraken Titan [PRO VPS]",
    ip_address: "145.220.100.99",
    status: "restarting",
    plan_type: "vps",
    plan_name: "Pro VPS",
    cpu_cores: 4,
    ram_mb: 4096,
    storage_gb: 80,
    bandwidth_tb: 5.0,
    bandwidth_used: 2.78,
    os_distro: "debian-12",
    ssh_key: null,
  }
];

export default function HostingDashboardTestPage() {
  return (
    <div className="relative min-h-screen">
      {/* Test mode banner indicator */}
      <div className="fixed bottom-6 right-6 z-[100] bg-cyan-500 text-black px-4 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-2xl border border-cyan-300/30 animate-pulse">
        <span className="w-2 h-2 bg-black rounded-full animate-ping" />
        UI Sandbox Preview Mode
      </div>

      <HostingDashboardClient 
        initialServers={mockTestServers} 
        demoMode={true} 
      />
    </div>
  );
}
