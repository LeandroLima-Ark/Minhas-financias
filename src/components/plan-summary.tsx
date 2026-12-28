import {Wallet} from "lucide-react";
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
 </div>
}
