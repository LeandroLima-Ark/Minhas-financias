import { InstallApp } from "@/components/install-app";
import {Backup} from "@/components/backup";
import { Account } from "@/components/access";

export const metadata = { title: "Configurações" };

export default function Settings() {
  return <>
    <h1 className="page-title">Configurações</h1>
    <div className="space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-5">
      <Account />
      <InstallApp />
      <p className="installed">Aplicativo instalado neste dispositivo.</p>
    </div><Backup/>
  </>;
}

