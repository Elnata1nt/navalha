"use client";

import { create, type StateCreator } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { decomporPagamento } from "./pricing";
import {
  HOJE,
  AGENDAMENTOS,
  ASSINATURAS,
  BARBEARIA,
  BARBEIROS,
  CLIENTES,
  CONVERSAS_IA,
  INSIGHTS,
  PLANOS_CLUBE,
  PRODUTOS,
  SERVICOS,
  VENDAS,
} from "./seed";
import type {
  AddonId,
  Agendamento,
  Assinatura,
  Barbearia,
  Barbeiro,
  Cliente,
  ConversaIA,
  Insight,
  ItemVenda,
  MetodoPagamento,
  PlanoClube,
  PlanoSaaSId,
  Produto,
  Servico,
  StatusAgendamento,
  Venda,
} from "./types";

export interface DemoState {
  barbearia: Barbearia;
  barbeiros: Barbeiro[];
  servicos: Servico[];
  produtos: Produto[];
  planosClube: PlanoClube[];
  clientes: Cliente[];
  agendamentos: Agendamento[];
  assinaturas: Assinatura[];
  vendas: Venda[];
  insights: Insight[];
  conversasIa: ConversaIA[];
  /** cliente logado no app (PWA) */
  clienteAtualId: string;
  insightsAplicados: string[];
  /** dia em que a semente foi gerada — invalida sessão de ontem */
  diaDaSemente: string;

  agendar: (input: {
    clienteId: string;
    barbeiroId: string;
    servicoIds: string[];
    inicio: Date;
    origem: Agendamento["origem"];
    observacao?: string;
  }) => Agendamento;
  mudarStatus: (agendamentoId: string, status: StatusAgendamento) => void;
  fecharComanda: (input: {
    agendamentoId: string | null;
    clienteId: string | null;
    barbeiroId: string;
    itens: ItemVenda[];
    desconto: number;
    metodo: MetodoPagamento;
  }) => Venda;
  assinarClube: (clienteId: string, planoClubeId: string) => Assinatura;
  cancelarAssinatura: (assinaturaId: string) => void;
  aplicarInsight: (insightId: string) => void;
  trocarPlano: (plano: PlanoSaaSId) => void;
  alternarAddon: (addon: AddonId) => void;
  definirClienteAtual: (clienteId: string) => void;
  resetarDemo: () => void;
}

/** Cópia profunda do seed — toda mutação da demo acontece sobre esta cópia. */
function estadoInicial() {
  return structuredClone({
    barbearia: BARBEARIA,
    barbeiros: BARBEIROS,
    servicos: SERVICOS,
    produtos: PRODUTOS,
    planosClube: PLANOS_CLUBE,
    clientes: CLIENTES,
    agendamentos: AGENDAMENTOS,
    assinaturas: ASSINATURAS,
    vendas: VENDAS,
    insights: INSIGHTS,
    conversasIa: CONVERSAS_IA,
    clienteAtualId: "cl2",
    insightsAplicados: [] as string[],
    diaDaSemente: HOJE.toISOString(),
  });
}

/**
 * O contador zera a cada recarga, mas o estado persistido sobrevive — sem um
 * prefixo de sessão o próximo id colidiria com um já guardado.
 */
const SESSAO = Date.now().toString(36).slice(-5);
let seqId = 0;
const novoId = (prefixo: string) => `${prefixo}-${SESSAO}-${(seqId += 1)}`;

const criarEstado: StateCreator<DemoState> = (set, get) => ({
  ...estadoInicial(),

  agendar: ({ clienteId, barbeiroId, servicoIds, inicio, origem, observacao }) => {
    const { servicos } = get();
    const escolhidos = servicoIds
      .map((id) => servicos.find((s) => s.id === id))
      .filter((s): s is Servico => Boolean(s));
    const duracao = escolhidos.reduce((s, srv) => s + srv.duracaoMin, 0) || 30;
    const valor = escolhidos.reduce((s, srv) => s + srv.preco, 0);
    const cliente = get().clientes.find((c) => c.id === clienteId);
    const viaAssinatura = Boolean(cliente?.assinaturaId);
    const ag: Agendamento = {
      id: novoId("ag"),
      clienteId,
      barbeiroId,
      servicoIds,
      inicio: inicio.toISOString(),
      fim: new Date(inicio.getTime() + duracao * 60_000).toISOString(),
      status: "confirmado",
      origem,
      valor: viaAssinatura ? 0 : valor,
      viaAssinatura,
      observacao,
    };
    set((s) => ({
      agendamentos: [...s.agendamentos, ag].sort(
        (a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime(),
      ),
    }));
    return ag;
  },

  mudarStatus: (agendamentoId, status) =>
    set((s) => ({
      agendamentos: s.agendamentos.map((a) =>
        a.id === agendamentoId ? { ...a, status } : a,
      ),
    })),

  fecharComanda: ({ agendamentoId, clienteId, barbeiroId, itens, desconto, metodo }) => {
    const bruto = itens.reduce((s, i) => s + i.valorUnitario * i.quantidade, 0);
    const total = Math.max(0, bruto - desconto);
    const d = decomporPagamento(total, metodo);
    const venda: Venda = {
      id: novoId("v"),
      data: new Date().toISOString(),
      clienteId,
      barbeiroId,
      agendamentoId,
      itens,
      desconto,
      total,
      metodo,
      custoTransacao: d.custoTransacao,
      receitaNavalha: d.receitaNavalha,
      liquidoBarbearia: d.liquidoBarbearia,
    };
    set((s) => ({
      vendas: [venda, ...s.vendas],
      agendamentos: agendamentoId
        ? s.agendamentos.map((a) =>
            a.id === agendamentoId ? { ...a, status: "atendido" as const } : a,
          )
        : s.agendamentos,
      produtos: s.produtos.map((p) => {
        const item = itens.find((i) => i.tipo === "produto" && i.refId === p.id);
        return item ? { ...p, estoque: Math.max(0, p.estoque - item.quantidade) } : p;
      }),
      clientes: s.clientes.map((c) =>
        c.id === clienteId
          ? {
              ...c,
              visitas: c.visitas + 1,
              totalGasto: c.totalGasto + total,
              ultimaVisita: new Date().toISOString(),
              tags: c.tags.filter((t) => t !== "inativo" && t !== "em risco"),
            }
          : c,
      ),
    }));
    return venda;
  },

  assinarClube: (clienteId, planoClubeId) => {
    const prox = new Date();
    prox.setMonth(prox.getMonth() + 1);
    const assinatura: Assinatura = {
      id: novoId("as"),
      clienteId,
      planoClubeId,
      status: "ativa",
      inicio: new Date().toISOString(),
      proximaCobranca: prox.toISOString(),
      cobrancasRealizadas: 1,
      usosNoCiclo: 0,
    };
    set((s) => ({
      assinaturas: [...s.assinaturas, assinatura],
      clientes: s.clientes.map((c) =>
        c.id === clienteId ? { ...c, assinaturaId: assinatura.id } : c,
      ),
    }));
    return assinatura;
  },

  cancelarAssinatura: (assinaturaId) =>
    set((s) => ({
      assinaturas: s.assinaturas.map((a) =>
        a.id === assinaturaId ? { ...a, status: "cancelada" as const } : a,
      ),
      clientes: s.clientes.map((c) =>
        c.assinaturaId === assinaturaId ? { ...c, assinaturaId: null } : c,
      ),
    })),

  aplicarInsight: (insightId) =>
    set((s) => ({
      insightsAplicados: s.insightsAplicados.includes(insightId)
        ? s.insightsAplicados
        : [...s.insightsAplicados, insightId],
    })),

  trocarPlano: (plano) =>
    set((s) => ({ barbearia: { ...s.barbearia, plano } })),

  alternarAddon: (addon) =>
    set((s) => ({
      barbearia: {
        ...s.barbearia,
        addons: s.barbearia.addons.includes(addon)
          ? s.barbearia.addons.filter((a) => a !== addon)
          : [...s.barbearia.addons, addon],
      },
    })),

  definirClienteAtual: (clienteId) => set({ clienteAtualId: clienteId }),

  resetarDemo: () => set({ ...estadoInicial() }),
});

/** Fallback no servidor: o módulo é importado no SSR, mas nada é lido lá. */
const memoriaVolatil: Storage = {
  length: 0,
  clear: () => {},
  key: () => null,
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

/**
 * Sessão guardada em sessionStorage: recarregar a página no meio de uma
 * apresentação não apaga o que já foi demonstrado. Fechar a aba, sim — e o
 * botão de reiniciar devolve tudo ao estado inicial a qualquer momento.
 */
export const useDemo = create<DemoState>()(
  persist(criarEstado, {
    name: "navalha-demo",
    version: 1,
    storage: createJSONStorage(() =>
      typeof window === "undefined" ? memoriaVolatil : window.sessionStorage,
    ),
    partialize: (estado) => ({
      barbearia: estado.barbearia,
      produtos: estado.produtos,
      clientes: estado.clientes,
      agendamentos: estado.agendamentos,
      assinaturas: estado.assinaturas,
      vendas: estado.vendas,
      clienteAtualId: estado.clienteAtualId,
      insightsAplicados: estado.insightsAplicados,
      diaDaSemente: estado.diaDaSemente,
    }),
    merge: (persistido, atual) => {
      const guardado = persistido as Partial<DemoState> | undefined;
      // semente de outro dia: a agenda de "hoje" não valeria mais nada
      if (!guardado || guardado.diaDaSemente !== atual.diaDaSemente) {
        return atual;
      }
      return { ...atual, ...guardado };
    },
  }),
);

// ---- seletores auxiliares ---------------------------------------------------

export function useCliente(id: string | null | undefined) {
  return useDemo((s) => (id ? s.clientes.find((c) => c.id === id) : undefined));
}

export function useBarbeiro(id: string | null | undefined) {
  return useDemo((s) => (id ? s.barbeiros.find((b) => b.id === id) : undefined));
}

export function useClienteAtual() {
  return useDemo((s) => s.clientes.find((c) => c.id === s.clienteAtualId)!);
}
