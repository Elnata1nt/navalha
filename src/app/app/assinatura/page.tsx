"use client";

import { X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useClienteAtual, useDemo } from "@/lib/demo/store";
import { money, shortDate } from "@/lib/format";
import { useAgora } from "@/components/navalha/client-only";

export default function AssinaturaPage() {
  const agora = useAgora();
  const {
    assinaturas,
    planosClube,
    agendamentos,
    assinarClube,
    cancelarAssinatura,
  } = useDemo();
  const cliente = useClienteAtual();

  const assinatura = assinaturas.find((a) => a.id === cliente.assinaturaId);
  const plano = planosClube.find((p) => p.id === assinatura?.planoClubeId);

  const visitasNoMes = agendamentos.filter(
    (a) =>
      a.clienteId === cliente.id &&
      a.status === "atendido" &&
      agora - new Date(a.inicio).getTime() < 30 * 86_400_000,
  ).length;

  const gastoAvulsoEstimado = Math.max(1, visitasNoMes) * 60;

  if (assinatura && plano) {
    const limite =
      plano.cortesInclusos === "ilimitado" ? null : plano.cortesInclusos;
    const economia = Math.max(
      0,
      (limite ?? 5) * 60 + 40 - plano.preco,
    );
    return (
      <div className="flex flex-col gap-5 p-4">
        <header>
          <h1 className="flex items-center gap-2 font-display text-2xl"> {plano.nome}
          </h1>
          <p className="text-sm text-muted-foreground">
            Assinante desde {shortDate(new Date(assinatura.inicio))}
          </p>
        </header>

        <section className="flex flex-col gap-3 rounded-md border border-brand/40 bg-brand/5 p-4">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-3xl">
              {money(plano.preco)}
              <span className="text-sm text-muted-foreground">/mês</span>
            </span>
            <Badge
              variant="outline"
              className="border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]"
            >
              Ativa
            </Badge>
          </div>
          {limite ? (
            <>
              <Progress value={(assinatura.usosNoCiclo / limite) * 100} />
              <p className="text-xs text-muted-foreground">
                {assinatura.usosNoCiclo} de {limite} cortes usados · próxima
                cobrança em {shortDate(new Date(assinatura.proximaCobranca))}
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Cortes ilimitados · próxima cobrança em{" "}
              {shortDate(new Date(assinatura.proximaCobranca))}
            </p>
          )}
        </section>

        <section className="rounded-md border p-4">
          <p className="text-sm font-medium">O que está incluso</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {plano.beneficios.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm">
                {b}
              </li>
            ))}
          </ul>
          <Separator className="my-3" />
          <p className="text-sm">
            Usando tudo do plano você economiza cerca de{" "}
            <strong className="tabular">{money(economia)}</strong> por mês em
            relação ao avulso.
          </p>
        </section>

        <section className="rounded-md border p-4">
          <p className="flex items-center gap-2 text-sm font-medium"> Últimas cobranças
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {Array.from({ length: Math.min(3, assinatura.cobrancasRealizadas) }).map(
              (_, i) => {
                const data = new Date(assinatura.proximaCobranca);
                data.setMonth(data.getMonth() - (i + 1));
                return (
                  <li
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground tabular">
                      {shortDate(data)}
                    </span>
                    <span className="tabular">{money(plano.preco)}</span>
                    <Badge variant="outline" className="text-[10px]">
                      Pago
                    </Badge>
                  </li>
                );
              },
            )}
          </ul>
        </section>

        <Button
          variant="ghost"
          className="text-muted-foreground"
          onClick={() => {
            cancelarAssinatura(assinatura.id);
            toast("Assinatura cancelada", {
              description: "Você segue com os benefícios até o fim do ciclo.",
            });
          }}
        >
          <X className="size-4" /> Cancelar assinatura
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 p-4">
      <header>
        <h1 className="flex items-center gap-2 font-display text-2xl"> Clube Dom Vito
        </h1>
        <p className="text-sm text-muted-foreground">
          Você vem a cada {cliente.frequenciaMediaDias} dias e gasta cerca de{" "}
          {money(gastoAvulsoEstimado)} por mês no avulso.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        {planosClube.map((p) => {
          const economia =
            (p.cortesInclusos === "ilimitado" ? 5 : p.cortesInclusos) * 60 -
            p.preco;
          return (
            <div
              key={p.id}
              className={cn(
                "flex flex-col gap-3 rounded-md border p-4",
                p.destaque && "border-brand/50 bg-brand/5",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{p.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.cortesInclusos === "ilimitado"
                      ? "Cortes ilimitados"
                      : `${p.cortesInclusos} cortes por mês`}
                  </p>
                </div>
                {p.destaque ? (
                  <Badge className="bg-brand text-primary-foreground">
                    Mais escolhido
                  </Badge>
                ) : null}
              </div>
              <p className="font-display text-3xl">
                {money(p.preco)}
                <span className="text-sm text-muted-foreground">/mês</span>
              </p>
              <ul className="flex flex-col gap-1.5">
                {p.beneficios.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm">
                    {b}
                  </li>
                ))}
              </ul>
              {economia > 0 ? (
                <p className="text-xs text-[var(--good)]">
                  Economia de até {money(economia)} por mês
                </p>
              ) : null}
              <Button
                variant={p.destaque ? "default" : "outline"}
                onClick={() => {
                  assinarClube(cliente.id, p.id);
                  toast.success(`Bem-vindo ao ${p.nome}!`, {
                    description: "Seus próximos cortes já entram inclusos.",
                  });
                }}
              >
                Assinar {p.nome}
              </Button>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Cancela quando quiser, direto por aqui. Sem fidelidade.
      </p>
    </div>
  );
}
