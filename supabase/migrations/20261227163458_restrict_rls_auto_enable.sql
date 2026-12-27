-- A função pertence ao gatilho de DDL ensure_rls. Clientes não precisam invocá-la.
-- Em instalações sem o gatilho padrão do Supabase, não há permissão a remover.
do $migration$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

    if has_function_privilege('anon', 'public.rls_auto_enable()', 'execute')
       or has_function_privilege('authenticated', 'public.rls_auto_enable()', 'execute') then
      raise exception 'Permissão de execução ainda ativa para clientes';
    end if;
  end if;
end;
$migration$;
