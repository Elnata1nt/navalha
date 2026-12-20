"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Paginação derivada: a página corrente é sempre recortada ao total atual,
 * então filtrar a lista não deixa o usuário numa página que não existe mais.
 */
export function usePaginacao<T>(itens: T[], porPagina = 12) {
  const [paginaBruta, setPaginaBruta] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(itens.length / porPagina));
  const pagina = Math.min(paginaBruta, totalPaginas);
  const inicio = (pagina - 1) * porPagina;

  return {
    pagina,
    totalPaginas,
    irPara: (p: number) =>
      setPaginaBruta(Math.min(Math.max(1, p), totalPaginas)),
    intervalo: [inicio + 1, Math.min(inicio + porPagina, itens.length)] as const,
    totalItens: itens.length,
    itensDaPagina: itens.slice(inicio, inicio + porPagina),
  };
}

export function Paginacao({
  pagina,
  totalPaginas,
  intervalo,
  totalItens,
  aoMudar,
  rotuloItem = "registros",
}: {
  pagina: number;
  totalPaginas: number;
  intervalo: readonly [number, number];
  totalItens: number;
  aoMudar: (p: number) => void;
  rotuloItem?: string;
}) {
  if (totalItens === 0) return null;

  const paginas = janela(pagina, totalPaginas);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
      <p className="text-xs text-muted-foreground tabular">
        {intervalo[0]}–{intervalo[1]} de {totalItens} {rotuloItem}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={pagina === 1}
          onClick={() => aoMudar(pagina - 1)}
        >
          Anterior
        </Button>
        {paginas.map((p, i) =>
          p === null ? (
            <span
              key={`gap-${i}`}
              className="px-1 text-xs text-muted-foreground"
              aria-hidden
            >
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === pagina ? "secondary" : "ghost"}
              size="sm"
              aria-current={p === pagina ? "page" : undefined}
              className="min-w-7 tabular"
              onClick={() => aoMudar(p)}
            >
              {p}
            </Button>
          ),
        )}
        <Button
          variant="ghost"
          size="sm"
          disabled={pagina === totalPaginas}
          onClick={() => aoMudar(pagina + 1)}
        >
          Próxima
        </Button>
      </div>
    </div>
  );
}

/** Primeira, última, atual e vizinhas — com reticências no meio. */
function janela(atual: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, atual, atual - 1, atual + 1]);
  const ordenadas = [...paginas]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const saida: (number | null)[] = [];
  let anterior = 0;
  for (const p of ordenadas) {
    if (anterior && p - anterior > 1) saida.push(null);
    saida.push(p);
    anterior = p;
  }
  return saida;
}
