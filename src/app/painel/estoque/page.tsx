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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDemo } from "@/lib/demo/store";
import { vendasNoPeriodo } from "@/lib/demo/metrics";
import { Kpi, TituloPagina } from "@/components/navalha/kpi";
import { money, percent } from "@/lib/format";

export default function EstoquePage() {
  const { produtos, vendas } = useDemo();
  const doMes = vendasNoPeriodo(vendas, 30);

  const giro = (produtoId: string) =>
    doMes.reduce(
      (s, v) =>
        s +
        v.itens
          .filter((i) => i.tipo === "produto" && i.refId === produtoId)
          .reduce((t, i) => t + i.quantidade, 0),
      0,
    );

  const baixos = produtos.filter((p) => p.estoque <= p.estoqueMinimo);
  const valorEmEstoque = produtos.reduce((s, p) => s + p.estoque * p.custo, 0);
  const receitaProdutos = doMes.reduce(
    (s, v) =>
      s +
      v.itens
        .filter((i) => i.tipo === "produto")
        .reduce((t, i) => t + i.valorUnitario * i.quantidade, 0),
    0,
  );
  const comandasComProduto = doMes.filter((v) =>
    v.itens.some((i) => i.tipo === "produto"),
  ).length;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <TituloPagina
        titulo="Estoque"
        descricao="Produto é a margem mais barata da barbearia — e a mais esquecida no fechamento da comanda."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi rotulo="Receita de produtos (30d)" valor={money(receitaProdutos)} />
        <Kpi
          rotulo="Comandas com produto"
          valor={percent((comandasComProduto / Math.max(1, doMes.length)) * 100, 0)}
          apoio={`${comandasComProduto} de ${doMes.length}`}
        />
        <Kpi rotulo="Valor parado em estoque" valor={money(valorEmEstoque)} apoio="a preço de custo" />
        <Kpi
          rotulo="Itens para repor"
          valor={String(baixos.length)}
          apoio="abaixo do mínimo"
          sentidoBom="baixo"
        />
      </div>

      {baixos.length ? (
        <Card className="border-[var(--warning)]/40 bg-[var(--warning)]/5">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <div className="flex items-start gap-3">
              <div>
                <CardTitle className="text-base">
                  {baixos.length} produtos abaixo do estoque mínimo
                </CardTitle>
                <CardDescription>
                  {baixos.map((p) => p.nome).join(", ")}
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() =>
                toast.success("Lista de reposição gerada", {
                  description:
                    "Pronta para enviar ao fornecedor pelo WhatsApp.",
                })
              }
            > Gerar reposição
            </Button>
          </CardHeader>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Produtos</CardTitle>
          <CardDescription>
            Margem por item e saída dos últimos 30 dias.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead className="text-right">Custo</TableHead>
                <TableHead className="text-right">Venda</TableHead>
                <TableHead className="text-right">Margem</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Saída 30d
                </TableHead>
                <TableHead className="text-right">Estoque</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {produtos.map((p) => {
                const margem = ((p.preco - p.custo) / p.preco) * 100;
                const baixo = p.estoque <= p.estoqueMinimo;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.nome}</TableCell>
                    <TableCell className="text-right tabular text-muted-foreground">
                      {money(p.custo)}
                    </TableCell>
                    <TableCell className="text-right tabular">
                      {money(p.preco)}
                    </TableCell>
                    <TableCell className="text-right tabular">
                      {percent(margem, 0)}
                    </TableCell>
                    <TableCell className="hidden text-right tabular sm:table-cell">
                      {giro(p.id)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={
                          baixo
                            ? "border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--warning)] tabular"
                            : "tabular"
                        }
                      >
                        {p.estoque} un
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
