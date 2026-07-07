import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Please login." }, { status: 401 });
    }

    const payload = await req.json();
    const { serverId, action, data } = payload;

    if (!serverId || !action) {
      return NextResponse.json({ error: "Missing serverId or action parameter." }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Verify ownership of the server
    // We check both session.id (Discord user ID) and session.email (for safety matching orders)
    const { data: server, error: fetchError } = await supabase
      .from("user_servers")
      .select("*")
      .eq("id", serverId)
      .or(`user_id.eq.${session.id},user_id.eq.${session.email}`)
      .single();

    // Fallback if table does not exist yet (error 42P01) or is empty
    const isMissingTable = fetchError && (fetchError.code === "42P01" || fetchError.message?.includes("does not exist"));

    if (isMissingTable) {
      // Return mock success to simulate server changes in demo mode
      console.warn("Supabase user_servers table does not exist yet. Running in fallback demo mode.");
      return NextResponse.json({
        success: true,
        demoMode: true,
        message: `[Demo Mode] Action ${action} executed successfully. Run schema.sql to connect your Supabase database.`
      });
    }

    if (fetchError || !server) {
      return NextResponse.json({ error: fetchError?.message || "Server not found or access denied." }, { status: 404 });
    }

    // Execute actions
    let updateFields: any = {};
    let consoleOutput = "";

    switch (action.toUpperCase()) {
      case "START":
        updateFields = { status: "running" };
        consoleOutput = "Starting virtual environment...\nService daemon spawned successfully.\nStatus: RUNNING.";
        break;
      case "STOP":
        updateFields = { status: "stopped" };
        consoleOutput = "Sending SIGTERM to process group...\nCleaning up runtime sockets...\nStatus: STOPPED.";
        break;
      case "RESTART":
        updateFields = { status: "restarting" };
        consoleOutput = "Restart command received.\nRebooting kernel...\nRemounting file systems...\nInitializing runtime services...\nStatus: RUNNING.";
        break;
      case "UPDATE_SSH":
        if (!data?.sshKey) {
          return NextResponse.json({ error: "sshKey is required for update_ssh action" }, { status: 400 });
        }
        updateFields = { ssh_key: data.sshKey };
        consoleOutput = "Injecting new SSH public key into authorized_keys...\nSSH key configuration reloaded.";
        break;
      case "REINSTALL":
        if (!data?.osDistro) {
          return NextResponse.json({ error: "osDistro is required for reinstall action" }, { status: 400 });
        }
        updateFields = { 
          status: "running", 
          os_distro: data.osDistro,
          root_password: Math.random().toString(36).slice(-10) + "!" // Generate new random root password
        };
        consoleOutput = `Initializing operating system teardown...\nFormatting virtual block device...\nExtracting base OS archive: ${data.osDistro}...\nGenerating random root password...\nRestarting system...\nStatus: RUNNING.`;
        break;
      default:
        return NextResponse.json({ error: "Invalid action. Supported: START, STOP, RESTART, UPDATE_SSH, REINSTALL" }, { status: 400 });
    }

    updateFields.updated_at = new Date().toISOString();

    const { error: updateError, data: updatedServer } = await supabase
      .from("user_servers")
      .update(updateFields)
      .eq("id", serverId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      server: updatedServer,
      consoleOutput,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "An unexpected error occurred." }, { status: 500 });
  }
}
