begin;

create table public.finance_ledgers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1,
  payload jsonb not null check (
    (payload @> '{"version":1}' and jsonb_typeof(payload->'entries') = 'array'
    and jsonb_typeof(payload->'limits') = 'object') is true
  )
);

alter table public.finance_ledgers enable row level security;
revoke all on public.finance_ledgers from public, anon, authenticated;
grant select, insert (user_id, payload), update (payload)
  on public.finance_ledgers to authenticated;

create policy read_own on public.finance_ledgers for select to authenticated
  using ((select auth.uid()) = user_id);
create policy insert_own on public.finance_ledgers for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy update_own on public.finance_ledgers for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.advance_finance_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  return new;
end;
$$;
revoke execute on function public.advance_finance_revision() from public, anon, authenticated;
create trigger advance_finance_revision before update on public.finance_ledgers
  for each row execute function public.advance_finance_revision();

alter publication supabase_realtime add table public.finance_ledgers;
commit;
