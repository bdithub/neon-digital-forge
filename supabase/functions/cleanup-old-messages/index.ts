import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Get retention days from settings
    const { data: settings } = await supabase
      .from("chat_settings")
      .select("message_retention_days")
      .limit(1)
      .maybeSingle();

    const retentionDays = settings?.message_retention_days ?? 14;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    // Delete old messages
    const { count, error } = await supabase
      .from("chat_messages")
      .delete()
      .lt("created_at", cutoffDate.toISOString())
      .select("id", { count: "exact", head: true });

    if (error) {
      console.error("Error deleting messages:", error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const deletedCount = count ?? 0;
    console.log(`Cleanup complete: deleted ${deletedCount} messages older than ${retentionDays} days`);

    return new Response(
      JSON.stringify({ deleted: deletedCount, retention_days: retentionDays }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Cleanup error:", err);
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
