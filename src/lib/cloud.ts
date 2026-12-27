import type { SupabaseClient } from "@supabase/supabase-js";
import { decode } from "./backup";
import { empty, type Ledger } from "./ledger";

export type Snapshot = { revision: number; data: Ledger };
export const table = "finance_ledgers";

export async function readCloud(
  client: SupabaseClient,
  id: string,
): Promise<Snapshot> {
  const { data, error } = await client
    .from(table)
    .select("revision,payload")
    .eq("user_id", id)
    .maybeSingle();
  if (error) throw error;
  return data
    ? { revision: data.revision, data: decode(JSON.stringify(data.payload)) }
    : { revision: 0, data: empty };
}

// A primeira gravação disputa a chave primária. As demais disputam a revisão.
export async function writeCloud(
  client: SupabaseClient,
  id: string,
  revision: number,
  payload: Ledger,
): Promise<Snapshot | null> {
  decode(JSON.stringify(payload));
  const query =
    revision === 0
      ? client.from(table).insert({ user_id: id, payload })
      : client
          .from(table)
          .update({ payload })
          .eq("user_id", id)
          .eq("revision", revision);
  const { data, error } = await query.select("revision").maybeSingle();
  if (error?.code === "23505") return null;
  if (error) throw error;
  return data ? { revision: data.revision, data: payload } : null;
}
