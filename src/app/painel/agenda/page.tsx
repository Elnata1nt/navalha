"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { agendamentosDoDia, resumoDoDia } from "@/lib/demo/metrics";
import { hhmm, initials, money } from "@/lib/format";
import { NovoAgendamento } from "@/components/navalha/novo-agendamento";
import {
  MarcaClube,
  OrigemTexto,
  StatusAgendamentoBadge,
} from "@/components/navalha/badges";
import type { Agendamento, StatusAgendamento } from "@/lib/demo/types";

const PX_POR_HORA = 92;

export default function AgendaPage() {
  const {
    agendamentos,
    barbeiros,
    barbearia,
    servicos,
    clientes,
    vendas,
    mudarStatus,
  } = useDemo();

  const [offset, setOffset] = useState(0);
  const [selecionado, setSelecionado] = useState<Agendamento | null>(null);
  const [novoAberto, setNovoAberto] = useState(false);
  const [slotInicial, setSlotInicial] = useState<{
    barbeiroId: string;
    hora: Date;
  } | null>(null);

  const dia = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return d;
  }, [offset]);

  const doDia = agendamentosDoDia(agendamentos, dia);
  const resumo = resumoDoDia(agendamentos, vendas, barbeiros, barbearia, servicos, dia);
  const horas = Array.from(
    { length: barbearia.fechaAs - barbearia.abreAs },
    (_, i) => barbearia.abreAs + i,
  );

  const agoraTopo = (() => {
    const agora = new Date();
    if (agora.toDateString() !== dia.toDateString()) return null;
    const minutos = agora.getHours() * 60 + agora.getMinutes();
    const base = barbearia.abreAs * 60;
    if (minutos < base || minutos > barbearia.fechaAs * 60) return null;
    return ((minutos - base) / 60) * PX_POR_HORA;
  })();

  function posicao(a: Agendamento) {
    const inicio = new Date(a.inicio);
    const fim = new Date(a.fim);
    const minutosInicio =
      inicio.getHours() * 60 + inicio.getMinutes() - barbearia.abreAs * 60;
    const duracao = (fim.getTime() - inicio.getTime()) / 60_000;
    return {
      top: (minutosInicio / 60) * PX_POR_HORA,
      height: Math.max(26, (duracao / 60) * PX_POR_HORA - 4),
    };
  }

  const clienteDe = (id: string) => clientes.find((c) => c.id === id);
  const servicoNomes = (a: Agendamento) =>
    a.servicoIds
      .map((id) => servicos.find((s) => s.id === id)?.nome)
      .filter(Boolean)
      .join(" + ");

  const ACOES: { status: StatusAgendamento; rotulo: string }[] = [
    { status: "confirmado", rotulo: "Confirmar" },
    { status: "em-atendimento", rotulo: "Iniciar atendimento" },
    { status: "falta", rotulo: "Marcar falta" },
    { status: "cancelado", rotulo: "Cancelar" },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Dia anterior"
            onClick={() => setOffset((o) => o - 1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant={offset === 0 ? "secondary" : "outline"}
            onClick={() => setOffset(0)}
          >
            Hoje
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Próximo dia"
            onClick={() => setOffset((o) => o + 1)}
          >
            <ChevronRight className="size-4" />
          </Button>
          <div className="ml-2">
            <h1 className="text-lg font-semibold leading-tight first-letter:uppercase">
              {dia.toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "2-digit",
                month: "long",
              })}
            </h1>
            <p className="text-xs text-muted-foreground">
              {doDia.length} agendamentos · {resumo.horasVagas.toFixed(1)}h livres
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-lg border px-3 py-1.5 text-sm md:flex">
            <span className="font-medium tabular">
              {resumo.ocupacaoPercent.toFixed(0)}%
            </span>
            <span className="text-muted-foreground">de ocupação</span>
          </div>
          <Button
            onClick={() => {
              setSlotInicial(null);
              setNovoAberto(true);
            }}
          > Novo agendamento
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border bg-card">
        <div className="min-w-[760px]">
          <div
            className="grid border-b bg-muted/40"
            style={{
              gridTemplateColumns: `64px repeat(${barbeiros.length}, minmax(0,1fr))`,
            }}
          >
            <div />
            {barbeiros.map((b) => {
              const seus = doDia.filter(
                (a) =>
                  a.barbeiroId === b.id &&
                  a.status !== "cancelado" &&
                  a.status !== "falta",
              );
              return (
                <div
                  key={b.id}
                  className="flex items-center gap-2 border-l px-3 py-2.5"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="text-[11px]">
                      {initials(b.nome)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                      <span
                        aria-hidden
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: b.cor }}
                      />
                      {b.apelido}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {seus.length} horários
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="relative grid"
            style={{
              gridTemplateColumns: `64px repeat(${barbeiros.length}, minmax(0,1fr))`,
              height: horas.length * PX_POR_HORA,
            }}
          >
            <div className="relative">
              {horas.map((h, i) => (
                <div
                  key={h}
                  className="absolute right-2 -translate-y-1/2 text-[11px] text-muted-foreground tabular"
                  style={{ top: i * PX_POR_HORA }}
                >
                  {String(h).padStart(2, "0")}:00
                </div>
              ))}
            </div>

            {barbeiros.map((b) => (
              <div
                key={b.id}
                className="relative border-l grade-agenda"
                style={{ backgroundSize: `100% ${PX_POR_HORA}px` }}
              >
                {horas.map((h, i) => (
                  <button
                    key={h}
                    type="button"
                    aria-label={`Encaixar ${b.apelido} às ${h}:00`}
                    className="group absolute inset-x-1 cursor-pointer rounded-md transition-colors hover:bg-accent/60"
                    style={{ top: i * PX_POR_HORA, height: PX_POR_HORA }}
                    onClick={() => {
                      const hora = new Date(dia);
                      hora.setHours(h, 0, 0, 0);
                      setSlotInicial({ barbeiroId: b.id, hora });
                      setNovoAberto(true);
                    }}
                  >
                    <Plus className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                ))}

                {doDia
                  .filter((a) => a.barbeiroId === b.id)
                  .map((a) => {
                    const { top, height } = posicao(a);
                    const cancelado =
                      a.status === "cancelado" || a.status === "falta";
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelecionado(a)}
                        style={{
                          top,
                          height,
                          borderLeftColor: cancelado ? undefined : b.cor,
                          background: cancelado
                            ? undefined
                            : `color-mix(in srgb, ${b.cor} 9%, var(--card))`,
                        }}
                        className={cn(
                          "absolute inset-x-1 overflow-hidden rounded-sm border border-l-[3px] px-2 py-1 text-left transition-colors hover:brightness-110",
                          a.status === "em-atendimento" && "ring-1 ring-inset ring-foreground/30",
                          cancelado &&
                            "border-dashed bg-transparent text-muted-foreground",
                        )}
                      >
                        <p
                          className={cn(
                            "truncate text-xs font-medium",
                            cancelado && "line-through",
                          )}
                        >
                          {clienteDe(a.clienteId)?.nome}
                        </p>
                        {height > 42 ? (
                          <p className="truncate text-[11px] text-muted-foreground">
                            {hhmm(new Date(a.inicio))} · {servicoNomes(a)}
                          </p>
                        ) : null}
                        {height > 66 ? (
                          <p className="mt-0.5 text-[11px] font-medium tabular">
                            {a.viaAssinatura ? "Clube" : money(a.valor)}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
              </div>
            ))}

            {agoraTopo !== null ? (
              <div
                className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                style={{ top: agoraTopo, left: 64 }}
              >
                <span className="size-2 rounded-full bg-[var(--critical)]" />
                <span className="h-px flex-1 bg-[var(--critical)]" />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <NovoAgendamento
        dia={dia}
        aberto={novoAberto}
        aoMudarAberto={setNovoAberto}
        barbeiroInicial={slotInicial?.barbeiroId}
        horaInicial={slotInicial?.hora}
      />

      <Sheet
        open={Boolean(selecionado)}
        onOpenChange={(v) => !v && setSelecionado(null)}
      >
        <SheetContent className="flex flex-col gap-0 overflow-y-auto">
          {selecionado ? (
            <>
              <SheetHeader>
                <SheetTitle>{clienteDe(selecionado.clienteId)?.nome}</SheetTitle>
                <SheetDescription>
                  {servicoNomes(selecionado)} ·{" "}
                  {hhmm(new Date(selecionado.inicio))} às{" "}
                  {hhmm(new Date(selecionado.fim))}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-4 px-4 pb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusAgendamentoBadge status={selecionado.status} />
                  <OrigemTexto origem={selecionado.origem} />
                  {selecionado.viaAssinatura ? <MarcaClube /> : null}
                </div>

                <div className="rounded-lg border p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Barbeiro</span>
                    <span className="font-medium">
                      {
                        barbeiros.find((b) => b.id === selecionado.barbeiroId)
                          ?.nome
                      }
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Valor</span>
                    <span className="font-medium tabular">
                      {selecionado.viaAssinatura
                        ? "Incluso"
                        : money(selecionado.valor)}
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Telefone</span>
                    <span className="tabular">
                      {clienteDe(selecionado.clienteId)?.telefone}
                    </span>
                  </div>
                </div>

                {selecionado.observacao ? (
                  <p className="rounded-lg bg-muted p-3 text-sm">
                    {selecionado.observacao}
                  </p>
                ) : null}

                <div className="grid grid-cols-2 gap-2">
                  {ACOES.map(({ status, rotulo }) => (
                    <Button
                      key={status}
                      variant={status === "cancelado" ? "outline" : "secondary"}
                      size="sm"
                      disabled={selecionado.status === status}
                      onClick={() => {
                        mudarStatus(selecionado.id, status);
                        setSelecionado({ ...selecionado, status });
                        toast.success(`${rotulo}: ${clienteDe(selecionado.clienteId)?.nome}`);
                      }}
                    >
                      {rotulo}
                    </Button>
                  ))}
                </div>

                <Button asChild>
                  <Link href={`/painel/pdv?agendamento=${selecionado.id}`}> Abrir comanda no PDV
                  </Link>
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
