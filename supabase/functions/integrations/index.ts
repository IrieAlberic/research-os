import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Integration configurations
const INTEGRATIONS = {
  zotero: {
    name: "Zotero",
    authUrl: "https://www.zotero.org/oauth/authorize",
    tokenUrl: "https://www.zotero.org/oauth/access",
    scopes: ["all"],
    // Note: Zotero uses OAuth 1.0a, simplified here
  },
  mendeley: {
    name: "Mendeley",
    authUrl: "https://api.mendeley.com/oauth/authorize",
    tokenUrl: "https://api.mendeley.com/oauth/token",
    scopes: ["all"],
  },
  overleaf: {
    name: "Overleaf",
    // Overleaf doesn't have public OAuth - we'll use email-based linking
    type: "email_link",
  },
};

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

    const { action, integration, data } = await req.json();

    // LIST - Get user's connected integrations
    if (action === "list") {
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      // For now, store integration status in localStorage (frontend) 
      // In production, we'd have a user_integrations table
      const integrations = [
        { id: "zotero", name: "Zotero", connected: false, lastSync: null },
        { id: "mendeley", name: "Mendeley", connected: false, lastSync: null },
        { id: "overleaf", name: "Overleaf", connected: false, lastSync: null },
      ];

      return new Response(JSON.stringify({ integrations }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // CONNECT - Initialize OAuth flow or direct connection
    if (action === "connect") {
      if (!integration) throw new Error("Integration ID required");

      const config = INTEGRATIONS[integration as keyof typeof INTEGRATIONS];
      if (!config) throw new Error("Unknown integration");

      // For demo purposes, return a success message
      // In production, this would initiate OAuth flow
      return new Response(JSON.stringify({
        message: `${config.name} integration initiated`,
        status: "pending",
        // In production: authUrl with redirect_uri, state, etc.
        instructions: integration === "overleaf" 
          ? "Enter your Overleaf email to link your account"
          : `You will be redirected to ${config.name} to authorize access`,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // DISCONNECT - Remove integration
    if (action === "disconnect") {
      if (!integration) throw new Error("Integration ID required");

      // In production, revoke OAuth tokens and remove from DB
      return new Response(JSON.stringify({ 
        success: true,
        message: `${integration} disconnected successfully` 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // SYNC - Import data from integration
    if (action === "sync") {
      if (!integration) throw new Error("Integration ID required");

      // Simulate sync process
      // In production, this would fetch papers from the integration's API
      const mockPapers = [
        { title: "Sample Paper from Zotero", year: 2024, authors: ["Demo Author"] },
      ];

      return new Response(JSON.stringify({
        success: true,
        imported: mockPapers.length,
        message: `Imported ${mockPapers.length} papers from ${integration}`,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // EXPORT - Export to integration (e.g., Overleaf)
    if (action === "export") {
      if (!integration) throw new Error("Integration ID required");
      if (!data?.projectId) throw new Error("Project ID required");

      // Get project data
      const { data: project } = await supabaseAdmin
        .from("projects")
        .select("*")
        .eq("id", data.projectId)
        .eq("user_id", user.id)
        .single();

      if (!project) throw new Error("Project not found");

      // Get written sections
      const { data: sections } = await supabaseAdmin
        .from("section_versions")
        .select("*")
        .eq("project_id", data.projectId)
        .eq("is_current", true);

      // Generate LaTeX package (simplified)
      const latexContent = sections?.map(s => 
        `\\section{${s.section_type}}\n${s.content}`
      ).join("\n\n") || "";

      return new Response(JSON.stringify({
        success: true,
        message: "Export package generated",
        latex: latexContent,
        // In production: direct upload to Overleaf API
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
