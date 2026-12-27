"use client";

import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Connection = { configured: boolean; client: SupabaseClient | null; user?: User | null };
const Auth = createContext<Connection>({ configured: false, client: null });

export function SupabaseProvider({ url, publishableKey, children }: {
  url?: string; publishableKey?: string; children: ReactNode;
}) {
  const configured = Boolean(url && publishableKey);
  const [client] = useState(() => url && publishableKey && typeof window !== "undefined"
    ? createClient(url, publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null);
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, [client]);
  return <Auth.Provider value={{ configured, client, user }}>{children}</Auth.Provider>;
}

export function useAuth() {
  return useContext(Auth);
}

export function useSupabase() {
  const { client } = useAuth();
  if (!client) throw new Error("Supabase não configurado.");
  return client;
}
