"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDemo } from "@/lib/demo/store";
import { mapaOciosidade, statusDoCliente, taxaDeFalta } from "@/lib/demo/metrics";
import { InsightCard } from "@/components/navalha/insight-card";
import { Kpi, SecaoTitulo, TituloPagina } from "@/components/navalha/kpi";
import { initials, money, percent, relativeDays } from "@/lib/format";

export default function InteligenciaPage() {
  const { insights, insightsAplicados, agendamentos, barbearia, barbeiros, clientes } =
    useDemo();
  const [recuperados, setRecuperados] = useState<string[]>([]);

  const mapa = useMemo(
    () => mapaOciosidade(agendamentos, barbearia, barbeiros, 4),
    [agendamentos, barbearia, barbeiros],
  );
  const faltas = taxaDeFalta(agendamentos, 30);

  const emJogo = insights
    .filter((i) => !insightsAplicados.includes(i.id))
    .reduce((s, i) => s + i.impactoMensal, 0);

  const atrasados = clientes
    .filter((c) => {
      const s = statusDoCliente(c);
      return s === "em-risco" || s === "inativo";
    })
    .sort((a, b) => b.totalGasto - a.totalGasto)
    .slice(0, 12);

  const hoje = new Date();
  const horas = mapa[0]?.horas.map((h) => h.hora) ?? [];
  const valores = mapa.flatMap((l) => l.horas.map((c) => c.ocupacao));
  const minOc = Math.min(...valores);
  const maxOc = Math.max(...valores);
  // a rampa se espalha sobre a faixa observada: senão tudo vira o mesmo azul
  const intensidade = (v: number) =>
    maxOc === minOc ? 50 : Math.round(8 + ((v - minOc) / (maxOc - minOc)) * 92);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <TituloPagina
        titulo="Inteligência comercial"
        descricao="O Navalha lê a sua própria operação e aponta onde tem dinheiro parado. Organizar a barbearia é o começo; aqui ela ganha mais."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Em jogo por mês"
          valor={money(emJogo)}
          apoio="soma das oportunidades abertas"
        />
        <Kpi
          rotulo="Oportunidades abertas"
          valor={String(insights.length - insightsAplicados.length)}
          apoio={`${insightsAplicados.length} já ativadas`}
        />
        <Kpi
          rotulo="Taxa de falta (30d)"
          valor={percent(faltas.percent, 1)}
          variacao={faltas.percent - 4}
          sentidoBom="baixo"
          apoio={`${faltas.faltas} de ${faltas.total} horários`}
        />
        <Kpi
          rotulo="Clientes atrasados"
          valor={String(
            clientes.filter((c) => {
              const s = statusDoCliente(c);
              return s === "em-risco" || s === "inativo";
            }).length,
          )}
          apoio="passaram do próprio ritmo"
        />
      </div>

      <section className="flex flex-col gap-3">
        <SecaoTitulo
          titulo="O que fazer agora"
          descricao="Cada cartão vira uma ação concreta dentro do sistema."
        />
        <div className="grid gap-3 lg:grid-cols-2">
          {insights.map((i) => (
            <InsightCard key={i.id} insight={i} />
          ))}
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Onde a agenda fica vazia</CardTitle>
          <CardDescription>
            Ocupação média por dia e hora nas últimas 4 semanas. Quanto mais
            claro, mais cadeira parada.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[620px]">
            <div
              className="grid gap-1 text-[11px] text-muted-foreground"
              style={{
                gridTemplateColumns: `44px repeat(${horas.length}, minmax(0,1fr))`,
              }}
            >
              <div />
              {horas.map((h) => (
                <div key={h} className="text-center tabular">
                  {h}h
                </div>
              ))}
              {mapa.map((linha) => (
                <div key={linha.dia} className="contents">
                  <div className="flex items-center">{linha.dia}</div>
                  {linha.horas.map((c) => (
                    <Tooltip key={c.hora}>
                      <TooltipTrigger asChild>
                        <div
                          className="h-8 rounded-sm border border-background"
                          style={{
                            background: `color-mix(in srgb, var(--chart-1) ${intensidade(
                              c.ocupacao,
                            )}%, var(--muted))`,
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        {linha.dia} às {c.hora}h ·{" "}
                        {percent(c.ocupacao * 100, 0)} de ocupação
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <span>Vazio</span>
              <div className="h-2 w-32 rounded-full bg-[linear-gradient(to_right,var(--muted),var(--chart-1))]" />
              <span>Cheio</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Clientes para recuperar</CardTitle>
            <CardDescription>
              Ordenados pelo quanto já gastaram na barbearia.
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              setRecuperados(atrasados.map((c) => c.id));
              toast.success(
                `Campanha disparada para ${atrasados.length} clientes`,
                {
                  description:
                    "Mensagem personalizada com o tempo de ausência de cada um.",
                },
              );
            }}
          > Disparar recuperação
          </Button>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2">
          {atrasados.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-lg border p-3">
              <Avatar className="size-8">
                <AvatarFallback className="text-[11px]">
                  {initials(c.nome)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{c.nome}</p>
                <p className="text-xs text-muted-foreground">
                  {c.ultimaVisita
                    ? relativeDays(hoje, new Date(c.ultimaVisita))
                    : "nunca veio"}{" "}
                  · já gastou {money(c.totalGasto)}
                </p>
              </div>
              <Button
                size="sm"
                variant={recuperados.includes(c.id) ? "outline" : "secondary"}
                disabled={recuperados.includes(c.id)}
                onClick={() => {
                  setRecuperados((r) => [...r, c.id]);
                  toast.success(`Mensagem enviada para ${c.nome}`);
                }}
              >
                {recuperados.includes(c.id) ? "Enviado" : "Chamar"}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
