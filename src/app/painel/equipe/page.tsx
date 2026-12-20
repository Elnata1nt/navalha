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
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { useAgora } from "@/components/navalha/client-only";
import { comissoesPorBarbeiro, vendasNoPeriodo } from "@/lib/demo/metrics";
import { Kpi, TituloPagina } from "@/components/navalha/kpi";
import { initials, money, percent, shortDate } from "@/lib/format";
import type { Barbeiro } from "@/lib/demo/types";

const PERIODOS = [
  { id: "7", rotulo: "Últimos 7 dias" },
  { id: "15", rotulo: "Últimos 15 dias" },
  { id: "30", rotulo: "Últimos 30 dias" },
  { id: "45", rotulo: "Últimos 45 dias" },
];

type Ordem = "producao" | "comissao" | "atendimentos" | "ticket";

export default function EquipePage() {
  const agora = useAgora();
  const { vendas, barbeiros, agendamentos, barbearia, servicos } = useDemo();
  const [periodo, setPeriodo] = useState("30");
  const [ordem, setOrdem] = useState<Ordem>("producao");
  const [detalhe, setDetalhe] = useState<Barbeiro | null>(null);
  const [fechado, setFechado] = useState(false);
  const dias = Number(periodo);

  const vendasPeriodo = useMemo(
    () => vendasNoPeriodo(vendas, dias),
    [vendas, dias],
  );
  const agendamentosPeriodo = useMemo(
    () =>
      agendamentos.filter(
        (a) => agora - new Date(a.inicio).getTime() < dias * 86_400_000,
      ),
    [agendamentos, dias, agora],
  );

  const linhas = useMemo(() => {
    const base = comissoesPorBarbeiro(
      vendasPeriodo,
      barbeiros,
      agendamentosPeriodo,
    );
    const diasUteis = Math.round(dias * (6 / 7));
    const horasDisponiveis =
      (barbearia.fechaAs - barbearia.abreAs) * diasUteis;

    return base
      .map((l) => {
        const meus = agendamentosPeriodo.filter(
          (a) =>
            a.barbeiroId === l.barbeiro.id &&
            a.status !== "cancelado" &&
            a.status !== "falta",
        );
        const minutos = meus.reduce(
          (s, a) =>
            s +
            a.servicoIds.reduce(
              (t, id) =>
                t + (servicos.find((x) => x.id === id)?.duracaoMin ?? 30),
              0,
            ),
          0,
        );
        const faltas = agendamentosPeriodo.filter(
          (a) => a.barbeiroId === l.barbeiro.id && a.status === "falta",
        ).length;
        return {
          ...l,
          ocupacao: Math.min(100, (minutos / 60 / horasDisponiveis) * 100),
          faltas,
          clubes: meus.filter((a) => a.viaAssinatura).length,
        };
      })
      .sort((a, b) => {
        if (ordem === "comissao") return b.comissao - a.comissao;
        if (ordem === "atendimentos") return b.atendimentos - a.atendimentos;
        if (ordem === "ticket") return b.ticketMedio - a.ticketMedio;
        return b.total - a.total;
      });
  }, [
    vendasPeriodo,
    barbeiros,
    agendamentosPeriodo,
    dias,
    barbearia,
    servicos,
    ordem,
  ]);

  const totalVendido = linhas.reduce((s, l) => s + l.total, 0);
  const totalComissao = linhas.reduce((s, l) => s + l.comissao, 0);
  const totalAtendimentos = linhas.reduce((s, l) => s + l.atendimentos, 0);
  const ocupacaoMedia =
    linhas.reduce((s, l) => s + l.ocupacao, 0) / Math.max(1, linhas.length);

  const detalheLinha = linhas.find((l) => l.barbeiro.id === detalhe?.id);

  const servicosDoBarbeiro = useMemo(() => {
    if (!detalhe) return [];
    const mapa = new Map<string, { nome: string; qtd: number; valor: number }>();
    for (const v of vendasPeriodo.filter((x) => x.barbeiroId === detalhe.id)) {
      for (const i of v.itens.filter((x) => x.tipo === "servico")) {
        const atual = mapa.get(i.refId) ?? { nome: i.nome, qtd: 0, valor: 0 };
        atual.qtd += i.quantidade;
        atual.valor += i.valorUnitario * i.quantidade;
        mapa.set(i.refId, atual);
      }
    }
    return [...mapa.values()].sort((a, b) => b.valor - a.valor);
  }, [detalhe, vendasPeriodo]);

  const colunas: { id: Ordem; rotulo: string }[] = [
    { id: "producao", rotulo: "Produção" },
    { id: "ticket", rotulo: "Ticket" },
    { id: "atendimentos", rotulo: "Atend." },
    { id: "comissao", rotulo: "Comissão" },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <TituloPagina
        titulo="Equipe e comissões"
        descricao="Quem produz, quanto produz e quanto sai de comissão no fechamento."
        acao={
          <div className="flex items-center gap-2">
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
            <Button
              variant={fechado ? "outline" : "default"}
              disabled={fechado}
              onClick={() => {
                setFechado(true);
                toast.success("Comissões fechadas", {
                  description: `${money(totalComissao)} liberados para pagamento de ${linhas.length} barbeiros.`,
                });
              }}
            >
              {fechado ? "Período fechado" : "Fechar comissões"}
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Produção da equipe"
          valor={money(totalVendido)}
          apoio={`em ${dias} dias`}
        />
        <Kpi
          rotulo="Comissões a pagar"
          valor={money(totalComissao)}
          apoio={`${percent((totalComissao / (totalVendido || 1)) * 100, 1)} da produção`}
        />
        <Kpi
          rotulo="Atendimentos"
          valor={String(totalAtendimentos)}
          apoio="concluídos no período"
        />
        <Kpi
          rotulo="Ocupação média"
          valor={percent(ocupacaoMedia, 0)}
          apoio="horas vendidas sobre disponíveis"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fechamento do período</CardTitle>
          <CardDescription>
            Comissão incide sobre serviço. Produto conta para o ticket, não
            para a comissão. Clique em um barbeiro para abrir o detalhe.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Barbeiro</TableHead>
                <TableHead className="hidden lg:table-cell">Ocupação</TableHead>
                {colunas.map((c) => (
                  <TableHead key={c.id} className="p-0 text-right">
                    <button
                      type="button"
                      onClick={() => setOrdem(c.id)}
                      className={cn(
                        "w-full py-3 pr-4 text-right text-xs transition-colors hover:text-foreground",
                        ordem === c.id
                          ? "font-medium text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {c.rotulo}
                      {ordem === c.id ? " ↓" : ""}
                    </button>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {linhas.map((l) => (
                <TableRow
                  key={l.barbeiro.id}
                  className="cursor-pointer"
                  onClick={() => setDetalhe(l.barbeiro)}
                >
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8 rounded-sm">
                        <AvatarFallback className="rounded-sm text-[11px]">
                          {initials(l.barbeiro.nome)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm">{l.barbeiro.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          {l.barbeiro.cargo} · {l.barbeiro.comissaoPercent}%
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden w-48 lg:table-cell">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1 w-24 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-[var(--chart-1)]"
                          style={{ width: `${l.ocupacao}%` }}
                        />
                      </div>
                      <span className="text-xs tabular text-muted-foreground">
                        {percent(l.ocupacao, 0)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="pr-4 text-right text-sm tabular">
                    {money(l.total)}
                  </TableCell>
                  <TableCell className="pr-4 text-right text-sm tabular text-muted-foreground">
                    {money(l.ticketMedio)}
                  </TableCell>
                  <TableCell className="pr-4 text-right text-sm tabular text-muted-foreground">
                    {l.atendimentos}
                  </TableCell>
                  <TableCell className="pr-4 text-right text-sm tabular">
                    {money(l.comissao)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="pl-5">Total</TableCell>
                <TableCell className="hidden lg:table-cell" />
                <TableCell className="pr-4 text-right tabular">
                  {money(totalVendido)}
                </TableCell>
                <TableCell className="pr-4 text-right tabular text-muted-foreground">
                  {money(totalVendido / Math.max(1, vendasPeriodo.length))}
                </TableCell>
                <TableCell className="pr-4 text-right tabular text-muted-foreground">
                  {totalAtendimentos}
                </TableCell>
                <TableCell className="pr-4 text-right font-medium tabular">
                  {money(totalComissao)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={Boolean(detalhe)} onOpenChange={(v) => !v && setDetalhe(null)}>
        <SheetContent className="overflow-y-auto">
          {detalhe && detalheLinha ? (
            <>
              <SheetHeader>
                <SheetTitle>{detalhe.nome}</SheetTitle>
                <SheetDescription>
                  {detalhe.cargo} · comissão de {detalhe.comissaoPercent}% sobre
                  serviço · nota {detalhe.notaMedia}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-4 pb-6">
                <div className="grid grid-cols-2 gap-3">
                  <Caixa rotulo="Produção" valor={money(detalheLinha.total)} />
                  <Caixa
                    rotulo="A receber"
                    valor={money(detalheLinha.comissao)}
                  />
                  <Caixa
                    rotulo="Ocupação"
                    valor={percent(detalheLinha.ocupacao, 0)}
                  />
                  <Caixa
                    rotulo="Ticket médio"
                    valor={money(detalheLinha.ticketMedio)}
                  />
                </div>

                <div className="rounded-sm border px-4 py-3 text-sm">
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Serviços</span>
                    <span className="tabular">
                      {money(detalheLinha.servicosVendidos)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">
                      Produtos (sem comissão)
                    </span>
                    <span className="tabular">
                      {money(detalheLinha.produtosVendidos)}
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">
                      Atendimentos via Clube
                    </span>
                    <span className="tabular">{detalheLinha.clubes}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">
                      Faltas no período
                    </span>
                    <span className="tabular">{detalheLinha.faltas}</span>
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm font-medium">
                    O que ele mais vendeu
                  </p>
                  <ul className="flex flex-col">
                    {servicosDoBarbeiro.length ? (
                      servicosDoBarbeiro.map((s) => (
                        <li
                          key={s.nome}
                          className="flex items-center justify-between border-b py-2.5 text-sm last:border-0"
                        >
                          <span>{s.nome}</span>
                          <span className="text-muted-foreground tabular">
                            {s.qtd}× · {money(s.valor)}
                          </span>
                        </li>
                      ))
                    ) : (
                      <li className="text-sm text-muted-foreground">
                        Nenhum serviço fechado no período.
                      </li>
                    )}
                  </ul>
                </div>

                <Button
                  variant="outline"
                  onClick={() =>
                    toast.success(`Recibo de ${detalhe.apelido} gerado`, {
                      description: `${money(detalheLinha.comissao)} referente ao período encerrado em ${shortDate(new Date())}.`,
                    })
                  }
                >
                  Gerar recibo de comissão
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Caixa({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-sm border px-3 py-2.5">
      <p className="text-[11px] text-muted-foreground">{rotulo}</p>
      <p className="mt-0.5 text-base font-medium tabular">{valor}</p>
    </div>
  );
}
