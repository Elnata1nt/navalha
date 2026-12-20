"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { money } from "@/lib/format";
import type { Insight } from "@/lib/demo/types";

const SEVERIDADE = {
  oportunidade: { rotulo: "Oportunidade", classe: "text-muted-foreground" },
  atencao: { rotulo: "Atenção", classe: "text-[var(--warning)]" },
  critico: { rotulo: "Perda ativa", classe: "text-[var(--critical)]" },
} as const;

export function InsightCard({
  insight,
  compacto,
}: {
  insight: Insight;
  compacto?: boolean;
}) {
  const aplicados = useDemo((s) => s.insightsAplicados);
  const aplicar = useDemo((s) => s.aplicarInsight);
  const plano = useDemo((s) => s.barbearia.plano);
  const { rotulo, classe } = SEVERIDADE[insight.severidade];
  const aplicado = aplicados.includes(insight.id);
  const bloqueado = insight.premium && plano === "essencial";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-sm border bg-card p-5",
        aplicado && "opacity-60",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className={cn("text-[11px] uppercase tracking-wider", classe)}>
          {rotulo}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular">
          {money(insight.impactoMensal)}/mês em jogo
        </span>
      </div>

      <div>
        <p className="text-sm font-medium leading-snug">{insight.titulo}</p>
        {!compacto ? (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {insight.descricao}
          </p>
        ) : null}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          {bloqueado
            ? "Disponível no plano Pro"
            : aplicado
              ? "Ação ativada"
              : "Ação em 1 clique"}
        </span>
        <Button
          size="sm"
          variant={aplicado || bloqueado ? "outline" : "default"}
          disabled={aplicado}
          onClick={() => {
            if (bloqueado) {
              toast.info("Recurso do plano Pro", {
                description: "Troque o plano em Meu plano Navalha para liberar.",
              });
              return;
            }
            aplicar(insight.id);
            toast.success(insight.acao, {
              description: `Estimativa de impacto: ${money(insight.impactoMensal)} por mês.`,
            });
          }}
        >
          {aplicado ? "Ativado" : insight.acao}
        </Button>
      </div>
    </div>
  );
}
