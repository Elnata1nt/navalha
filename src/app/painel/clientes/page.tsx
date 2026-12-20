"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { statusDoCliente } from "@/lib/demo/metrics";
import { Kpi, TituloPagina } from "@/components/navalha/kpi";
import { MarcaClube, StatusClienteBadge } from "@/components/navalha/badges";
import { Paginacao, usePaginacao } from "@/components/navalha/paginacao";
import { initials, money, relativeDays, shortDate } from "@/lib/format";
import type { Cliente, StatusCliente } from "@/lib/demo/types";

const FILTROS: { id: "todos" | StatusCliente | "assinantes"; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: "ativo", rotulo: "Ativos" },
  { id: "em-risco", rotulo: "Em risco" },
  { id: "inativo", rotulo: "Inativos" },
  { id: "assinantes", rotulo: "Assinantes" },
];

export default function ClientesPage() {
  const { clientes, barbeiros, agendamentos, planosClube, assinaturas } =
    useDemo();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["id"]>("todos");
  const [selecionado, setSelecionado] = useState<Cliente | null>(null);

  const comStatus = useMemo(
    () => clientes.map((c) => ({ cliente: c, status: statusDoCliente(c) })),
    [clientes],
  );

  const contagem = useMemo(() => {
    const mapa: Record<string, number> = {
      todos: clientes.length,
      assinantes: clientes.filter((c) => c.assinaturaId).length,
    };
    for (const { status } of comStatus) mapa[status] = (mapa[status] ?? 0) + 1;
    return mapa;
  }, [comStatus, clientes]);

  const lista = useMemo(
    () =>
      comStatus
        .filter(({ cliente, status }) => {
          if (busca && !cliente.nome.toLowerCase().includes(busca.toLowerCase()))
            return false;
          if (filtro === "todos") return true;
          if (filtro === "assinantes") return Boolean(cliente.assinaturaId);
          return status === filtro;
        })
        .sort((a, b) => b.cliente.totalGasto - a.cliente.totalGasto),
    [comStatus, busca, filtro],
  );

  const pag = usePaginacao(lista, 12);

  const hoje = new Date();
  const emRisco = comStatus.filter(
    (c) => c.status === "em-risco" || c.status === "inativo",
  );
  const receitaEmRisco = emRisco.reduce(
    (s, { cliente }) => s + cliente.totalGasto / Math.max(1, cliente.visitas),
    0,
  );

  const planoDe = (id: string | null) => {
    const a = assinaturas.find((x) => x.id === id);
    return planosClube.find((p) => p.id === a?.planoClubeId);
  };

  const historico = selecionado
    ? agendamentos
        .filter(
          (a) => a.clienteId === selecionado.id && new Date(a.inicio) <= hoje,
        )
        .slice(-6)
        .reverse()
    : [];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <TituloPagina
        titulo="Clientes"
        descricao="Quem volta, quem está atrasado e quanto cada um já deixou na casa."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi rotulo="Base de clientes" valor={String(clientes.length)} apoio="cadastrados" />
        <Kpi
          rotulo="Ativos na frequência"
          valor={String(contagem.ativo ?? 0)}
          apoio="dentro do próprio ritmo"
        />
        <Kpi
          rotulo="Em risco ou inativos"
          valor={String(emRisco.length)}
          apoio="passaram do tempo de retorno"
        />
        <Kpi
          rotulo="Receita parada"
          valor={money(receitaEmRisco)}
          apoio="1 visita de cada um que sumiu"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cliente"
          className="h-9 min-w-56 flex-1 rounded-sm"
        />
        <div className="flex flex-wrap gap-1">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltro(f.id)}
              className={cn(
                "rounded-sm border px-3 py-1.5 text-xs transition-colors",
                filtro === f.id
                  ? "border-foreground/25 bg-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-accent/60",
              )}
            >
              {f.rotulo}
              <span className="ml-1.5 tabular opacity-60">
                {contagem[f.id] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-sm border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Cliente</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="hidden md:table-cell">Última visita</TableHead>
              <TableHead className="hidden lg:table-cell">Frequência</TableHead>
              <TableHead className="hidden lg:table-cell text-right">Visitas</TableHead>
              <TableHead className="pr-5 text-right">Já gastou</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pag.itensDaPagina.map(({ cliente, status }) => (
              <TableRow
                key={cliente.id}
                className="cursor-pointer"
                onClick={() => setSelecionado(cliente)}
              >
                <TableCell className="pl-5">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8 rounded-sm">
                      <AvatarFallback className="rounded-sm text-[11px]">
                        {initials(cliente.nome)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm">{cliente.nome}</span>
                        {cliente.assinaturaId ? <MarcaClube /> : null}
                      </div>
                      <p className="truncate text-xs text-muted-foreground tabular">
                        {cliente.telefone}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusClienteBadge status={status} />
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                  {cliente.ultimaVisita
                    ? relativeDays(hoje, new Date(cliente.ultimaVisita))
                    : "nunca veio"}
                </TableCell>
                <TableCell className="hidden text-sm tabular text-muted-foreground lg:table-cell">
                  {cliente.frequenciaMediaDias} dias
                </TableCell>
                <TableCell className="hidden text-right text-sm tabular lg:table-cell">
                  {cliente.visitas}
                </TableCell>
                <TableCell className="pr-5 text-right text-sm tabular">
                  {money(cliente.totalGasto)}
                </TableCell>
              </TableRow>
            ))}
            {!lista.length ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  Nenhum cliente com esse filtro.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <Paginacao
          pagina={pag.pagina}
          totalPaginas={pag.totalPaginas}
          intervalo={pag.intervalo}
          totalItens={pag.totalItens}
          aoMudar={pag.irPara}
          rotuloItem="clientes"
        />
      </div>

      <Sheet
        open={Boolean(selecionado)}
        onOpenChange={(v) => !v && setSelecionado(null)}
      >
        <SheetContent className="overflow-y-auto">
          {selecionado ? (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  {selecionado.nome}
                  {selecionado.assinaturaId ? (
                    <MarcaClube />
                  ) : null}
                </SheetTitle>
                <SheetDescription>
                  Cliente desde {shortDate(new Date(selecionado.clienteDesde))} ·{" "}
                  {selecionado.telefone}
                  {selecionado.assinaturaId
                    ? ` · ${planoDe(selecionado.assinaturaId)?.nome}`
                    : ""}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-4 pb-6">
                <div className="grid grid-cols-3 gap-3">
                  <Caixa rotulo="Visitas" valor={String(selecionado.visitas)} />
                  <Caixa
                    rotulo="Ticket"
                    valor={money(
                      selecionado.totalGasto / Math.max(1, selecionado.visitas),
                    )}
                  />
                  <Caixa
                    rotulo="A cada"
                    valor={`${selecionado.frequenciaMediaDias}d`}
                  />
                </div>

                {selecionado.observacao ? (
                  <p className="rounded-sm bg-muted px-3 py-2.5 text-sm">
                    {selecionado.observacao}
                  </p>
                ) : null}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      toast.success("Mensagem enviada no WhatsApp", {
                        description: `"${selecionado.nome.split(" ")[0]}, faz ${
                          selecionado.ultimaVisita
                            ? Math.round(
                                (hoje.getTime() -
                                  new Date(selecionado.ultimaVisita).getTime()) /
                                  86400000,
                              )
                            : 0
                        } dias que você não aparece. Separo um horário?"`,
                      })
                    }
                  >
                    Chamar no WhatsApp
                  </Button>
                  {!selecionado.assinaturaId ? (
                    <Button
                      className="flex-1"
                      onClick={() =>
                        toast.success("Convite para o Clube enviado", {
                          description:
                            "Link de assinatura do Clube Premium mandado para o cliente.",
                        })
                      }
                    >
                      Convidar p/ Clube
                    </Button>
                  ) : null}
                </div>

                <Separator />

                <div>
                  <p className="mb-3 text-sm font-medium">
                    Últimos atendimentos
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {historico.length ? (
                      historico.map((a) => (
                        <li
                          key={a.id}
                          className="flex items-center justify-between rounded-sm border px-3 py-2 text-sm"
                        >
                          <span className="tabular text-muted-foreground">
                            {shortDate(new Date(a.inicio))}
                          </span>
                          <span className="truncate px-2 text-muted-foreground">
                            {
                              barbeiros.find((b) => b.id === a.barbeiroId)
                                ?.apelido
                            }
                          </span>
                          <span className="tabular">
                            {a.viaAssinatura ? "Clube" : money(a.valor)}
                          </span>
                        </li>
                      ))
                    ) : (
                      <li className="text-sm text-muted-foreground">
                        Nenhum atendimento registrado ainda.
                      </li>
                    )}
                  </ul>
                </div>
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
