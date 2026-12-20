"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { resumoIa } from "@/lib/demo/metrics";
import { ADDONS } from "@/lib/demo/pricing";
import { Kpi } from "@/components/navalha/kpi";
import { hhmm, money, percent } from "@/lib/format";
import type { ConversaIA } from "@/lib/demo/types";

const DESFECHO: Record<ConversaIA["desfecho"], { rotulo: string; classe: string }> = {
  agendou: { rotulo: "Agendou", classe: "border-foreground/25 text-foreground" },
  remarcou: { rotulo: "Remarcou", classe: "text-muted-foreground" },
  informou: { rotulo: "Informou", classe: "text-muted-foreground" },
  escalou: {
    rotulo: "Passou para humano",
    classe: "border-[var(--warning)]/35 text-[var(--warning)]",
  },
};

const CONVERSAS_NO_MES = 412;
const FRANQUIA = 500;

export default function IaPage() {
  const { conversasIa, agendamentos, barbearia, alternarAddon } = useDemo();
  const [selecionada, setSelecionada] = useState<ConversaIA>(conversasIa[0]);

  const ativo = barbearia.addons.includes("ia-whatsapp");
  const addon = ADDONS.find((a) => a.id === "ia-whatsapp")!;
  const resumo = resumoIa(agendamentos, CONVERSAS_NO_MES, 30);
  const excedente = Math.max(0, CONVERSAS_NO_MES - FRANQUIA);
  const custoMes = addon.preco + excedente * 0.12;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl"> Agente de IA no WhatsApp
          </h1>
          <p className="text-sm text-muted-foreground">
            Atende, agenda e remarca sozinho. A recepção só entra quando
            precisa de gente.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <div className="text-right">
            <p className="text-sm font-medium">
              {ativo ? "Agente ligado" : "Agente desligado"}
            </p>
            <p className="text-xs text-muted-foreground">
              {money(addon.preco)}/mês · {FRANQUIA} conversas inclusas
            </p>
          </div>
          <Switch
            checked={ativo}
            onCheckedChange={() => {
              alternarAddon("ia-whatsapp");
              toast.success(
                ativo ? "Agente desligado" : "Agente ligado no WhatsApp",
              );
            }}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Conversas no mês"
          valor={String(CONVERSAS_NO_MES)}
          apoio={`franquia de ${FRANQUIA}`}
        />
        <Kpi
          rotulo="Agendamentos gerados"
          valor={String(resumo.agendamentos)}
          apoio={`${percent(resumo.conversao, 0)} de tudo que entrou`}
        />
        <Kpi
          rotulo="Receita originada"
          valor={money(resumo.receita)}
          apoio="serviços marcados pelo agente"
        />
        <Kpi
          rotulo="Tempo de recepção poupado"
          valor={`${resumo.horasPoupadas.toFixed(0)}h`}
          apoio="4 min por conversa resolvida"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Conversas de hoje</CardTitle>
            <CardDescription>
              Tudo que o agente resolveu sem passar pela recepção.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-[260px_1fr]">
            <ul className="flex flex-col gap-1.5">
              {conversasIa.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => setSelecionada(c)}
                    className={cn(
                      "w-full rounded-lg border p-2.5 text-left transition-colors hover:bg-accent",
                      selecionada.id === c.id && "border-primary bg-accent",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {c.cliente}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground tabular">
                        {hhmm(new Date(c.horario))}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("mt-1.5 rounded-sm font-normal", DESFECHO[c.desfecho].classe)}
                    >
                      {DESFECHO[c.desfecho].rotulo}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 rounded-md border bg-muted/30 p-4">
              <p className="text-xs text-muted-foreground">
                {selecionada.resumo}
              </p>
              <Separator />
              <div className="flex flex-col gap-2">
                {selecionada.mensagens.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      "max-w-[85%] rounded-md px-3 py-2 text-sm",
                      m.de === "ia"
                        ? "self-end rounded-br-none bg-accent"
                        : "self-start rounded-bl-none border bg-card",
                    )}
                  >
                    {m.texto}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Consumo e custo</CardTitle>
            <CardDescription>
              Pacote mensal com cobrança só pelo excedente.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Conversas usadas</span>
                <span className="font-medium tabular">
                  {CONVERSAS_NO_MES}/{FRANQUIA}
                </span>
              </div>
              <Progress value={(CONVERSAS_NO_MES / FRANQUIA) * 100} />
            </div>

            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pacote mensal</span>
                <span className="tabular">{money(addon.preco)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Excedente ({excedente} × R$ 0,12)
                </span>
                <span className="tabular">{money(excedente * 0.12)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Custo do add-on</span>
                <span className="tabular">{money(custoMes)}</span>
              </div>
              <div className="flex justify-between">
                <span>Receita que ele originou</span>
                <span className="tabular">{money(resumo.receita)}</span>
              </div>
            </div>

            <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              Cada R$ 1,00 gasto no agente voltou como{" "}
              <strong className="text-foreground tabular">
                {money(resumo.receita / custoMes)}
              </strong>{" "}
              em serviços agendados neste mês.
            </div>

            <Button variant="outline" asChild>
              <a href="/painel/plano">Ver plano e add-ons</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
