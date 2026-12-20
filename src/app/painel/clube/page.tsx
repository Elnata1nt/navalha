"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { resumoClube, serieClube } from "@/lib/demo/metrics";
import { TAKE_CLUBE } from "@/lib/demo/pricing";
import { GraficoBarras } from "@/components/navalha/charts";
import { Kpi, SecaoTitulo, TituloPagina } from "@/components/navalha/kpi";
import { Paginacao, usePaginacao } from "@/components/navalha/paginacao";
import { initials, money, percent, shortDate } from "@/lib/format";
import { useAgora } from "@/components/navalha/client-only";

export default function ClubePage() {
  const agora = useAgora();
  const { assinaturas, planosClube, clientes, vendas, assinarClube } = useDemo();
  const [convidados, setConvidados] = useState<string[]>([]);

  const clube = resumoClube(assinaturas, planosClube, clientes);
  const serie = useMemo(
    () => serieClube(assinaturas, planosClube, 12),
    [assinaturas, planosClube],
  );
  const mesAnterior = serie[serie.length - 2]?.mrr ?? 0;
  const variacao = mesAnterior
    ? ((clube.mrr - mesAnterior) / mesAnterior) * 100
    : 0;

  const faturamento30 = vendas
    .filter((v) => agora - new Date(v.data).getTime() < 30 * 86_400_000)
    .reduce((s, v) => s + v.total, 0);
  const pesoDoClube = (clube.mrr / (faturamento30 + clube.mrr)) * 100;

  const nomeCliente = (id: string) =>
    clientes.find((c) => c.id === id)?.nome ?? "—";

  const vigentes = useMemo(
    () => assinaturas.filter((a) => a.status !== "cancelada"),
    [assinaturas],
  );
  const pagAssinantes = usePaginacao(vigentes, 10);
  const pagElegiveis = usePaginacao(clube.elegiveis, 8);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <TituloPagina
        titulo="Clube de Assinaturas"
        descricao="A receita que entra todo mês mesmo em semana fraca — e a parte da barbearia que não depende de movimento."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Receita recorrente (MRR)"
          valor={money(clube.mrr)}
          variacao={variacao}
          apoio="vs. mês anterior"
        />
        <Kpi
          rotulo="Assinantes ativos"
          valor={String(clube.ativas)}
          apoio={`${percent(clube.penetracao, 0)} da base`}
        />
        <Kpi
          rotulo="Ticket médio do Clube"
          valor={money(clube.ticketMedio)}
          apoio={`${clube.inadimplentes} inadimplente(s)`}
        />
        <Kpi
          rotulo="Peso no faturamento"
          valor={percent(pesoDoClube, 1)}
          apoio="do total dos últimos 30 dias"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Evolução da receita recorrente</CardTitle>
            <CardDescription>
              MRR do Clube nos últimos 12 meses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoBarras
              dados={serie.map((p) => ({ mes: p.rotulo, mrr: p.mrr }))}
              chaveX="mes"
              chaveY="mrr"
              rotulo="MRR do Clube"
              altura={240}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              O que o Navalha cobra aqui
            </CardTitle>
            <CardDescription>
              Transparência da cobrança sobre o Clube.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Assinaturas recebidas na plataforma
              </span>
              <span className="tabular font-medium">{money(clube.mrr)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Percentual Navalha ({percent(TAKE_CLUBE * 100, 0)})
              </span>
              <span className="tabular font-medium text-brand">
                − {money(clube.taxaNavalha)}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-medium">
              <span>Fica com a barbearia</span>
              <span className="tabular">
                {money(clube.mrr - clube.taxaNavalha)}
              </span>
            </div>
            <div className="flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              <span>
                O percentual incide só sobre assinaturas geridas e recebidas
                pelo Navalha. Cobrança feita fora da plataforma não entra na
                conta.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <SecaoTitulo
          titulo="Planos do Clube"
          descricao="Quanto cada faixa traz de receita previsível."
        />
        <div className="grid gap-3 md:grid-cols-3">
          {clube.porPlano.map(({ plano, assinantes, mrr }) => (
            <div
              key={plano.id}
              className={cn(
                "flex flex-col gap-3 rounded-md border bg-card p-4",
                plano.destaque && "border-brand/50",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{plano.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {plano.cortesInclusos === "ilimitado"
                      ? "Cortes ilimitados"
                      : `${plano.cortesInclusos} cortes/mês`}
                  </p>
                </div>
                {plano.destaque ? (
                  <Badge
                    variant="outline"
                    className="border-brand/40 bg-brand/10 text-brand"
                  >
                    Mais vendido
                  </Badge>
                ) : null}
              </div>
              <p className="text-2xl font-semibold tabular">
                {money(plano.preco)}
                <span className="text-sm font-normal text-muted-foreground">
                  /mês
                </span>
              </p>
              <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
                {plano.beneficios.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {assinantes} assinantes
                </span>
                <span className="font-medium tabular">{money(mrr)}/mês</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Tabs defaultValue="assinantes">
        <TabsList>
          <TabsTrigger value="assinantes">
            Assinantes ({clube.ativas + clube.inadimplentes})
          </TabsTrigger>
          <TabsTrigger value="elegiveis">
            Fiéis sem Clube ({clube.elegiveis.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assinantes" className="mt-4">
          <div className="overflow-hidden rounded-md border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assinante</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead className="hidden md:table-cell">Desde</TableHead>
                  <TableHead className="hidden lg:table-cell">
                    Uso no ciclo
                  </TableHead>
                  <TableHead>Próxima cobrança</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagAssinantes.itensDaPagina.map((a) => {
                    const plano = planosClube.find(
                      (p) => p.id === a.planoClubeId,
                    )!;
                    return (
                      <TableRow key={a.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <Avatar className="size-8">
                              <AvatarFallback className="text-[11px]">
                                {initials(nomeCliente(a.clienteId))}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">
                              {nomeCliente(a.clienteId)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{plano.nome}</TableCell>
                        <TableCell className="hidden text-sm text-muted-foreground tabular md:table-cell">
                          {shortDate(new Date(a.inicio))}
                        </TableCell>
                        <TableCell className="hidden text-sm tabular lg:table-cell">
                          {a.usosNoCiclo}
                          {plano.cortesInclusos === "ilimitado"
                            ? ""
                            : `/${plano.cortesInclusos}`}
                        </TableCell>
                        <TableCell>
                          {a.status === "inadimplente" ? (
                            <Badge
                              variant="outline"
                              className="border-[var(--critical)]/40 bg-[var(--critical)]/10 text-[var(--critical)]"
                            >
                              Cobrança falhou
                            </Badge>
                          ) : (
                            <span className="text-sm tabular text-muted-foreground">
                              {shortDate(new Date(a.proximaCobranca))}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm font-medium tabular">
                          {money(plano.preco)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
            <Paginacao
              pagina={pagAssinantes.pagina}
              totalPaginas={pagAssinantes.totalPaginas}
              intervalo={pagAssinantes.intervalo}
              totalItens={pagAssinantes.totalItens}
              aoMudar={pagAssinantes.irPara}
              rotuloItem="assinantes"
            />
          </div>
        </TabsContent>

        <TabsContent value="elegiveis" className="mt-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-base">
                  Quem já se comporta como assinante
                </CardTitle>
                <CardDescription>
                  Vêm a cada 32 dias ou menos e pagam avulso. Converter esse
                  grupo no Premium somaria{" "}
                  {money(clube.elegiveis.length * 149)} de receita previsível
                  por mês.
                </CardDescription>
              </div>
              <Button
                onClick={() => {
                  setConvidados(clube.elegiveis.map((c) => c.id));
                  toast.success(
                    `Convite enviado para ${clube.elegiveis.length} clientes`,
                    {
                      description:
                        "Mensagem no WhatsApp com link de assinatura do Clube Premium.",
                    },
                  );
                }}
              > Convidar todos
              </Button>
            </CardHeader>
            <CardContent className="grid gap-2 md:grid-cols-2">
              {pagElegiveis.itensDaPagina.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="text-[11px]">
                      {initials(c.nome)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{c.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.visitas} visitas · a cada {c.frequenciaMediaDias} dias
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={convidados.includes(c.id) ? "outline" : "secondary"}
                    disabled={convidados.includes(c.id)}
                    onClick={() => {
                      assinarClube(c.id, "c2");
                      toast.success(`${c.nome} assinou o Clube Premium`, {
                        description: "+ R$ 149,00 de receita recorrente.",
                      });
                    }}
                  >
                    {convidados.includes(c.id) ? "Convidado" : "Assinar agora"}
                  </Button>
                </div>
              ))}
              {!clube.elegiveis.length ? (
                <p className="py-4 text-sm text-muted-foreground">
                  Todo mundo que tem perfil de assinante já está no Clube.
                </p>
              ) : null}
            </CardContent>
            <Paginacao
              pagina={pagElegiveis.pagina}
              totalPaginas={pagElegiveis.totalPaginas}
              intervalo={pagElegiveis.intervalo}
              totalItens={pagElegiveis.totalItens}
              aoMudar={pagElegiveis.irPara}
              rotuloItem="clientes"
            />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
