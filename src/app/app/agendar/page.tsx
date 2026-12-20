"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useClienteAtual, useDemo } from "@/lib/demo/store";
import { horariosLivres } from "@/lib/demo/metrics";
import { dayLabel, hhmm, initials, money } from "@/lib/format";

const PASSOS = ["Serviço", "Barbeiro", "Horário", "Pronto"];

function AgendarConteudo() {
  const router = useRouter();
  const params = useSearchParams();
  const { servicos, barbeiros, agendamentos, barbearia, agendar } = useDemo();
  const cliente = useClienteAtual();

  const [passo, setPasso] = useState(params.get("servico") ? 1 : 0);
  const [servicoId, setServicoId] = useState(
    params.get("servico") ?? servicos[0].id,
  );
  const [barbeiroId, setBarbeiroId] = useState<string | null>(null);
  const [diaOffset, setDiaOffset] = useState(0);
  const [horario, setHorario] = useState<string | null>(null);
  const [observacao, setObservacao] = useState("");

  const servico = servicos.find((s) => s.id === servicoId)!;
  const assinante = Boolean(cliente.assinaturaId);

  const dias = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + i);
        return d;
      }).filter((d) => d.getDay() !== 0),
    [],
  );

  const dia = dias[diaOffset] ?? dias[0];

  const slots = useMemo(() => {
    if (!barbeiroId) return [];
    return horariosLivres(
      agendamentos,
      barbeiroId,
      dia,
      barbearia,
      servico.duracaoMin,
    );
  }, [agendamentos, barbeiroId, dia, barbearia, servico.duracaoMin]);

  /** Procura de verdade o primeiro horário livre de toda a equipe. */
  function maisCedo() {
    for (let i = 0; i < dias.length; i += 1) {
      const candidatos = barbeiros
        .map((b) => ({
          barbeiro: b,
          slot: horariosLivres(
            agendamentos,
            b.id,
            dias[i],
            barbearia,
            servico.duracaoMin,
          )[0],
        }))
        .filter((c) => c.slot)
        .sort((a, b) => a.slot!.getTime() - b.slot!.getTime());
      if (candidatos.length) {
        setBarbeiroId(candidatos[0].barbeiro.id);
        setDiaOffset(i);
        setHorario(candidatos[0].slot!.toISOString());
        setPasso(2);
        return;
      }
    }
    setBarbeiroId(barbeiros[0].id);
    setPasso(2);
  }

  function confirmar() {
    if (!barbeiroId || !horario) return;
    agendar({
      clienteId: cliente.id,
      barbeiroId,
      servicoIds: [servicoId],
      inicio: new Date(horario),
      origem: "app-cliente",
      observacao: observacao || undefined,
    });
    setPasso(3);
    toast.success("Horário confirmado!");
  }

  return (
    <div className="flex flex-col gap-5 p-4">
      <header className="flex items-center gap-2">
        {passo > 0 && passo < 3 ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Voltar"
            onClick={() => setPasso((p) => p - 1)}
          >
            <ChevronLeft className="size-5" />
          </Button>
        ) : null}
        <div>
          <h1 className="font-display text-2xl leading-tight">
            {passo === 3 ? "Tudo certo" : "Agendar horário"}
          </h1>
          <p className="text-xs text-muted-foreground">
            Passo {Math.min(passo + 1, 4)} de 4 · {PASSOS[passo]}
          </p>
        </div>
      </header>

      <div className="flex gap-1.5">
        {PASSOS.map((p, i) => (
          <div
            key={p}
            className={cn(
              "h-1 flex-1 rounded-full",
              i <= passo ? "bg-brand" : "bg-muted",
            )}
          />
        ))}
      </div>

      {passo === 0 ? (
        <div className="flex flex-col gap-2">
          {servicos.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setServicoId(s.id);
                setPasso(1);
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-md border p-3.5 text-left transition-colors hover:bg-accent",
                servicoId === s.id && "border-primary",
              )}
            >
              <div>
                <p className="text-sm font-medium">{s.nome}</p>
                <p className="text-xs text-muted-foreground">
                  {s.duracaoMin} minutos
                </p>
              </div>
              <span className="text-sm font-medium tabular">
                {assinante ? (
                  <span className="text-brand">Incluso</span>
                ) : (
                  money(s.preco)
                )}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {passo === 1 ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={maisCedo}
            className="rounded-md border border-dashed p-3.5 text-left text-sm transition-colors hover:bg-accent"
          >
            <p className="font-medium">Tanto faz, quero o mais cedo</p>
            <p className="text-xs text-muted-foreground">
              O Navalha escolhe quem tiver o primeiro horário livre.
            </p>
          </button>
          {barbeiros.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBarbeiroId(b.id);
                setPasso(2);
              }}
              className={cn(
                "flex items-center gap-3 rounded-md border p-3 text-left transition-colors hover:bg-accent",
                barbeiroId === b.id && "border-primary",
              )}
            >
              <Avatar className="size-11">
                <AvatarFallback>{initials(b.nome)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{b.nome}</p>
                <p className="text-xs text-muted-foreground">
                  {b.especialidades.join(" · ")}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                ★ {b.notaMedia}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {passo === 2 ? (
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {dias.map((d, i) => (
              <button
                key={d.toISOString()}
                type="button"
                onClick={() => {
                  setDiaOffset(i);
                  setHorario(null);
                }}
                className={cn(
                  "flex w-16 shrink-0 flex-col items-center rounded-md border px-2 py-2.5 text-xs transition-colors",
                  diaOffset === i
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:bg-accent",
                )}
              >
                <span className="opacity-70">
                  {d.toLocaleDateString("pt-BR", { weekday: "short" })}
                </span>
                <span className="text-lg font-semibold leading-tight tabular">
                  {d.getDate()}
                </span>
              </button>
            ))}
          </div>

          {slots.length ? (
            <div className="grid grid-cols-4 gap-2">
              {slots.map((s) => {
                const iso = s.toISOString();
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setHorario(iso)}
                    className={cn(
                      "rounded-lg border py-2.5 text-sm font-medium tabular transition-colors",
                      horario === iso
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-accent",
                    )}
                  >
                    {hhmm(s)}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              Sem horário livre nesse dia. Tente o próximo.
            </p>
          )}

          <Textarea
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Alguma observação para o barbeiro?"
            rows={2}
          />

          <div className="sticky bottom-2 flex flex-col gap-2 rounded-md border bg-card p-3 shadow-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{servico.nome}</span>
              <span className="font-medium tabular">
                {assinante ? "Incluso no Clube" : money(servico.preco)}
              </span>
            </div>
            {horario ? (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Quando</span>
                <span className="font-medium">
                  {dayLabel(dia)} às {hhmm(new Date(horario))}
                </span>
              </div>
            ) : null}
            <Button disabled={!horario} onClick={confirmar} size="lg">
              Confirmar horário
            </Button>
          </div>
        </div>
      ) : null}

      {passo === 3 ? (
        <div className="flex flex-col items-center gap-4 rounded-md border bg-card p-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-[var(--good)]/15">
          </span>
          <div>
            <p className="font-display text-2xl">Horário confirmado</p>
            <p className="text-sm text-muted-foreground">
              {servico.nome} com{" "}
              {barbeiros.find((b) => b.id === barbeiroId)?.apelido} ·{" "}
              {horario ? `${dayLabel(dia)} às ${hhmm(new Date(horario))}` : ""}
            </p>
          </div>
          {assinante ? (
            <Badge
              variant="outline"
              className="gap-1 border-brand/40 bg-brand/10 text-brand"
            > Incluso na sua assinatura
            </Badge>
          ) : null}
          <p className="text-xs text-muted-foreground">
            Você recebe um lembrete no WhatsApp 2 horas antes.
          </p>
          <div className="flex w-full gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setPasso(0);
                setHorario(null);
                setBarbeiroId(null);
              }}
            >
              Marcar outro
            </Button>
            <Button className="flex-1" onClick={() => router.push("/app")}>
              Ver meu horário
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AgendarPage() {
  return (
    <Suspense fallback={null}>
      <AgendarConteudo />
    </Suspense>
  );
}
