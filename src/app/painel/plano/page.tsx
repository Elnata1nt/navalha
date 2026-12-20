"use client";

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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import {
  ADDONS,
  MODALIDADE_PERFORMANCE,
  PLANOS,
  planoPorId,
} from "@/lib/demo/pricing";
import { custoNavalhaDoMes } from "@/lib/demo/metrics";
import { TituloPagina } from "@/components/navalha/kpi";
import { money, percent } from "@/lib/format";
import type { AddonId } from "@/lib/demo/types";

export default function PlanoPage() {
  const {
    barbearia,
    vendas,
    assinaturas,
    planosClube,
    trocarPlano,
    alternarAddon,
  } = useDemo();

  const atual = planoPorId(barbearia.plano);
  const custo = custoNavalhaDoMes(barbearia, vendas, assinaturas, planosClube);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <TituloPagina
        titulo="Meu plano Navalha"
        descricao="O que você paga, o que está incluso e quanto isso pesa no faturamento da casa."
      />

      <div className="grid gap-3 md:grid-cols-3">
        {PLANOS.map((p) => {
          const ativo = p.id === barbearia.plano;
          return (
            <div
              key={p.id}
              className={cn(
                "flex flex-col gap-4 rounded-md border bg-card p-5",
                ativo && "border-brand ring-1 ring-brand/30",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-2xl">{p.nome}</p>
                  <p className="text-xs text-muted-foreground">{p.promessa}</p>
                </div>
                {ativo ? (
                  <Badge className="bg-brand text-primary-foreground">
                    Plano atual
                  </Badge>
                ) : p.destaque ? (
                  <Badge variant="outline">Mais contratado</Badge>
                ) : null}
              </div>

              <p className="text-3xl font-semibold tabular">
                {money(p.preco)}
                <span className="text-sm font-normal text-muted-foreground">
                  /mês {p.id === "rede" ? "por unidade" : ""}
                </span>
              </p>

              <p className="text-sm text-muted-foreground">
                {p.beneficioEconomico}
              </p>

              <ul className="flex flex-1 flex-col gap-1.5 text-sm">
                {p.recursos.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span>{r}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={ativo ? "outline" : "default"}
                disabled={ativo}
                onClick={() => {
                  trocarPlano(p.id);
                  toast.success(`Plano alterado para ${p.nome}`, {
                    description: p.beneficioEconomico,
                  });
                }}
              >
                {ativo ? "Plano ativo" : `Mudar para ${p.nome}`}
              </Button>
            </div>
          );
        })}
      </div>

      <Card className="border-dashed">
        <CardHeader className="flex-row items-start gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">
              {MODALIDADE_PERFORMANCE.nome} — sem mensalidade
            </CardTitle>
            <CardDescription>
              {MODALIDADE_PERFORMANCE.descricao}{" "}
              {MODALIDADE_PERFORMANCE.condicao}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Add-ons</CardTitle>
            <CardDescription>
              Contratados por uso. Ligue e desligue quando quiser.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {ADDONS.map((a) => {
              const incluso = a.incluidoEm?.includes(barbearia.plano);
              const ativo = barbearia.addons.includes(a.id) || incluso;
              const alternavel = a.id !== "antecipacao" && !incluso;
              return (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-4 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{a.nome}</p>
                      <Badge variant="outline" className="text-[10px]">
                        Pilar {a.pilar === 3 ? "ticket" : "escala"}
                      </Badge>
                      {incluso ? (
                        <Badge
                          variant="outline"
                          className="border-[var(--good)]/40 bg-[var(--good)]/10 text-[10px] text-[var(--good)]"
                        >
                          Incluso no {atual.nome}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.descricao}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm tabular">
                      {a.preco ? money(a.preco) : "—"}
                      <span className="text-xs text-muted-foreground">
                        {a.unidade}
                      </span>
                    </span>
                    {alternavel ? (
                      <Switch
                        checked={ativo}
                        onCheckedChange={() => {
                          alternarAddon(a.id as AddonId);
                          toast.success(
                            ativo
                              ? `${a.nome} desligado`
                              : `${a.nome} ativado`,
                          );
                        }}
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">
              Custo Total do Navalha
            </CardTitle>
            <CardDescription>
              Mensalidade, taxas e add-ons somados — o número que importa.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-3xl font-semibold tabular">
              {money(custo.custoTotal)}
              <span className="text-sm font-normal text-muted-foreground">
                /mês
              </span>
            </p>

            <div className="flex flex-col gap-2 text-sm">
              <Linha rotulo={`Plano ${atual.nome}`} valor={custo.mensalidade} />
              <Linha rotulo="Taxas de pagamento" valor={custo.taxasPagamento} />
              <Linha rotulo="Percentual do Clube" valor={custo.taxaClube} />
              {custo.custoIa ? (
                <Linha rotulo="Agente de IA" valor={custo.custoIa} />
              ) : null}
              {custo.custoWhiteLabel ? (
                <Linha rotulo="White-label" valor={custo.custoWhiteLabel} />
              ) : null}
            </div>

            <Separator />

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Faturamento do período
              </span>
              <span className="tabular">{money(custo.faturamentoMes)}</span>
            </div>
            <div className="flex justify-between text-sm font-medium">
              <span>Peso sobre o faturamento</span>
              <span className="tabular">
                {percent(custo.pesoSobreFaturamento, 1)}
              </span>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              <span>
                O risco de uma plataforma assim é cobrar várias vezes pela
                mesma operação. Por isso o custo aparece somado, e não
                espalhado em cinco faturas.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="tabular">{money(valor)}</span>
    </div>
  );
}
