"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Banknote, CreditCard, Minus, Plus, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { decomporPagamento, LABEL_METODO } from "@/lib/demo/pricing";
import { agendamentosDoDia } from "@/lib/demo/metrics";
import { hhmm, money } from "@/lib/format";
import type { ItemVenda, MetodoPagamento } from "@/lib/demo/types";

const METODOS: { id: MetodoPagamento; Icone: typeof QrCode }[] = [
  { id: "pix", Icone: QrCode },
  { id: "credito", Icone: CreditCard },
  { id: "debito", Icone: CreditCard },
  { id: "dinheiro", Icone: Banknote },
];

function PdvConteudo({ agendamentoInicial }: { agendamentoInicial: string | null }) {
  const {
    servicos,
    produtos,
    clientes,
    barbeiros,
    agendamentos,
    vendas,
    fecharComanda,
  } = useDemo();

  /** A comanda já abre preenchida quando vem da agenda. */
  const inicial = useMemo(() => {
    const ag = agendamentoInicial
      ? agendamentos.find((a) => a.id === agendamentoInicial)
      : undefined;
    if (!ag) {
      return {
        itens: [] as ItemVenda[],
        clienteId: null as string | null,
        barbeiroId: barbeiros[0].id,
        agendamentoId: null as string | null,
        metodo: "pix" as MetodoPagamento,
      };
    }
    return {
      itens: ag.servicoIds.map((sid) => {
        const s = servicos.find((x) => x.id === sid)!;
        return {
          tipo: "servico" as const,
          refId: s.id,
          nome: s.nome,
          quantidade: 1,
          valorUnitario: ag.viaAssinatura ? 0 : s.preco,
        };
      }),
      clienteId: ag.clienteId,
      barbeiroId: ag.barbeiroId,
      agendamentoId: ag.id,
      metodo: (ag.viaAssinatura ? "assinatura" : "pix") as MetodoPagamento,
    };
    // só na montagem: o remount vem da key da rota
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [itens, setItens] = useState<ItemVenda[]>(inicial.itens);
  const [clienteId, setClienteId] = useState<string | null>(inicial.clienteId);
  const [barbeiroId, setBarbeiroId] = useState(inicial.barbeiroId);
  const [agendamentoId, setAgendamentoId] = useState<string | null>(
    inicial.agendamentoId,
  );
  const [desconto, setDesconto] = useState(0);
  const [metodo, setMetodo] = useState<MetodoPagamento>(inicial.metodo);
  const [mostrarEconomia, setMostrarEconomia] = useState(false);

  const cliente = clientes.find((c) => c.id === clienteId);
  const assinante = Boolean(cliente?.assinaturaId);

  const abertas = useMemo(
    () =>
      agendamentosDoDia(agendamentos, new Date()).filter(
        (a) =>
          (a.status === "em-atendimento" || a.status === "atendido") &&
          !vendas.some((v) => v.agendamentoId === a.id),
      ),
    [agendamentos, vendas],
  );

  function carregarAgendamento(id: string) {
    const ag = agendamentos.find((a) => a.id === id);
    if (!ag) return;
    const novos: ItemVenda[] = ag.servicoIds.map((sid) => {
      const s = servicos.find((x) => x.id === sid)!;
      return {
        tipo: "servico",
        refId: s.id,
        nome: s.nome,
        quantidade: 1,
        valorUnitario: ag.viaAssinatura ? 0 : s.preco,
      };
    });
    setItens(novos);
    setClienteId(ag.clienteId);
    setBarbeiroId(ag.barbeiroId);
    setAgendamentoId(ag.id);
    setMetodo(ag.viaAssinatura ? "assinatura" : "pix");
  }

  function adicionar(item: ItemVenda) {
    setItens((atual) => {
      const i = atual.findIndex(
        (x) => x.tipo === item.tipo && x.refId === item.refId,
      );
      if (i === -1) return [...atual, item];
      const copia = [...atual];
      copia[i] = { ...copia[i], quantidade: copia[i].quantidade + 1 };
      return copia;
    });
  }

  function mudarQuantidade(indice: number, delta: number) {
    setItens((atual) =>
      atual
        .map((item, i) =>
          i === indice
            ? { ...item, quantidade: item.quantidade + delta }
            : item,
        )
        .filter((item) => item.quantidade > 0),
    );
  }

  const bruto = itens.reduce((s, i) => s + i.valorUnitario * i.quantidade, 0);
  const total = Math.max(0, bruto - desconto);
  const d = decomporPagamento(total, metodo);

  function finalizar() {
    if (!itens.length) return;
    fecharComanda({
      agendamentoId,
      clienteId,
      barbeiroId,
      itens,
      desconto,
      metodo,
    });
    toast.success(`Comanda fechada · ${money(total)}`, {
      description:
        metodo === "dinheiro"
          ? "Entrada no caixa registrada."
          : `Cai na conta da barbearia em ${d.prazoDias === 0 ? "instantes" : `${d.prazoDias} dia(s)`}: ${money(d.liquidoBarbearia)}.`,
    });
    setItens([]);
    setClienteId(null);
    setAgendamentoId(null);
    setDesconto(0);
    setMetodo("pix");
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-5">
        {abertas.length ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Comandas em aberto</CardTitle>
              <CardDescription>
                Atendimentos de hoje que ainda não foram cobrados.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {abertas.slice(0, 8).map((a) => {
                const c = clientes.find((x) => x.id === a.clienteId);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => carregarAgendamento(a.id)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left transition-colors hover:bg-accent",
                      agendamentoId === a.id && "border-primary bg-accent",
                    )}
                  >
                    <p className="text-sm font-medium">{c?.nome}</p>
                    <p className="text-xs text-muted-foreground tabular">
                      {hhmm(new Date(a.inicio))} ·{" "}
                      {barbeiros.find((b) => b.id === a.barbeiroId)?.apelido}
                    </p>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Adicionar à comanda</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="servicos">
              <TabsList>
                <TabsTrigger value="servicos">Serviços</TabsTrigger>
                <TabsTrigger value="produtos">Produtos</TabsTrigger>
              </TabsList>
              <TabsContent value="servicos" className="mt-4">
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {servicos.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        adicionar({
                          tipo: "servico",
                          refId: s.id,
                          nome: s.nome,
                          quantidade: 1,
                          valorUnitario: assinante ? 0 : s.preco,
                        })
                      }
                      className="flex flex-col items-start gap-0.5 rounded-lg border p-3 text-left transition-colors hover:border-primary hover:bg-accent"
                    >
                      <span className="text-sm font-medium">{s.nome}</span>
                      <span className="text-xs text-muted-foreground">
                        {s.duracaoMin} min ·{" "}
                        {assinante ? "Incluso no Clube" : money(s.preco)}
                      </span>
                    </button>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="produtos" className="mt-4">
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {produtos.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={p.estoque === 0}
                      onClick={() =>
                        adicionar({
                          tipo: "produto",
                          refId: p.id,
                          nome: p.nome,
                          quantidade: 1,
                          valorUnitario: p.preco,
                        })
                      }
                      className="flex flex-col items-start gap-0.5 rounded-lg border p-3 text-left transition-colors hover:border-primary hover:bg-accent disabled:opacity-40"
                    >
                      <span className="text-sm font-medium">{p.nome}</span>
                      <span className="text-xs text-muted-foreground">
                        {money(p.preco)} · {p.estoque} em estoque
                      </span>
                    </button>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit lg:sticky lg:top-16">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"> Comanda
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Cliente</Label>
              <Select
                value={clienteId ?? "avulso"}
                onValueChange={(v) => setClienteId(v === "avulso" ? null : v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="avulso">Venda avulsa</SelectItem>
                  {[...clientes]
                    .sort((a, b) => a.nome.localeCompare(b.nome))
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Barbeiro</Label>
              <Select value={barbeiroId} onValueChange={setBarbeiroId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {barbeiros.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.nome} · {b.comissaoPercent}%
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {assinante ? (
            <div className="flex items-start gap-2 rounded-lg border border-brand/40 bg-brand/10 p-2.5 text-xs">
              <span>
                Assinante do Clube. Serviços entram como inclusos — a receita
                dele já foi cobrada na recorrência.
              </span>
            </div>
          ) : null}

          <Separator />

          {itens.length ? (
            <ul className="flex flex-col gap-2">
              {itens.map((item, i) => (
                <li key={`${item.tipo}-${item.refId}`} className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{item.nome}</p>
                    <p className="text-xs text-muted-foreground tabular">
                      {item.valorUnitario === 0
                        ? "Incluso"
                        : money(item.valorUnitario)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      aria-label="Diminuir"
                      onClick={() => mudarQuantidade(i, -1)}
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="w-5 text-center text-sm tabular">
                      {item.quantidade}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      aria-label="Aumentar"
                      onClick={() => mudarQuantidade(i, 1)}
                    >
                      <Plus className="size-3" />
                    </Button>
                  </div>
                  <span className="w-16 shrink-0 text-right text-sm tabular">
                    {money(item.valorUnitario * item.quantidade)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Toque em um serviço ou produto para montar a comanda.
            </p>
          )}

          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="desconto" className="text-xs">
              Desconto
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="desconto"
                type="number"
                min={0}
                value={desconto || ""}
                placeholder="0"
                onChange={(e) => setDesconto(Number(e.target.value) || 0)}
                className="h-8 w-24 text-right tabular"
              />
              {desconto ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label="Limpar desconto"
                  onClick={() => setDesconto(0)}
                >
                </Button>
              ) : null}
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-2">
            <Label className="text-xs">Forma de pagamento</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {METODOS.map(({ id, Icone }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMetodo(id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] font-medium transition-colors",
                    metodo === id
                      ? "border-primary bg-primary/10 text-foreground"
                      : "text-muted-foreground hover:bg-accent",
                  )}
                >
                  <Icone className="size-4" />
                  {LABEL_METODO[id]}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-muted/60 p-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-2xl font-semibold tabular">
                {money(total)}
              </span>
            </div>
            {metodo !== "dinheiro" && total > 0 ? (
              <>
                <Separator className="my-2" />
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    Taxa {LABEL_METODO[metodo].toLowerCase()}
                  </span>
                  <span className="tabular">− {money(d.custoTransacao)}</span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span>
                    Cai na sua conta
                    {d.prazoDias > 0 ? ` em ${d.prazoDias}d` : " na hora"}
                  </span>
                  <span className="tabular">{money(d.liquidoBarbearia)}</span>
                </div>
              </>
            ) : null}
          </div>

          <Button size="lg" disabled={!itens.length} onClick={finalizar}> Receber {money(total)}
          </Button>

          <button
            type="button"
            onClick={() => setMostrarEconomia((v) => !v)}
            className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground"
          >
            {mostrarEconomia ? "Ocultar" : "Ver"} a economia desta transação
            (visão Navalha)
          </button>

          {mostrarEconomia && total > 0 ? (
            <div className="rounded-lg border border-dashed p-3 text-xs">
              <p className="mb-2 font-medium">
                Como a transação se divide
                <Badge variant="outline" className="ml-2 text-[10px]">
                  só nesta demo
                </Badge>
              </p>
              <ul className="flex flex-col gap-1 tabular">
                <li className="flex justify-between">
                  <span className="text-muted-foreground">Valor cobrado</span>
                  <span>{money(total)}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-muted-foreground">
                    Custo do parceiro de pagamento
                  </span>
                  <span>− {money(d.custoGateway)}</span>
                </li>
                <li className="flex justify-between text-brand">
                  <span>Margem que fica com o Navalha</span>
                  <span>{money(d.receitaNavalha)}</span>
                </li>
                <li className="flex justify-between font-medium">
                  <span>Líquido da barbearia</span>
                  <span>{money(d.liquidoBarbearia)}</span>
                </li>
              </ul>
              <p className="mt-2 text-muted-foreground">
                O Navalha não cobra taxa extra: ele negocia a condição com o
                parceiro e fica com parte do spread.
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function PdvRota() {
  const params = useSearchParams();
  const id = params.get("agendamento");
  // a key remonta a comanda quando a agenda manda outro atendimento
  return <PdvConteudo key={id ?? "nova"} agendamentoInicial={id} />;
}

export default function PdvPage() {
  return (
    <Suspense fallback={null}>
      <PdvRota />
    </Suspense>
  );
}
