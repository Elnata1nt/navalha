"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ClientOnly } from "@/components/navalha/client-only";
import { Switcher } from "@/components/navalha/switcher";
import { Logo } from "@/components/navalha/logo";
import { BannerInstalar, RegistrarServiceWorker } from "@/components/navalha/pwa";

const ABAS = [
  { href: "/app", rotulo: "Início", exato: true },
  { href: "/app/agendar", rotulo: "Agendar" },
  { href: "/app/assinatura", rotulo: "Clube" },
  { href: "/app/historico", rotulo: "Histórico" },
  { href: "/app/perfil", rotulo: "Conta" },
];

function BarraInferior() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="grid grid-cols-5">
        {ABAS.map(({ href, rotulo, exato }) => {
          const ativo = exato ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1.5 py-3 text-[11px] transition-colors",
                  ativo
                    ? "font-medium text-foreground"
                    : "text-muted-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-5 transition-colors",
                    ativo ? "bg-foreground" : "bg-transparent",
                  )}
                />
                {rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function AppClienteLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <RegistrarServiceWorker />
      <ClientOnly
        fallback={
          <div className="flex flex-1 items-center justify-center p-10">
            <Logo sub="abrindo o app…" />
          </div>
        }
      >
        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col border-x bg-background">
          <main className="flex-1 pb-6">{children}</main>
          <BannerInstalar />
          <BarraInferior />
        </div>
      </ClientOnly>
      <Switcher />
    </>
  );
}
