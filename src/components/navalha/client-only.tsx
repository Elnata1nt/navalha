"use client";

import { useSyncExternalStore } from "react";

const semInscricao = () => () => {};

/**
 * `true` só depois da hidratação. Usa useSyncExternalStore em vez de
 * setState em efeito — o estado da demo vive no cliente e várias telas
 * dependem da hora atual.
 */
export function useMontado() {
  return useSyncExternalStore(
    semInscricao,
    () => true,
    () => false,
  );
}

export function ClientOnly({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const montado = useMontado();
  return <>{montado ? children : fallback}</>;
}

/**
 * "Agora" arredondado para o minuto: um valor estável dentro do render e que
 * se atualiza sozinho, para a linha do horário atual andar na agenda sem
 * tornar o componente impuro.
 */
const relogio = {
  inscrever(aoMudar: () => void) {
    const id = window.setInterval(aoMudar, 30_000);
    return () => window.clearInterval(id);
  },
  agora: () => Math.floor(Date.now() / 60_000) * 60_000,
};

export function useAgora() {
  return useSyncExternalStore(relogio.inscrever, relogio.agora, () => 0);
}
