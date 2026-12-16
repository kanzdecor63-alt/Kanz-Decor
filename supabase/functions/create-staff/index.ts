// Deploy with: supabase functions deploy create-staff
// Supabase Edge Functions have SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY server-side.
// Never expose the service-role key to the React app.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  try {
    const authHeader = req.headers.get('Authorization') || ''
    const jwt = authHeader.replace(/^Bearer\s+/i, '')
    if (!jwt) return new Response(JSON.stringify({ error: 'Sign-in required' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const url = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') || serviceKey, { global: { headers: { Authorization: `Bearer ${jwt}` } } })
    const adminClient = createClient(url, serviceKey)

    const { data: { user }, error: userError } = await userClient.auth.getUser(jwt)
    if (userError || !user) return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data: callerProfile } = await adminClient.from('profiles').select('role').eq('id', user.id).maybeSingle()
    if (callerProfile?.role !== 'admin') return new Response(JSON.stringify({ error: 'Only admins can create team accounts' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const body = await req.json()
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')
    const full_name = String(body.full_name || '').trim()
    const role = body.role === 'admin' ? 'admin' : 'staff'
    if (!email || password.length < 8 || !full_name) return new Response(JSON.stringify({ error: 'Name, valid email, and a password of at least 8 characters are required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data, error } = await adminClient.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { full_name }
    })
    if (error) throw error
    if (data.user) {
      const { error: profileError } = await adminClient.from('profiles').upsert({ id: data.user.id, email, full_name, role })
      if (profileError) throw profileError
    }
    return new Response(JSON.stringify({ success: true, user: { id: data.user?.id, email, full_name, role } }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unexpected server error' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
