import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/navalha/logo";
import { Switcher } from "@/components/navalha/switcher";

const LINKS = [
  { href: "/planos", rotulo: "Planos" },
  { href: "/calculadora", rotulo: "Calculadora" },
];

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:gap-8 sm:px-6">
          <Link href="/" aria-label="Navalha, início">
            <Logo />
          </Link>
          <nav className="ml-auto flex items-center gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="hidden rounded-sm px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
              >
                {l.rotulo}
              </Link>
            ))}
            <Button asChild size="lg" className="sm:ml-3">
              <Link href="/painel">
                <span className="hidden sm:inline">Ver a demonstração</span>
                <span className="sm:hidden">Demonstração</span>
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-14 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo sub="gestão e receita para barbearias" />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Protótipo de usabilidade. Todos os dados, valores e indicadores
              são fictícios e servem para demonstrar o modelo do sistema.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm sm:gap-12">
            <div className="flex flex-col gap-3">
              <span className="font-medium">Produto</span>
              <Link href="/planos" className="text-muted-foreground transition-colors hover:text-foreground">
                Planos e add-ons
              </Link>
              <Link href="/calculadora" className="text-muted-foreground transition-colors hover:text-foreground">
                Custo Total do Navalha
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-medium">Demonstração</span>
              <Link href="/painel" className="text-muted-foreground transition-colors hover:text-foreground">
                Painel da barbearia
              </Link>
              <Link href="/app" className="text-muted-foreground transition-colors hover:text-foreground">
                App do cliente
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <Switcher />
    </>
  );
}
