"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  Crown,
  LayoutDashboard,
  Lightbulb,
  MessageCircle,
  Package,
  Receipt,
  Scissors,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { ClientOnly } from "@/components/navalha/client-only";
import { Switcher } from "@/components/navalha/switcher";
import { Logo, MarcaNavalha } from "@/components/navalha/logo";
import { useDemo } from "@/lib/demo/store";
import { planoPorId } from "@/lib/demo/pricing";

const GRUPOS = [
  {
    titulo: "Operação",
    itens: [
      { href: "/painel", rotulo: "Visão geral", Icone: LayoutDashboard, exato: true },
      { href: "/painel/agenda", rotulo: "Agenda", Icone: CalendarDays },
      { href: "/painel/pdv", rotulo: "PDV e comandas", Icone: Receipt },
      { href: "/painel/clientes", rotulo: "Clientes", Icone: Users },
    ],
  },
  {
    titulo: "Crescimento",
    itens: [
      { href: "/painel/clube", rotulo: "Clube de Assinaturas", Icone: Crown },
      { href: "/painel/inteligencia", rotulo: "Inteligência comercial", Icone: Lightbulb },
      { href: "/painel/ia", rotulo: "Atendimento no WhatsApp", Icone: MessageCircle },
    ],
  },
  {
    titulo: "Gestão",
    itens: [
      { href: "/painel/equipe", rotulo: "Equipe e comissões", Icone: Scissors },
      { href: "/painel/financeiro", rotulo: "Financeiro", Icone: BarChart3 },
      { href: "/painel/estoque", rotulo: "Estoque", Icone: Package },
    ],
  },
];

function NavLateral() {
  const pathname = usePathname();
  const barbearia = useDemo((s) => s.barbearia);
  const insights = useDemo((s) => s.insights);
  const aplicados = useDemo((s) => s.insightsAplicados);
  const plano = planoPorId(barbearia.plano);
  const pendentes = insights.filter((i) => !aplicados.includes(i.id)).length;

  const ativo = (href: string, exato?: boolean) =>
    exato ? pathname === href : pathname.startsWith(href);

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="gap-0 border-b border-sidebar-border px-4 pb-4 pt-5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <span className="hidden size-8 place-items-center rounded-sm bg-foreground text-background group-data-[collapsible=icon]:grid">
          <MarcaNavalha className="size-[18px]" />
        </span>
        <p className="text-sm font-medium leading-tight group-data-[collapsible=icon]:hidden">
          {barbearia.nome}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          {barbearia.unidade}
        </p>
      </SidebarHeader>

      <SidebarContent className="gap-6 px-2">
        {GRUPOS.map((grupo) => (
          <SidebarGroup key={grupo.titulo} className="p-0">
            <SidebarGroupLabel className="px-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
              {grupo.titulo}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {grupo.itens.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={ativo(item.href, "exato" in item ? item.exato : false)}
                      tooltip={item.rotulo}
                      className={cn(
                        "rounded-sm border-l-2 border-l-transparent px-2.5 font-normal",
                        "group-data-[collapsible=icon]:border-l-0",
                        "hover:text-[var(--sidebar-primary)]",
                        "data-[active=true]:border-l-[var(--sidebar-primary)]",
                        "data-[active=true]:font-medium",
                        "data-[active=true]:text-[var(--sidebar-primary)]",
                      )}
                    >
                      <Link href={item.href}>
                        <item.Icone />
                        <span>{item.rotulo}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.href === "/painel/inteligencia" && pendentes > 0 ? (
                      <SidebarMenuBadge className="text-muted-foreground">
                        {pendentes}
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-0 px-2 pb-4">
        <Separator className="mb-2 group-data-[collapsible=icon]:hidden" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={ativo("/painel/plano")}
              tooltip="Meu plano Navalha"
              className={cn(
                "h-auto rounded-sm border-l-2 border-l-transparent px-2.5 py-2",
                "group-data-[collapsible=icon]:border-l-0",
                "hover:text-[var(--sidebar-primary)]",
                "data-[active=true]:border-l-[var(--sidebar-primary)]",
                "data-[active=true]:text-[var(--sidebar-primary)]",
              )}
            >
              <Link href="/painel/plano">
                <CreditCard />
                <span className="flex flex-col items-start leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="text-sm">Meu plano Navalha</span>
                  <span className="text-xs text-muted-foreground">
                    Plano {plano.nome}
                  </span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function BarraDoDia() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
      <SidebarTrigger className="-ml-1.5 size-7" />
      <span className="text-xs text-muted-foreground first-letter:uppercase">
        {new Date().toLocaleDateString("pt-BR", {
          weekday: "long",
          day: "2-digit",
          month: "long",
        })}
      </span>
    </header>
  );
}

export default function PainelLayout({ children }: LayoutProps<"/painel">) {
  return (
    <>
      <ClientOnly
        fallback={
          <div className="flex flex-1 items-center justify-center p-10">
            <Logo sub="carregando a demonstração…" />
          </div>
        }
      >
        <SidebarProvider className="min-h-0 flex-1">
          <NavLateral />
          <SidebarInset className="min-w-0">
            <BarraDoDia />
            <div className="flex-1 overflow-x-hidden px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
      </ClientOnly>
      <Switcher />
    </>
  );
}
