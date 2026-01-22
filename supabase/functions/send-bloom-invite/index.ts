import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    const { email, password, displayName, deviceId } = await req.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email and password are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[register-first-admin] Checking if any admin exists...`);

    // Check if any admin already exists
    const { data: existingAdmins, error: checkError } = await supabase
      .from('user_roles')
      .select('id')
      .eq('role', 'admin')
      .limit(1);

    if (checkError) {
      console.error(`[register-first-admin] Error checking admins:`, checkError);
      return new Response(
        JSON.stringify({ error: 'Failed to check existing admins' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (existingAdmins && existingAdmins.length > 0) {
      console.log(`[register-first-admin] Admin already exists, rejecting request`);
      return new Response(
        JSON.stringify({ error: 'An admin already exists. Use the admin panel to add more admins.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[register-first-admin] No admin exists, creating first admin: ${email}`);

    // Create the user
    const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName || 'Admin' }
    });

    if (signUpError || !authData.user) {
      console.error(`[register-first-admin] Error creating user:`, signUpError);
      return new Response(
        JSON.stringify({ error: signUpError?.message || 'Failed to create user' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = authData.user.id;
    console.log(`[register-first-admin] User created: ${userId}`);

    // Assign admin role
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert({ user_id: userId, role: 'admin' });

    if (roleError) {
      console.error(`[register-first-admin] Error assigning admin role:`, roleError);
      // Cleanup: delete the created user if role assignment fails
      await supabase.auth.admin.deleteUser(userId);
      return new Response(
        JSON.stringify({ error: 'Failed to assign admin role' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Register device if provided
    if (deviceId) {
      const { error: deviceError } = await supabase
        .from('admin_devices')
        .insert({ 
          user_id: userId, 
          device_id: deviceId,
          device_name: 'First Admin Device',
          is_active: true
        });

      if (deviceError) {
        console.warn(`[register-first-admin] Device registration failed:`, deviceError);
        // Non-critical, continue
      } else {
        console.log(`[register-first-admin] Device registered: ${deviceId}`);
      }
    }

    console.log(`[register-first-admin] First admin created successfully`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'First admin created successfully',
        userId 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error(`[register-first-admin] Unexpected error:`, error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
