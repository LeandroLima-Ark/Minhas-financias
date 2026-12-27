// Teste de integração exclusivo para uma instância local descartável.
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { empty } from "../src/lib/ledger.ts";

const url = process.env.API_URL;
assert.equal(url, "http://127.0.0.1:54321");
const connect = () => createClient(url, process.env.PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const table = "finance_ledgers";
const anon = connect(), a = connect(), b = connect();
assert.ok((await anon.from(table).select()).error);
async function register(client) {
  const {data, error} = await client.auth.signUp({
    email: crypto.randomUUID() + "@example.com", password: crypto.randomUUID(),
  });
  assert.ifError(error);
  assert.ok(data.session);
  return data.user.id;
}
const user_id = await register(a);
await register(b);
const payload = {...empty, limits: {Moradia: 10000}};
const row = {user_id, payload};
assert.ok((await b.from(table).insert(row)).error);
assert.ifError((await a.from(table).insert(row)).error);
assert.equal((await a.from(table).insert(row)).error.code, "23505");
assert.deepEqual((await b.from(table).select()).data, []);
assert.deepEqual((await b.from(table).update({payload: empty}).eq("user_id",user_id).select()).data, []);
const update = () => a.from(table).update({payload: empty}).eq("user_id",user_id)
  .eq("revision",1).select("revision");
assert.deepEqual((await update()).data, [{revision:2}]);
assert.deepEqual((await update()).data, []);
assert.ok((await a.from(table).delete().eq("user_id",user_id)).error);
console.log("OK: acesso anônimo, isolamento, permissões e conflitos de versão.");
