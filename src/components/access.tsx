"use client";

import {
  Fragment,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useAuth, useSupabase } from "@/lib/supabase";
import { Brand } from "./header";
import { GoogleIcon } from "./icons";

type ProviderSettings = { url: string; key: string } | undefined;

export function Access({
  children,
  google,
}: {
  children: ReactNode;
  google: ProviderSettings;
}) {
  const { configured, user } = useAuth();
  if (!configured || user)
    return <Fragment key={user?.id ?? "local"}>{children}</Fragment>;
  if (user === undefined)
    return (
      <p role="status" className="m-auto">
        Carregando…
      </p>
    );
  return <Login google={google} />;
}

function Login({ google }: { google: ProviderSettings }) {
  const client = useSupabase();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!google) return;
    const controller = new AbortController();
    async function checkProvider({ url, key }: NonNullable<ProviderSettings>) {
      try {
        const response = await fetch(new URL("/auth/v1/settings", url), {
          headers: { apikey: key },
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.ok) {
          const settings = await response.json();
          setEnabled(settings.external?.google === true);
        }
      } catch {
        // Uma falha na consulta não deve bloquear o login por e-mail.
      }
    }
    void checkProvider(google);
    return () => controller.abort();
  }, [google]);

  async function enter(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const redirectTo = window.location.origin + "/";
      if (event) {
        const email = String(
          new FormData(event.currentTarget).get("email"),
        ).trim();
        const { error } = await client.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        setMessage("Abra o link enviado ao seu e-mail neste navegador.");
      } else {
        const { error } = await client.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo, queryParams: { prompt: "select_account" } },
        });
        if (error) throw error;
      }
    } catch {
      setMessage(
        "Não foi possível entrar. Verifique a conexão ou tente novamente mais tarde.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="m-auto w-full max-w-md p-5">
      <form
        onSubmit={enter}
        className="grid gap-5 rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6"
      >
        <Brand />
        <h1 className="text-2xl font-bold">Entrar</h1>
        <p>
          Use o mesmo e-mail em todos os dispositivos para sincronizar suas
          finanças.
        </p>
        {enabled && (
          <button
            type="button"
            className="action bg-white!"
            disabled={busy}
            onClick={() => enter()}
          >
            <GoogleIcon /> Continuar com o Google
          </button>
        )}
        <label>
          E-mail
          <input
            className="mt-2 block min-h-12 w-full rounded-xl border border-[var(--line)] px-3"
            type="email"
            name="email"
            autoComplete="email"
            required
          />
        </label>
        <button className="action" disabled={busy}>
          Enviar link de acesso
        </button>
        <p role="status">{message}</p>
      </form>
    </main>
  );
}

export function Account() {
  const { client, user } = useAuth();
  const [error, setError] = useState("");
  if (!client || !user)
    return <p>Perfil local · Dados salvos neste navegador</p>;
  return (
    <section>
      <p className="break-all">{user.email}</p>
      <button
        className="min-h-11 underline"
        onClick={async () => {
          const { error } = await client.auth.signOut({ scope: "local" });
          if (error) setError("Falha ao sair da conta.");
        }}
      >
        Sair deste aparelho
      </button>
      <p role="alert">{error}</p>
    </section>
  );
}
