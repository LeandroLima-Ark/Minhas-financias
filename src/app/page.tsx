import Link from "next/link";

export default function Home() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold tracking-tight">Resumo mensal</h1>
      <section className="rounded-3xl border border-slate-700 bg-linear-to-br from-teal-950 to-slate-900 p-6 sm:p-8">
        <h2 className="text-sm text-teal-100">Saldo do mês</h2>
        <p className="mt-2 text-4xl font-semibold tracking-tight">R$ 0,00</p>
        <dl className="mt-7 grid grid-cols-2 gap-3 border-t border-white/15 pt-5">
          <div>
            <dt className="text-sm text-emerald-300">Receitas</dt>
            <dd className="mt-1 text-xl font-medium">R$ 0,00</dd>
          </div>
          <div>
            <dt className="text-sm text-rose-300">Despesas</dt>
            <dd className="mt-1 text-xl font-medium">R$ 0,00</dd>
          </div>
        </dl>
      </section>
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Movimentações</h2>
        <p className="mt-3 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-8 text-center text-slate-300">
          Nenhuma movimentação neste mês.
        </p>
      </section>
      <Link href="/configuracoes" className="action mt-6">Configurações e instalação</Link>
    </>
  );
}
