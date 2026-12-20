"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { useMontado } from "./client-only";
import { MarcaNavalha } from "./logo";

const SUPERFICIES = [
  { href: "/", rotulo: "Site", nota: "Posicionamento e planos" },
  { href: "/painel", rotulo: "Painel da barbearia", nota: "Operação e gestão" },
  { href: "/app", rotulo: "App do cliente", nota: "Agendamento e Clube" },
];

/**
 * Único elemento de chrome da demonstração: um botão fixo que troca de
 * superfície, alterna o tema e reinicia o estado. Fora da impressão.
 */
export function Switcher() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const montado = useMontado();
  const resetar = useDemo((s) => s.resetarDemo);
  const escuro = montado && resolvedTheme === "dark";
  // no app do cliente a barra de abas ocupa o rodapé
  const noApp = pathname.startsWith("/app");

  const ativo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger
        aria-label="Trocar de superfície da demonstração"
        className={cn(
          "demo-chrome fixed right-5 z-50 grid size-11 place-items-center rounded-sm",
          noApp ? "bottom-20" : "bottom-5",
          "bg-foreground text-background ring-1 ring-foreground/10 shadow-lg",
          "transition-transform hover:scale-105 focus-visible:outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        )}
      >
        <MarcaNavalha className="size-5" />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="top"
        sideOffset={10}
        className="demo-chrome w-72 rounded-sm p-0"
      >
        <div className="border-b px-4 py-3">
          <p className="text-sm font-medium">Demonstração</p>
          <p className="text-xs text-muted-foreground">
            Dados fictícios, estado em memória.
          </p>
        </div>

        <nav className="flex flex-col p-1.5">
          {SUPERFICIES.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              onClick={() => setAberto(false)}
              className={cn(
                "flex flex-col rounded-sm px-2.5 py-2 transition-colors",
                ativo(s.href)
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              <span className="text-sm font-medium">{s.rotulo}</span>
              <span className="text-xs text-muted-foreground">{s.nota}</span>
            </Link>
          ))}
        </nav>

        <div className="flex flex-col border-t p-1.5">
          <button
            type="button"
            onClick={() => setTheme(escuro ? "light" : "dark")}
            className="rounded-sm px-2.5 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            Tema {escuro ? "claro" : "escuro"}
          </button>
          <button
            type="button"
            onClick={() => {
              resetar();
              setAberto(false);
              toast.success("Demonstração reiniciada");
            }}
            className="rounded-sm px-2.5 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            Reiniciar demonstração
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
