"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Kpi, SecaoTitulo, TituloPagina } from "@/components/navalha/kpi";
import { GraficoBarras } from "@/components/navalha/charts";
import { AgendamentoItem } from "@/components/navalha/agendamento-item";
import { InsightCard } from "@/components/navalha/insight-card";
import { ORIGEM_ROTULO } from "@/components/navalha/badges";
import { useDemo } from "@/lib/demo/store";
import {
  agendamentosDoDia,
  origemDosAgendamentos,
  resumoClube,
  resumoDoDia,
  serieFaturamento,
} from "@/lib/demo/metrics";
import { money, percent } from "@/lib/format";

export default function VisaoGeral() {
  const {
    agendamentos,
    vendas,
    barbeiros,
    barbearia,
    servicos,
    assinaturas,
    planosClube,
    clientes,
    insights,
    insightsAplicados,
  } = useDemo();

  const hoje = useMemo(() => new Date(), []);

  const resumo = resumoDoDia(agendamentos, vendas, barbeiros, barbearia, servicos, hoje);
  const serie = serieFaturamento(vendas, 14);
  const mediaAnterior =
    serie.slice(0, 13).reduce((s, p) => s + p.total, 0) / 13 || 1;
  const variacao = ((resumo.faturamento - mediaAnterior) / mediaAnterior) * 100;

  const clube = resumoClube(assinaturas, planosClube, clientes);
  const origem = origemDosAgendamentos(agendamentos, 30);

  const proximos = agendamentosDoDia(agendamentos, hoje)
    .filter(
      (a) =>
        new Date(a.fim) >= hoje &&
        a.status !== "cancelado" &&
        a.status !== "falta",
    )
    .slice(0, 5);

  const destaques = insights
    .filter((i) => !insightsAplicados.includes(i.id))
    .sort((a, b) => b.impactoMensal - a.impactoMensal)
    .slice(0, 2);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <TituloPagina
        titulo="Boa, Vitor."
        descricao={`${resumo.atendimentos} atendimentos na agenda de hoje · ${resumo.horasVagas.toFixed(1)}h ainda livres`}
        acao={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/painel/agenda">Novo agendamento</Link>
            </Button>
            <Button asChild>
              <Link href="/painel/pdv">Abrir comanda</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Faturamento de hoje"
          valor={money(resumo.faturamento)}
          variacao={variacao}
          apoio="vs. média de 13 dias"
        />
        <Kpi
          rotulo="Atendidos / agendados"
          valor={`${resumo.atendidos}/${resumo.atendimentos}`}
          apoio={`${resumo.faltas} falta, ${resumo.cancelados} cancelado`}
        />
        <Kpi
          rotulo="Ticket médio do dia"
          valor={money(resumo.ticketMedio)}
          apoio={`${resumo.viaAssinatura} via Clube`}
        />
        <Kpi
          rotulo="Ocupação da agenda"
          valor={percent(resumo.ocupacaoPercent, 0)}
          apoio={`${resumo.horasVagas.toFixed(1)}h ociosas`}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Faturamento dos últimos 14 dias</CardTitle>
              <CardDescription>
                Total das comandas fechadas por dia, incluindo produtos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GraficoBarras
                dados={serie.map((p) => ({ dia: p.rotulo, total: p.total }))}
                chaveX="dia"
                chaveY="total"
                rotulo="Faturamento"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle>A seguir na agenda</CardTitle>
                <CardDescription>
                  Próximos horários de todos os barbeiros.
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/painel/agenda">Ver agenda</Link>
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {proximos.length ? (
                proximos.map((a) => (
                  <AgendamentoItem key={a.id} agendamento={a} />
                ))
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nada mais marcado para hoje. Boa hora para uma campanha de
                  última hora.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-4">
            <SecaoTitulo
              titulo="O Navalha sugere"
              descricao="Oportunidades achadas nos seus próprios dados."
              acao={
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/painel/inteligencia">Todas</Link>
                </Button>
              }
            />
            {destaques.length ? (
              destaques.map((i) => (
                <InsightCard key={i.id} insight={i} compacto />
              ))
            ) : (
              <p className="rounded-sm border border-dashed p-8 text-center text-sm text-muted-foreground">
                Tudo que o Navalha sugeriu já foi ativado.
              </p>
            )}
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Clube de Assinaturas</CardTitle>
              <CardDescription>
                Receita que entra no dia 5, independente de movimento.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div>
                <p className="text-[26px] font-medium leading-none tabular">
                  {money(clube.mrr)}
                  <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                    /mês
                  </span>
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {clube.ativas} assinantes ativos ·{" "}
                  {percent(clube.penetracao, 0)} da base
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    Fiéis que ainda não assinam
                  </span>
                  <span className="tabular">{clube.elegiveis.length}</span>
                </div>
                <Progress
                  value={
                    (clube.ativas / (clube.ativas + clube.elegiveis.length)) * 100
                  }
                />
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/painel/clube">Gerir o Clube</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>De onde vêm os agendamentos</CardTitle>
              <CardDescription>Últimos 30 dias</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {[...origem.mapa.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([chave, qtd]) => {
                  const share = (qtd / origem.total) * 100;
                  return (
                    <div key={chave} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>{ORIGEM_ROTULO[chave]}</span>
                        <span className="text-xs text-muted-foreground tabular">
                          {qtd} · {percent(share, 0)}
                        </span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-[var(--chart-1)]"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
