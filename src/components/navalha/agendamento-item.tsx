"use client";

import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { hhmm, money } from "@/lib/format";
import { MarcaClube, OrigemTexto, StatusAgendamentoBadge } from "./badges";
import type { Agendamento } from "@/lib/demo/types";

export function AgendamentoItem({
  agendamento,
  acao,
  className,
}: {
  agendamento: Agendamento;
  acao?: React.ReactNode;
  className?: string;
}) {
  const cliente = useDemo((s) =>
    s.clientes.find((c) => c.id === agendamento.clienteId),
  );
  const barbeiro = useDemo((s) =>
    s.barbeiros.find((b) => b.id === agendamento.barbeiroId),
  );
  const servicos = useDemo((s) =>
    agendamento.servicoIds
      .map((id) => s.servicos.find((x) => x.id === id)?.nome)
      .filter(Boolean)
      .join(" + "),
  );

  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-sm border bg-card px-4 py-3",
        className,
      )}
    >
      <div className="flex w-12 shrink-0 flex-col">
        <span className="text-sm font-medium tabular">
          {hhmm(new Date(agendamento.inicio))}
        </span>
        <span className="text-[11px] text-muted-foreground tabular">
          {hhmm(new Date(agendamento.fim))}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm">{cliente?.nome}</span>
          {agendamento.viaAssinatura ? <MarcaClube /> : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span className="truncate">{servicos}</span>
          <span aria-hidden>·</span>
          <span>{barbeiro?.apelido}</span>
          <span aria-hidden>·</span>
          <OrigemTexto origem={agendamento.origem} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden text-sm tabular sm:block">
          {agendamento.viaAssinatura ? "Incluso" : money(agendamento.valor)}
        </span>
        <StatusAgendamentoBadge status={agendamento.status} />
        {acao}
      </div>
    </div>
  );
}
