import { InstallApp } from "@/components/install-app";
import { Backup } from "@/components/backup";
import { Account } from "@/components/access";
import { UserRound, Smartphone } from "lucide-react";

export const metadata = { title: "Ajustes" };

export default function Settings() {
  return (
    <>
      <h1 className="mb-5">Ajustes</h1>
      <div className="settings">
        <div className="grid gap-4 content-start">
          <section className="panel grid gap-4">
            <h2>
              <UserRound size={20} />
              Minha conta
            </h2>
            <Account />
          </section>
          <section className="panel grid gap-4">
            <h2>
              <Smartphone size={20} />
              Aplicativo
            </h2>
            <InstallApp />
            <p className="installed">Aplicativo instalado neste dispositivo.</p>
          </section>
        </div>
        <Backup />
      </div>
    </>
  );
}
