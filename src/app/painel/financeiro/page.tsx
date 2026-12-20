"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDemo } from "@/lib/demo/store";
import {
  comissoesPorBarbeiro,
  custoNavalhaDoMes,
  receitaPorMetodo,
  resumoClube,
  serieFaturamento,
  vendasNoPeriodo,
} from "@/lib/demo/metrics";
import { LABEL_METODO, TAXAS } from "@/lib/demo/pricing";
import { GraficoBarras } from "@/components/navalha/charts";
import { Kpi, TituloPagina } from "@/components/navalha/kpi";
import { money, percent } from "@/lib/format";
import type { MetodoPagamento } from "@/lib/demo/types";

const PERIODOS = [
  { id: "7", rotulo: "Últimos 7 dias" },
  { id: "30", rotulo: "Últimos 30 dias" },
  { id: "45", rotulo: "Últimos 45 dias" },
];

export default function FinanceiroPage() {
  const {
    vendas,
    barbearia,
    assinaturas,
    planosClube,
    barbeiros,
    agendamentos,
    clientes,
    produtos,
  } = useDemo();
  const [periodo, setPeriodo] = useState("30");
  const dias = Number(periodo);

  const doPeriodo = useMemo(
    () => vendasNoPeriodo(vendas, dias),
    [vendas, dias],
  );
  const serie = useMemo(
    () => serieFaturamento(vendas, Math.min(dias, 30)),
    [vendas, dias],
  );
  const porMetodo = useMemo(() => receitaPorMetodo(doPeriodo), [doPeriodo]);
  const custo = custoNavalhaDoMes(barbearia, vendas, assinaturas, planosClube);
  const clube = resumoClube(assinaturas, planosClube, clientes);

  const bruto = doPeriodo.reduce((s, v) => s + v.total, 0);
  const taxas = doPeriodo.reduce((s, v) => s + v.custoTransacao, 0);
  const liquido = bruto - taxas;

  const comissoes = comissoesPorBarbeiro(doPeriodo, barbeiros, agendamentos)
    .reduce((s, l) => s + l.comissao, 0);

  const custoProdutos = doPeriodo.reduce(
    (s, v) =>
      s +
      v.itens
        .filter((i) => i.tipo === "produto")
        .reduce(
          (t, i) =>
            t + (produtos.find((p) => p.id === i.refId)?.custo ?? 0) * i.quantidade,
          0,
        ),
    0,
  );

  const proporcao = dias / 30;
  const custoNavalhaPeriodo = custo.custoTotal * proporcao;
  const entradaClube = clube.mrr * proporcao;
  const sobra =
    liquido + entradaClube - comissoes - custoProdutos - custoNavalhaPeriodo;

  const aReceber = (["pix", "debito", "credito"] as MetodoPagamento[])
    .map((metodo) => {
      const dados = porMetodo.get(metodo);
      return {
        metodo,
        prazo: TAXAS[metodo].prazoDias,
        valor: dados ? dados.total - dados.taxa : 0,
      };
    })
    .sort((a, b) => a.prazo - b.prazo);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <TituloPagina
        titulo="Financeiro"
        descricao="Tudo que entrou, quanto custou receber e o que sobra no fim."
        acao={
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODOS.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Entrou no caixa"
          valor={money(bruto + entradaClube)}
          apoio={`${doPeriodo.length} comandas + Clube`}
        />
        <Kpi
          rotulo="Custo de receber"
          valor={money(taxas)}
          apoio={`${percent((taxas / (bruto || 1)) * 100, 2)} do faturado`}
          sentidoBom="baixo"
        />
        <Kpi
          rotulo="Custo total do Navalha"
          valor={money(custoNavalhaPeriodo)}
          apoio={`${percent(custo.pesoSobreFaturamento, 1)} do faturamento`}
          sentidoBom="baixo"
        />
        <Kpi
          rotulo="Sobra do período"
          valor={money(sobra)}
          apoio={`${percent((sobra / (bruto + entradaClube || 1)) * 100, 0)} do que entrou`}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Movimento diário</CardTitle>
            <CardDescription>
              Comandas fechadas por dia, serviços e produtos somados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoBarras
              dados={serie.map((p) => ({ dia: p.rotulo, total: p.total }))}
              chaveX="dia"
              chaveY="total"
              rotulo="Faturamento"
              altura={240}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>O que sobra</CardTitle>
            <CardDescription>
              Do que entrou até o que fica com a casa, em ordem.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            <Linha rotulo="Serviços e produtos" valor={bruto} />
            <Linha rotulo="Clube de Assinaturas" valor={entradaClube} />
            <Separator className="my-2" />
            <Linha rotulo="Taxas de pagamento" valor={-taxas} />
            <Linha rotulo="Comissões da equipe" valor={-comissoes} />
            <Linha rotulo="Custo dos produtos" valor={-custoProdutos} />
            <Linha rotulo="Navalha (plano, taxas, Clube)" valor={-custoNavalhaPeriodo} />
            <Separator className="my-2" />
            <div className="flex items-baseline justify-between pt-1">
              <span className="font-medium">Sobra antes das despesas fixas</span>
              <span className="text-lg font-medium tabular">
                {money(sobra)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Aluguel, energia, produtos de consumo e retirada do dono ainda
              saem daqui.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Conciliação por forma de pagamento</CardTitle>
            <CardDescription>
              O que a maquininha e o Pix cobraram de cada real recebido.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Forma</TableHead>
                  <TableHead className="text-right">Comandas</TableHead>
                  <TableHead className="text-right">Bruto</TableHead>
                  <TableHead className="text-right">Taxa</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">%</TableHead>
                  <TableHead className="pr-5 text-right">Líquido</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...porMetodo.entries()]
                  .sort((a, b) => b[1].total - a[1].total)
                  .map(([metodo, d]) => (
                    <TableRow key={metodo}>
                      <TableCell className="pl-5">
                        {LABEL_METODO[metodo as MetodoPagamento]}
                      </TableCell>
                      <TableCell className="text-right tabular text-muted-foreground">
                        {d.qtd}
                      </TableCell>
                      <TableCell className="text-right tabular">
                        {money(d.total)}
                      </TableCell>
                      <TableCell className="text-right tabular text-muted-foreground">
                        {d.taxa > 0 ? `− ${money(d.taxa)}` : "—"}
                      </TableCell>
                      <TableCell className="hidden text-right tabular text-muted-foreground sm:table-cell">
                        {d.total ? percent((d.taxa / d.total) * 100, 2) : "—"}
                      </TableCell>
                      <TableCell className="pr-5 text-right tabular">
                        {money(d.total - d.taxa)}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="pl-5">Total</TableCell>
                  <TableCell className="text-right tabular">
                    {doPeriodo.length}
                  </TableCell>
                  <TableCell className="text-right tabular">
                    {money(bruto)}
                  </TableCell>
                  <TableCell className="text-right tabular">
                    − {money(taxas)}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell" />
                  <TableCell className="pr-5 text-right font-medium tabular">
                    {money(liquido)}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Quando o dinheiro cai</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col">
              {aReceber.map(({ metodo, prazo, valor }) => (
                <div
                  key={metodo}
                  className="flex items-center justify-between border-b py-3 last:border-0"
                >
                  <div>
                    <p className="text-sm">{LABEL_METODO[metodo]}</p>
                    <p className="text-xs text-muted-foreground">
                      {prazo === 0
                        ? "na hora"
                        : prazo === 1
                          ? "em 1 dia útil"
                          : `em ${prazo} dias`}
                    </p>
                  </div>
                  <span className="text-sm tabular">{money(valor)}</span>
                </div>
              ))}
              <p className="pt-3 text-xs leading-relaxed text-muted-foreground">
                Antecipação de recebíveis fica disponível via parceiro, com
                taxa negociada por operação.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Custo Total do Navalha</CardTitle>
              <CardDescription>
                Tudo que a barbearia paga ao Navalha no mês, em um número só.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <Linha rotulo="Mensalidade do plano" valor={custo.mensalidade} />
              <Linha rotulo="Taxas de pagamento" valor={custo.taxasPagamento} />
              <Linha rotulo="Percentual do Clube" valor={custo.taxaClube} />
              {custo.custoIa ? (
                <Linha rotulo="Atendimento automático" valor={custo.custoIa} />
              ) : null}
              {custo.custoWhiteLabel ? (
                <Linha rotulo="White-label" valor={custo.custoWhiteLabel} />
              ) : null}
              <Separator className="my-2" />
              <div className="flex items-baseline justify-between">
                <span className="font-medium">Total no mês</span>
                <span className="font-medium tabular">
                  {money(custo.custoTotal)}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Equivale a {percent(custo.pesoSobreFaturamento, 1)} do que a
                barbearia faturou. Desse total,{" "}
                {money(custo.repasseTerceiros)} são repasse ao parceiro de
                pagamentos e à infraestrutura.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: number }) {
  const negativo = valor < 0;
  return (
    <div className="flex items-baseline justify-between py-1">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="tabular">
        {negativo ? "− " : ""}
        {money(Math.abs(valor))}
      </span>
    </div>
  );
}
