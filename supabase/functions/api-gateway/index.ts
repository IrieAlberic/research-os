import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limiting: simple in-memory store (resets on cold start)
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(keyPrefix: string): boolean {
  const now = Date.now();
  const limit = rateLimits.get(keyPrefix);
  
  if (!limit || now > limit.resetAt) {
    rateLimits.set(keyPrefix, { count: 1, resetAt: now + 60000 }); // 1 minute window
    return true;
  }
  
  if (limit.count >= 60) {
    return false; // Rate limited
  }
  
  limit.count++;
  return true;
}

// Hash function for API key verification
async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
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
    // Extract API key from Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer rso_live_")) {
      return new Response(JSON.stringify({ error: "Invalid API key format" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = authHeader.replace("Bearer ", "");
    const keyHash = await hashKey(apiKey);
    const keyPrefix = apiKey.slice(0, 12) + "...";

    // Rate limit check
    if (!checkRateLimit(keyPrefix)) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded. Max 60 requests per minute." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate API key
    const { data: keyData, error: keyError } = await supabaseAdmin
      .from("api_keys")
      .select("id, user_id, permissions, expires_at")
      .eq("key_hash", keyHash)
      .single();

    if (keyError || !keyData) {
      return new Response(JSON.stringify({ error: "Invalid API key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check expiration
    if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
      return new Response(JSON.stringify({ error: "API key expired" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update last_used_at
    await supabaseAdmin
      .from("api_keys")
      .update({ last_used_at: new Date().toISOString() })
      .eq("id", keyData.id);

    // Parse URL path
    const url = new URL(req.url);
    const pathParts = url.pathname.split("/").filter(Boolean);
    // Expected: /api-gateway/v1/...
    const version = pathParts[1]; // v1
    const resource = pathParts[2]; // projects, usage, etc.
    const resourceId = pathParts[3];
    const subResource = pathParts[4];

    const userId = keyData.user_id;

    // GET /v1/usage - Get usage stats
    if (resource === "usage" && req.method === "GET") {
      const today = new Date().toISOString().split("T")[0];
      const { data: usage } = await supabaseAdmin
        .from("daily_usage")
        .select("*")
        .eq("user_id", userId)
        .eq("date", today)
        .single();

      const { data: quota } = await supabaseAdmin.rpc("get_user_quota", { p_user_id: userId });

      return new Response(JSON.stringify({
        tokens_today: usage?.total_tokens || 0,
        calls_today: usage?.agent_calls || 0,
        quota_daily: quota?.[0]?.daily_quota || 20000,
        used_today: quota?.[0]?.used_today || 0,
        plan: quota?.[0]?.plan_name || "free",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GET /v1/projects - List user's projects
    if (resource === "projects" && req.method === "GET" && !resourceId) {
      const { data: projects, error } = await supabaseAdmin
        .from("projects")
        .select("id, name, domain, research_question, status, created_at, updated_at, pipeline_status")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return new Response(JSON.stringify({ projects }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST /v1/projects - Create project
    if (resource === "projects" && req.method === "POST" && !resourceId) {
      const body = await req.json();
      const { data: project, error } = await supabaseAdmin.from("projects").insert({
        user_id: userId,
        name: body.name || "Untitled Project",
        domain: body.domain || "Computer Science",
        research_question: body.research_question || "",
        status: "active",
      }).select().single();

      if (error) throw error;
      return new Response(JSON.stringify({ project_id: project.id, created_at: project.created_at }), {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GET /v1/projects/:id - Get project details
    if (resource === "projects" && resourceId && req.method === "GET" && !subResource) {
      const { data: project, error } = await supabaseAdmin
        .from("projects")
        .select("*")
        .eq("id", resourceId)
        .eq("user_id", userId)
        .single();

      if (error || !project) {
        return new Response(JSON.stringify({ error: "Project not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get agent results
      const { data: results } = await supabaseAdmin
        .from("agent_results")
        .select("agent_type, status, created_at")
        .eq("project_id", resourceId)
        .order("created_at", { ascending: false });

      return new Response(JSON.stringify({ ...project, agent_results: results || [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GET /v1/projects/:id/papers - Get project papers
    if (resource === "projects" && resourceId && subResource === "papers" && req.method === "GET") {
      const { data: papers, error } = await supabaseAdmin
        .from("papers")
        .select("*")
        .eq("project_id", resourceId)
        .eq("user_id", userId)
        .order("relevance_score", { ascending: false })
        .limit(100);

      if (error) throw error;
      return new Response(JSON.stringify({ papers }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 404 for unmatched routes
    return new Response(JSON.stringify({ error: "Endpoint not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("API Gateway error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
