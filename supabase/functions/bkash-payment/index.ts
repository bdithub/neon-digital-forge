import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { action } = body;

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Fetch bKash merchant config
    const { data: config, error: configErr } = await adminClient
      .from("merchant_config")
      .select("*")
      .eq("provider", "bkash")
      .eq("is_enabled", true)
      .single();

    if (configErr || !config) {
      return new Response(
        JSON.stringify({ error: "bKash is not configured or disabled" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const baseUrl = config.is_live
      ? "https://tokenized.pay.bka.sh/v1.2.0-beta"
      : config.base_url || "https://tokenized.sandbox.bka.sh/v1.2.0-beta";

    // ---- ACTION: grant_token ----
    const grantToken = async (): Promise<string> => {
      const res = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          username: config.username,
          password: config.password,
        },
        body: JSON.stringify({
          app_key: config.app_key,
          app_secret: config.app_secret,
        }),
      });
      const data = await res.json();
      if (data.statusCode !== "0000" || !data.id_token) {
        throw new Error(data.statusMessage || "Failed to get bKash token");
      }
      return data.id_token;
    };

    // ---- ACTION: create ----
    if (action === "create") {
      const { invoice_id, amount, callback_url, user_id } = body;
      if (!invoice_id || !amount || !callback_url) {
        return new Response(
          JSON.stringify({ error: "invoice_id, amount, and callback_url are required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const idToken = await grantToken();

      const createRes = await fetch(`${baseUrl}/tokenized/checkout/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: idToken,
          "X-APP-Key": config.app_key,
        },
        body: JSON.stringify({
          mode: "0011",
          payerReference: invoice_id,
          callbackURL: callback_url,
          amount: String(amount),
          currency: "BDT",
          intent: "sale",
          merchantInvoiceNumber: invoice_id.substring(0, 20),
        }),
      });
      const createData = await createRes.json();

      if (createData.statusCode !== "0000" || !createData.bkashURL) {
        return new Response(
          JSON.stringify({ error: createData.statusMessage || "Failed to create bKash payment" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Store payment session server-side
      await adminClient.from("bkash_payment_sessions").insert({
        payment_id: createData.paymentID,
        invoice_id,
        amount: parseFloat(String(amount)),
        user_id: user_id || null,
        status: "pending",
      });

      return new Response(
        JSON.stringify({
          bkashURL: createData.bkashURL,
          paymentID: createData.paymentID,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ---- ACTION: callback (execute payment) ----
    if (action === "callback") {
      const { paymentID } = body;
      if (!paymentID) {
        return new Response(
          JSON.stringify({ error: "paymentID is required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Look up invoice_id from server-side session
      const { data: session, error: sessionErr } = await adminClient
        .from("bkash_payment_sessions")
        .select("*")
        .eq("payment_id", paymentID)
        .single();

      if (sessionErr || !session) {
        return new Response(
          JSON.stringify({ error: "Payment session not found" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const invoice_id = session.invoice_id;

      const idToken = await grantToken();

      const execRes = await fetch(`${baseUrl}/tokenized/checkout/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: idToken,
          "X-APP-Key": config.app_key,
        },
        body: JSON.stringify({ paymentID }),
      });
      const execData = await execRes.json();

      if (execData.statusCode !== "0000" || execData.transactionStatus !== "Completed") {
        // Update session status to failed
        await adminClient.from("bkash_payment_sessions")
          .update({ status: "failed" })
          .eq("payment_id", paymentID);

        return new Response(
          JSON.stringify({
            error: execData.statusMessage || "Payment execution failed",
            status: execData.transactionStatus || "failed",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Record the payment
      const { error: insertErr } = await adminClient.from("invoice_payments").insert({
        invoice_id,
        amount: parseFloat(execData.amount),
        payment_method: "bKash (Merchant)",
        payment_number: execData.trxID || paymentID,
        submitted_data: {
          paymentID: execData.paymentID,
          trxID: execData.trxID,
          transactionStatus: execData.transactionStatus,
          merchantInvoiceNumber: execData.merchantInvoiceNumber,
          payerReference: execData.payerReference,
          customerMsisdn: execData.customerMsisdn,
        },
        status: "verified",
      });

      // Update session status
      await adminClient.from("bkash_payment_sessions")
        .update({ status: "completed" })
        .eq("payment_id", paymentID);

      if (insertErr) {
        return new Response(
          JSON.stringify({ error: "Payment successful but failed to record: " + insertErr.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          trxID: execData.trxID,
          amount: execData.amount,
          invoice_id,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ---- ACTION: status (check if bKash is configured) ----
    if (action === "status") {
      const isConfigured = !!(config.app_key && config.app_secret && config.username && config.password);
      return new Response(
        JSON.stringify({ enabled: config.is_enabled, configured: isConfigured }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action. Use: create, callback, status" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
