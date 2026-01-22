import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Verify the caller is an admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } }
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    const { data: roles } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (!roles) {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { action, ...params } = await req.json();
    console.log(`[admin-content] Admin ${user.id} performing action: ${action}`);

    switch (action) {
      case 'get-stats': {
        // Aggregate platform statistics
        const [
          { count: userCount },
          { count: demoCount },
          { count: voteCount },
          { count: eventCount }
        ] = await Promise.all([
          adminClient.from('profiles').select('*', { count: 'exact', head: true }),
          adminClient.from('creator_demos').select('*', { count: 'exact', head: true }),
          adminClient.from('votes').select('*', { count: 'exact', head: true }),
          adminClient.from('live_events').select('*', { count: 'exact', head: true }),
        ]);

        return new Response(
          JSON.stringify({
            stats: {
              totalUsers: userCount || 0,
              totalDemos: demoCount || 0,
              totalVotes: voteCount || 0,
              totalEvents: eventCount || 0,
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'list-demos': {
        const { data: demos, error } = await adminClient
          .from('creator_demos')
          .select(`
            id, title, description, status, genre, vote_count, weighted_score, created_at, creator_id,
            profiles!creator_demos_creator_id_fkey(display_name)
          `)
          .order('created_at', { ascending: false })
          .limit(params.limit || 50);

        if (error) {
          console.error(`[admin-content] Error fetching demos:`, error);
          return new Response(
            JSON.stringify({ error: 'Failed to fetch demos' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ demos }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'update-demo-status': {
        const { demoId, status } = params;
        if (!demoId || !status) {
          return new Response(
            JSON.stringify({ error: 'demoId and status required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { error } = await adminClient
          .from('creator_demos')
          .update({ status, updated_at: new Date().toISOString() })
          .eq('id', demoId);

        if (error) {
          console.error(`[admin-content] Error updating demo status:`, error);
          return new Response(
            JSON.stringify({ error: 'Failed to update demo' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        console.log(`[admin-content] Demo ${demoId} status updated to ${status}`);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'delete-demo': {
        const { demoId } = params;
        if (!demoId) {
          return new Response(
            JSON.stringify({ error: 'demoId required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { error } = await adminClient
          .from('creator_demos')
          .delete()
          .eq('id', demoId);

        if (error) {
          console.error(`[admin-content] Error deleting demo:`, error);
          return new Response(
            JSON.stringify({ error: 'Failed to delete demo' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        console.log(`[admin-content] Demo ${demoId} deleted`);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'list-events': {
        const { data: events, error } = await adminClient
          .from('live_events')
          .select(`
            id, title, description, status, scheduled_at, started_at, ended_at, created_at, creator_id,
            profiles!live_events_creator_id_fkey(display_name)
          `)
          .order('created_at', { ascending: false })
          .limit(params.limit || 50);

        if (error) {
          console.error(`[admin-content] Error fetching events:`, error);
          return new Response(
            JSON.stringify({ error: 'Failed to fetch events' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ events }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Unknown action' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

  } catch (error) {
    console.error(`[admin-content] Unexpected error:`, error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
