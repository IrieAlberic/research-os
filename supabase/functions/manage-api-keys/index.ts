import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Simple hash function for API keys (SHA-256)
async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Generate random API key
function generateApiKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "rso_live_";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    const { action, keyId, name } = await req.json();

    // LIST - Get user's API keys
    if (action === "list") {
      const { data: keys, error } = await supabaseAdmin
        .from("api_keys")
        .select("id, name, key_prefix, created_at, last_used_at, permissions, expires_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return new Response(JSON.stringify({ keys }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // CREATE - Generate new API key
    if (action === "create") {
      const keyName = name || "Default API Key";
      const fullKey = generateApiKey();
      const keyHash = await hashKey(fullKey);
      const keyPrefix = fullKey.slice(0, 12) + "...";

      const { data, error } = await supabaseAdmin.from("api_keys").insert({
        user_id: user.id,
        name: keyName,
        key_hash: keyHash,
        key_prefix: keyPrefix,
        permissions: ["read", "write"],
      }).select().single();

      if (error) throw error;

      // Return the full key only once - user must save it
      return new Response(JSON.stringify({ 
        key: data, 
        fullKey,
        message: "Save this key securely. It will not be shown again." 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // DELETE - Revoke API key
    if (action === "delete") {
      if (!keyId) throw new Error("keyId is required");

      const { error } = await supabaseAdmin
        .from("api_keys")
        .delete()
        .eq("id", keyId)
        .eq("user_id", user.id);

      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // REGENERATE - Delete old and create new
    if (action === "regenerate") {
      if (!keyId) throw new Error("keyId is required");

      // Get old key name
      const { data: oldKey } = await supabaseAdmin
        .from("api_keys")
        .select("name")
        .eq("id", keyId)
        .eq("user_id", user.id)
        .single();

      // Delete old
      await supabaseAdmin.from("api_keys").delete().eq("id", keyId).eq("user_id", user.id);

      // Create new
      const fullKey = generateApiKey();
      const keyHash = await hashKey(fullKey);
      const keyPrefix = fullKey.slice(0, 12) + "...";

      const { data, error } = await supabaseAdmin.from("api_keys").insert({
        user_id: user.id,
        name: oldKey?.name || "Regenerated Key",
        key_hash: keyHash,
        key_prefix: keyPrefix,
        permissions: ["read", "write"],
      }).select().single();

      if (error) throw error;

      return new Response(JSON.stringify({ 
        key: data, 
        fullKey,
        message: "Key regenerated. Save this new key securely." 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error("Invalid action");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
