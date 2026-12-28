import {Wallet, ReceiptText} from "lucide-react";
import {money, type Row} from "@/lib/ledger";
import {monthlyPlan} from "@/lib/planning";

export function PlanSummary({list,addIncome}:{list:Row[];addIncome:()=>void}){
 const plan=monthlyPlan(list);
 return <div className="plan-cards">
 <section className="panel">
 <h2><Wallet size={18}/>Renda prevista</h2>
 <strong>{money(plan.income)}</strong>
 <div className="bar"><small>Salários</small><span>{money(plan.salary)}</span></div>
 <div className="bar"><small>Outras receitas</small><span>{money(plan.other)}</span></div>
 {plan.income>0?<small>Já recebido {money(plan.received)}</small>:<button className="positive text-left" onClick={addIncome}>+ Adicionar receita</button>}
 </section>
 <section className="panel">
 <h2><ReceiptText size={18}/>Despesas previstas</h2>
 <strong>{money(plan.expenses)}</strong>
 <div className="bar"><small>Fixas</small><span>{money(plan.fixed)}</span></div>
 <div className="bar"><small>Variáveis</small><span>{money(plan.variable)}</span></div>
 <small>{money(plan.expenses-plan.paid)} a pagar{plan.installments>0&&` · Parcelas incluídas no total de despesas (${money(plan.installments)})`}</small>
 </section>
 </div>
}
