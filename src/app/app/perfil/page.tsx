"use client";

import Link from "next/link";
import { useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useClienteAtual, useDemo } from "@/lib/demo/store";
import { initials, money, shortDate } from "@/lib/format";

export default function PerfilPage() {
  const { clientes, definirClienteAtual, planosClube, assinaturas } = useDemo();
  const cliente = useClienteAtual();
  const { resolvedTheme, setTheme } = useTheme();
  const [lembretes, setLembretes] = useState(true);
  const [promocoes, setPromocoes] = useState(false);

  const assinatura = assinaturas.find((a) => a.id === cliente.assinaturaId);
  const plano = planosClube.find((p) => p.id === assinatura?.planoClubeId);

  return (
    <div className="flex flex-col gap-5 p-4">
      <header className="flex items-center gap-3">
        <Avatar className="size-14">
          <AvatarFallback className="bg-brand/15 text-lg text-brand">
            {initials(cliente.nome)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl leading-tight">
            {cliente.nome}
          </h1>
          <p className="text-sm text-muted-foreground tabular">
            {cliente.telefone}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <Caixa rotulo="Visitas" valor={String(cliente.visitas)} />
        <Caixa
          rotulo="Cliente desde"
          valor={shortDate(new Date(cliente.clienteDesde))}
        />
        <Caixa
          rotulo="Já investiu"
          valor={money(cliente.totalGasto)}
        />
      </div>

      {plano ? (
        <div className="flex items-center justify-between rounded-md border border-brand/40 bg-brand/5 p-3">
          <span className="text-sm">Assinatura ativa</span>
          <Badge variant="outline" className="border-brand/40 text-brand">
            {plano.nome}
          </Badge>
        </div>
      ) : null}

      <section className="flex flex-col gap-3 rounded-md border p-4">
        <p className="flex items-center gap-2 text-sm font-medium"> Avisos
        </p>
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Lembrete de horário</Label>
            <p className="text-xs text-muted-foreground">
              WhatsApp 2 horas antes do corte
            </p>
          </div>
          <Switch checked={lembretes} onCheckedChange={setLembretes} />
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Promoções e horários vagos</Label>
            <p className="text-xs text-muted-foreground">
              Avisos de vaga de última hora com desconto
            </p>
          </div>
          <Switch checked={promocoes} onCheckedChange={setPromocoes} />
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-md border p-4">
        <p className="text-sm font-medium">Aparência</p>
        <div className="flex gap-2">
          <Button
            variant={resolvedTheme === "light" ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => setTheme("light")}
          > Claro
          </Button>
          <Button
            variant={resolvedTheme === "dark" ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => setTheme("dark")}
          > Escuro
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-md border border-dashed p-4">
        <p className="flex items-center gap-2 text-sm font-medium"> Controles da demonstração
        </p>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs">Ver o app como outro cliente</Label>
          <Select value={cliente.id} onValueChange={definirClienteAtual}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {[...clientes]
                .sort((a, b) => a.nome.localeCompare(b.nome))
                .map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                    {c.assinaturaId ? " · assinante" : ""}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/painel"> Abrir o painel da barbearia
          </Link>
        </Button>
      </section>

      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          onClick={() =>
            toast.info("Instalação do app", {
              description:
                "No celular: menu do navegador → Adicionar à tela de início.",
            })
          }
        > Instalar o Navalha no celular
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.success("Conversa aberta no WhatsApp da barbearia")
          }
        > Falar com a barbearia
        </Button>
        <Button variant="ghost" className="text-muted-foreground"> Sair
        </Button>
      </div>
    </div>
  );
}

function Caixa({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-md border p-3">
      <p className="text-[11px] text-muted-foreground">{rotulo}</p>
      <p className="text-sm font-semibold tabular">{valor}</p>
    </div>
  );
}
