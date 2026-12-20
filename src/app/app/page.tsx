"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useClienteAtual, useDemo } from "@/lib/demo/store";
import { fullDate, hhmm, initials, money, firstName } from "@/lib/format";
import { useAgora } from "@/components/navalha/client-only";

export default function AppInicio() {
  const agora = useAgora();
  const {
    agendamentos,
    servicos,
    barbeiros,
    barbearia,
    assinaturas,
    planosClube,
  } = useDemo();
  const cliente = useClienteAtual();

  const meus = agendamentos
    .filter((a) => a.clienteId === cliente.id)
    .sort((a, b) => +new Date(a.inicio) - +new Date(b.inicio));
  const proximo = meus.find(
    (a) =>
      new Date(a.inicio).getTime() > agora &&
      a.status !== "cancelado" &&
      a.status !== "falta",
  );
  const assinatura = assinaturas.find((a) => a.id === cliente.assinaturaId);
  const plano = planosClube.find((p) => p.id === assinatura?.planoClubeId);

  const servicoNome = (ids: string[]) =>
    ids
      .map((id) => servicos.find((s) => s.id === id)?.nome)
      .filter(Boolean)
      .join(" + ");

  const limite =
    plano?.cortesInclusos === "ilimitado" ? null : (plano?.cortesInclusos ?? 0);

  return (
    <div className="flex flex-col gap-5 p-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Olá, {firstName(cliente.nome)}
          </p>
          <h1 className="font-display text-2xl leading-tight">
            {barbearia.nome}
          </h1>
        </div>
        <Avatar className="size-11">
          <AvatarFallback className="bg-brand/15 text-brand">
            {initials(cliente.nome)}
          </AvatarFallback>
        </Avatar>
      </header>

      {proximo ? (
        <section className="overflow-hidden rounded-md border bg-card">
          <div className="flex items-center justify-between gap-2 border-b bg-brand/10 px-4 py-2">
            <span className="text-xs font-medium text-brand">
              Seu próximo horário
            </span>
            <Badge variant="outline" className="border-brand/40 text-brand">
              {proximo.status === "aguardando" ? "A confirmar" : "Confirmado"}
            </Badge>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl leading-none">
                {hhmm(new Date(proximo.inicio))}
              </span>
              <span className="text-sm text-muted-foreground first-letter:uppercase">
                {fullDate(new Date(proximo.inicio))}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              {servicoNome(proximo.servicoIds)}
              <span className="text-muted-foreground">·</span>
              {barbeiros.find((b) => b.id === proximo.barbeiroId)?.apelido}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {barbearia.endereco}
            </div>
            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-sm">
                {proximo.viaAssinatura ? (
                  <span className="font-medium text-brand">
                    Incluso no seu Clube
                  </span>
                ) : (
                  <span className="font-medium tabular">
                    {money(proximo.valor)}
                  </span>
                )}
              </span>
              <Button variant="outline" size="sm" asChild>
                <Link href="/app/agendar">Remarcar</Link>
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-md border border-dashed p-6 text-center">
          <p className="text-sm font-medium">Nenhum horário marcado</p>
          <p className="mb-3 text-sm text-muted-foreground">
            Seu último corte foi há{" "}
            {cliente.ultimaVisita
              ? Math.round(
                  (agora - new Date(cliente.ultimaVisita).getTime()) /
                    86_400_000,
                )
              : "—"}{" "}
            dias.
          </p>
          <Button asChild>
            <Link href="/app/agendar"> Agendar agora
            </Link>
          </Button>
        </section>
      )}

      {assinatura && plano ? (
        <Link
          href="/app/assinatura"
          className="flex flex-col gap-3 rounded-md border border-brand/40 bg-brand/5 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium"> {plano.nome}
            </span>
          </div>
          {limite ? (
            <>
              <Progress value={(assinatura.usosNoCiclo / limite) * 100} />
              <p className="text-xs text-muted-foreground">
                {assinatura.usosNoCiclo} de {limite} cortes usados neste ciclo ·
                renova em{" "}
                {new Date(assinatura.proximaCobranca).toLocaleDateString(
                  "pt-BR",
                  { day: "2-digit", month: "2-digit" },
                )}
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Cortes ilimitados · {assinatura.usosNoCiclo} usados neste ciclo
            </p>
          )}
        </Link>
      ) : (
        <Link
          href="/app/assinatura"
          className="flex items-center gap-3 rounded-md border border-dashed p-4"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Vale a pena assinar o Clube?</p>
            <p className="text-xs text-muted-foreground">
              Você vem a cada {cliente.frequenciaMediaDias} dias. No Clube
              Premium pagaria menos pelo mesmo corte.
            </p>
          </div>
        </Link>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Agendar direto
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {servicos.slice(0, 4).map((s) => (
            <Link
              key={s.id}
              href={`/app/agendar?servico=${s.id}`}
              className="flex flex-col gap-0.5 rounded-md border p-3 transition-colors hover:bg-accent"
            >
              <span className="text-sm font-medium">{s.nome}</span>
              <span className="text-xs text-muted-foreground">
                {s.duracaoMin} min ·{" "}
                {cliente.assinaturaId ? "Incluso" : money(s.preco)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Quem corta hoje
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {barbeiros.map((b) => (
            <div
              key={b.id}
              className="flex w-24 shrink-0 flex-col items-center gap-1.5 rounded-md border p-3 text-center"
            >
              <Avatar className="size-12">
                <AvatarFallback>{initials(b.nome)}</AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium">{b.apelido}</span>
              <span className="text-[11px] text-muted-foreground">
                ★ {b.notaMedia}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
