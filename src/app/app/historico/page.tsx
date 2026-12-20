"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useClienteAtual, useDemo } from "@/lib/demo/store";
import { money, shortDate } from "@/lib/format";
import { StatusAgendamentoBadge } from "@/components/navalha/badges";

export default function HistoricoPage() {
  const { agendamentos, servicos, barbeiros } = useDemo();
  const cliente = useClienteAtual();
  const [avaliados, setAvaliados] = useState<Record<string, number>>({});

  const passados = agendamentos
    .filter(
      (a) => a.clienteId === cliente.id && new Date(a.inicio) < new Date(),
    )
    .sort((a, b) => +new Date(b.inicio) - +new Date(a.inicio));

  const total = passados
    .filter((a) => a.status === "atendido")
    .reduce((s, a) => s + a.valor, 0);

  return (
    <div className="flex flex-col gap-5 p-4">
      <header>
        <h1 className="font-display text-2xl">Seu histórico</h1>
        <p className="text-sm text-muted-foreground">
          {passados.length} visitas · {money(total)} em serviços avulsos
        </p>
      </header>

      {passados.length ? (
        <ul className="flex flex-col gap-2">
          {passados.map((a) => {
            const nota = avaliados[a.id];
            return (
              <li key={a.id} className="flex flex-col gap-2 rounded-md border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {a.servicoIds
                        .map((id) => servicos.find((s) => s.id === id)?.nome)
                        .join(" + ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {shortDate(new Date(a.inicio))} ·{" "}
                      {barbeiros.find((b) => b.id === a.barbeiroId)?.apelido}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm tabular">
                      {a.viaAssinatura ? (
                        <Badge
                          variant="outline"
                          className="border-brand/40 bg-brand/10 text-brand"
                        >
                          Clube
                        </Badge>
                      ) : (
                        money(a.valor)
                      )}
                    </span>
                    <StatusAgendamentoBadge status={a.status} />
                  </div>
                </div>
                {a.status === "atendido" ? (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-label={`Dar ${n} estrelas`}
                        onClick={() => {
                          setAvaliados((v) => ({ ...v, [a.id]: n }));
                          toast.success("Obrigado pela avaliação!");
                        }}
                      >
                        <Star
                          className={cn(
                            "size-4",
                            nota && n <= nota
                              ? "fill-brand text-brand"
                              : "text-muted-foreground",
                          )}
                        />
                      </button>
                    ))}
                    <span className="ml-1 text-xs text-muted-foreground">
                      {nota ? "Avaliado" : "Como foi?"}
                    </span>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          Seu histórico aparece aqui depois do primeiro corte.
        </p>
      )}
    </div>
  );
}
