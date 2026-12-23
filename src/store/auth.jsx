import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!supabase);
  const [recovery, setRecovery] = useState(false);
  const [prompt, setPrompt] = useState(null); // login pop-up: { reason, onDone }
  const [role, setRole] = useState(null); // 'admin' | 'staff' | 'customer' | null

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setReady(true); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (event === 'SIGNED_OUT') setRecovery(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !user) { setRole(null); return; }
    let live = true;
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle().then(({ data }) => { if (live) setRole(data?.role || 'customer'); });
    return () => { live = false; };
  }, [user?.id]);

  const signUp = useCallback(async ({ name, phone, email, address, password }) => {
    if (!supabase) throw new Error('Accounts are not configured yet.');
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { data: { full_name: name.trim(), phone: phone.trim(), address: address.trim() }, emailRedirectTo: window.location.origin + '/account' },
    });
    if (error) throw error;
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw new Error('User already registered');
    if (data.session) return { loggedIn: true };
    // The project asks for email confirmation, so there is no session yet. Try to log in straight away
    // (works when "Confirm email" is turned off in Supabase).
    const retry = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return { loggedIn: !retry.error };
  }, []);
  const signIn = useCallback(async (email, password) => {
    if (!supabase) throw new Error('Accounts are not configured yet.');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);
  const signOut = useCallback(async () => { if (supabase) await supabase.auth.signOut(); setUser(null); }, []);
  const resetPassword = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + '/account' });
    if (error) throw error;
  }, []);
  const updateProfile = useCallback(async ({ name, phone, address }) => {
    const { data, error } = await supabase.auth.updateUser({ data: { full_name: name.trim(), phone: phone.trim(), address: address.trim() } });
    if (error) throw error;
    setUser(data.user);
  }, []);
  const setNewPassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setRecovery(false);
  }, []);

  // reason: 'checkout' (required before sending an enquiry) | 'browse' (friendly nudge, can be dismissed) | 'login'
  const openAuth = useCallback((reason = 'login', onDone) => setPrompt((cur) => (reason === 'browse' && cur ? cur : { reason, onDone })), []);
  const closeAuth = useCallback(() => setPrompt((cur) => {
    if (cur?.reason === 'browse') { try { localStorage.setItem('kanz-auth-snooze', String(Date.now())); } catch { /* ignore */ } }
    return null;
  }), []);
  const finishAuth = useCallback(() => setPrompt((cur) => { if (cur?.onDone) setTimeout(cur.onDone, 0); return null; }), []);

  const value = useMemo(() => ({
    user, ready, recovery, prompt, role, isTeam: role === 'admin' || role === 'staff', openAuth, closeAuth, finishAuth, signUp, signIn, signOut, resetPassword, updateProfile, setNewPassword,
    name: user?.user_metadata?.full_name || '', phone: user?.user_metadata?.phone || '', address: user?.user_metadata?.address || '',
  }), [user, ready, recovery, prompt, role, openAuth, closeAuth, finishAuth, signUp, signIn, signOut, resetPassword, updateProfile, setNewPassword]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
