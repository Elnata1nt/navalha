import { ADDONS, TAKE_CLUBE, planoPorId } from "./pricing";
import { inicioDoDia } from "./seed";
import type {
  Agendamento,
  Assinatura,
  Barbearia,
  Barbeiro,
  Cliente,
  PlanoClube,
  Servico,
  StatusCliente,
  Venda,
} from "./types";

const DIA = 86_400_000;

export const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export function agendamentosDoDia(agendamentos: Agendamento[], dia: Date) {
  return agendamentos.filter((a) => mesmoDia(new Date(a.inicio), dia));
}

export function vendasDoDia(vendas: Venda[], dia: Date) {
  return vendas.filter((v) => mesmoDia(new Date(v.data), dia));
}

export function vendasNoPeriodo(vendas: Venda[], dias: number) {
  const limite = Date.now() - dias * DIA;
  return vendas.filter((v) => new Date(v.data).getTime() >= limite);
}

export function statusDoCliente(cliente: Cliente): StatusCliente {
  if (!cliente.ultimaVisita) return "novo";
  if (cliente.visitas <= 1) return "novo";
  const dias = (Date.now() - new Date(cliente.ultimaVisita).getTime()) / DIA;
  if (dias > cliente.frequenciaMediaDias * 3) return "inativo";
  if (dias > cliente.frequenciaMediaDias * 1.5) return "em-risco";
  return "ativo";
}

export function resumoDoDia(
  agendamentos: Agendamento[],
  vendas: Venda[],
  barbeiros: Barbeiro[],
  barbearia: Barbearia,
  servicos: Servico[],
  dia: Date,
) {
  const doDia = agendamentosDoDia(agendamentos, dia);
  const vendasHoje = vendasDoDia(vendas, dia);
  const faturamento = vendasHoje.reduce((s, v) => s + v.total, 0);
  const atendidos = doDia.filter((a) => a.status === "atendido").length;
  const faltas = doDia.filter((a) => a.status === "falta").length;
  const cancelados = doDia.filter((a) => a.status === "cancelado").length;

  const minutosDisponiveis =
    (barbearia.fechaAs - barbearia.abreAs) * 60 * barbeiros.filter((b) => b.ativo).length;
  const minutosOcupados = doDia
    .filter((a) => a.status !== "cancelado" && a.status !== "falta")
    .reduce((s, a) => {
      const dur = a.servicoIds.reduce(
        (t, id) => t + (servicos.find((x) => x.id === id)?.duracaoMin ?? 30),
        0,
      );
      return s + dur;
    }, 0);

  return {
    faturamento,
    atendimentos: doDia.length,
    atendidos,
    faltas,
    cancelados,
    ticketMedio: vendasHoje.length ? faturamento / vendasHoje.length : 0,
    ocupacaoPercent: minutosDisponiveis
      ? (minutosOcupados / minutosDisponiveis) * 100
      : 0,
    horasVagas: Math.max(0, (minutosDisponiveis - minutosOcupados) / 60),
    viaAssinatura: doDia.filter((a) => a.viaAssinatura).length,
  };
}

/** Série diária de faturamento dos últimos N dias (ordem cronológica). */
export function serieFaturamento(vendas: Venda[], dias: number) {
  const base = inicioDoDia();
  const pontos: { dia: Date; rotulo: string; total: number; comandas: number }[] = [];
  for (let i = dias - 1; i >= 0; i -= 1) {
    const d = new Date(base.getTime() - i * DIA);
    const doDia = vendasDoDia(vendas, d);
    pontos.push({
      dia: d,
      rotulo: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      total: doDia.reduce((s, v) => s + v.total, 0),
      comandas: doDia.length,
    });
  }
  return pontos;
}

export function receitaPorMetodo(vendas: Venda[]) {
  const mapa = new Map<string, { total: number; taxa: number; qtd: number }>();
  for (const v of vendas) {
    const atual = mapa.get(v.metodo) ?? { total: 0, taxa: 0, qtd: 0 };
    atual.total += v.total;
    atual.taxa += v.custoTransacao;
    atual.qtd += 1;
    mapa.set(v.metodo, atual);
  }
  return mapa;
}

export function comissoesPorBarbeiro(
  vendas: Venda[],
  barbeiros: Barbeiro[],
  agendamentos: Agendamento[],
) {
  return barbeiros.map((b) => {
    const minhas = vendas.filter((v) => v.barbeiroId === b.id);
    const servicosVendidos = minhas.reduce(
      (s, v) =>
        s +
        v.itens
          .filter((i) => i.tipo === "servico")
          .reduce((t, i) => t + i.valorUnitario * i.quantidade, 0),
      0,
    );
    const produtosVendidos = minhas.reduce(
      (s, v) =>
        s +
        v.itens
          .filter((i) => i.tipo === "produto")
          .reduce((t, i) => t + i.valorUnitario * i.quantidade, 0),
      0,
    );
    const atendimentos = agendamentos.filter(
      (a) => a.barbeiroId === b.id && a.status === "atendido",
    ).length;
    return {
      barbeiro: b,
      servicosVendidos,
      produtosVendidos,
      total: servicosVendidos + produtosVendidos,
      comissao: (servicosVendidos * b.comissaoPercent) / 100,
      atendimentos,
      ticketMedio: minhas.length ? (servicosVendidos + produtosVendidos) / minhas.length : 0,
    };
  });
}

export function resumoClube(
  assinaturas: Assinatura[],
  planos: PlanoClube[],
  clientes: Cliente[],
) {
  const ativas = assinaturas.filter((a) => a.status === "ativa");
  const inadimplentes = assinaturas.filter((a) => a.status === "inadimplente");
  const canceladas = assinaturas.filter((a) => a.status === "cancelada");
  const valor = (a: Assinatura) =>
    planos.find((p) => p.id === a.planoClubeId)?.preco ?? 0;
  const mrr = ativas.reduce((s, a) => s + valor(a), 0);
  const emRisco = inadimplentes.reduce((s, a) => s + valor(a), 0);
  const porPlano = planos.map((p) => ({
    plano: p,
    assinantes: ativas.filter((a) => a.planoClubeId === p.id).length,
    mrr: ativas.filter((a) => a.planoClubeId === p.id).length * p.preco,
  }));
  const elegiveis = clientes.filter(
    (c) => !c.assinaturaId && c.visitas >= 5 && c.frequenciaMediaDias <= 32,
  );
  return {
    ativas: ativas.length,
    inadimplentes: inadimplentes.length,
    canceladas: canceladas.length,
    mrr,
    emRisco,
    porPlano,
    ticketMedio: ativas.length ? mrr / ativas.length : 0,
    taxaNavalha: mrr * TAKE_CLUBE,
    elegiveis,
    penetracao: clientes.length ? (ativas.length / clientes.length) * 100 : 0,
  };
}

/**
 * Custo Total do Navalha por Barbearia (item 4 da análise) — o que a barbearia
 * paga no mês, separado entre receita efetiva do Navalha e repasse a terceiros.
 */
export function custoNavalhaDoMes(
  barbearia: Barbearia,
  vendas: Venda[],
  assinaturas: Assinatura[],
  planosClube: PlanoClube[],
) {
  const plano = planoPorId(barbearia.plano);
  const doMes = vendasNoPeriodo(vendas, 30);
  const processadas = doMes.filter((v) => v.metodo !== "dinheiro");
  const tpv = processadas.reduce((s, v) => s + v.total, 0);
  const taxasPagamento = processadas.reduce((s, v) => s + v.custoTransacao, 0);
  const receitaPagamentos = processadas.reduce((s, v) => s + v.receitaNavalha, 0);

  const clube = resumoClube(assinaturas, planosClube, []);
  const taxaClube = clube.mrr * TAKE_CLUBE;

  const custoIa = barbearia.addons.includes("ia-whatsapp")
    ? ADDONS.find((a) => a.id === "ia-whatsapp")!.preco
    : 0;
  const custoWhiteLabel =
    barbearia.addons.includes("white-label") && barbearia.plano !== "rede" ? 149 : 0;

  const custoTotal = plano.preco + taxasPagamento + taxaClube + custoIa + custoWhiteLabel;
  const faturamentoMes = doMes.reduce((s, v) => s + v.total, 0) + clube.mrr;

  return {
    mensalidade: plano.preco,
    taxasPagamento,
    taxaClube,
    custoIa,
    custoWhiteLabel,
    custoTotal,
    tpv,
    faturamentoMes,
    receitaEfetivaNavalha: plano.preco + receitaPagamentos + taxaClube + custoIa * 0.55,
    repasseTerceiros: taxasPagamento - receitaPagamentos + custoIa * 0.45,
    pesoSobreFaturamento: faturamentoMes ? (custoTotal / faturamentoMes) * 100 : 0,
  };
}

export function origemDosAgendamentos(agendamentos: Agendamento[], dias: number) {
  const limite = Date.now() - dias * DIA;
  const recentes = agendamentos.filter(
    (a) => new Date(a.inicio).getTime() >= limite,
  );
  const mapa = new Map<Agendamento["origem"], number>();
  for (const a of recentes) mapa.set(a.origem, (mapa.get(a.origem) ?? 0) + 1);
  return { total: recentes.length, mapa };
}

/** Horários livres de um barbeiro em um dia, em passos de 30 min. */
export function horariosLivres(
  agendamentos: Agendamento[],
  barbeiroId: string,
  dia: Date,
  barbearia: Barbearia,
  duracaoMin: number,
) {
  const ocupados = agendamentosDoDia(agendamentos, dia).filter(
    (a) =>
      a.barbeiroId === barbeiroId &&
      a.status !== "cancelado" &&
      a.status !== "falta",
  );
  const slots: Date[] = [];
  const agora = Date.now();
  for (let h = barbearia.abreAs; h < barbearia.fechaAs; h += 1) {
    for (const m of [0, 30]) {
      const inicio = new Date(dia);
      inicio.setHours(h, m, 0, 0);
      const fim = new Date(inicio.getTime() + duracaoMin * 60_000);
      if (inicio.getTime() < agora) continue;
      if (fim.getHours() > barbearia.fechaAs) continue;
      const conflita = ocupados.some((a) => {
        const ai = new Date(a.inicio).getTime();
        const af = new Date(a.fim).getTime();
        return inicio.getTime() < af && fim.getTime() > ai;
      });
      if (!conflita) slots.push(inicio);
    }
  }
  return slots;
}

export function taxaDeFalta(agendamentos: Agendamento[], dias: number) {
  const limite = Date.now() - dias * DIA;
  const passados = agendamentos.filter(
    (a) =>
      new Date(a.inicio).getTime() >= limite &&
      new Date(a.inicio).getTime() < Date.now(),
  );
  const faltas = passados.filter((a) => a.status === "falta").length;
  return { faltas, total: passados.length, percent: passados.length ? (faltas / passados.length) * 100 : 0 };
}

/** MRR do Clube mês a mês, reconstruído a partir das datas de cada assinatura. */
export function serieClube(
  assinaturas: Assinatura[],
  planos: PlanoClube[],
  meses = 12,
) {
  const pontos: { rotulo: string; mrr: number; assinantes: number }[] = [];
  const hoje = new Date();
  for (let i = meses - 1; i >= 0; i -= 1) {
    const fimDoMes = new Date(hoje.getFullYear(), hoje.getMonth() - i + 1, 0);
    const vigentes = assinaturas.filter((a) => {
      const inicio = new Date(a.inicio);
      if (inicio > fimDoMes) return false;
      if (a.status === "cancelada" && new Date(a.proximaCobranca) < fimDoMes)
        return false;
      return true;
    });
    pontos.push({
      rotulo: fimDoMes.toLocaleDateString("pt-BR", { month: "short" }),
      mrr: vigentes.reduce(
        (s, a) => s + (planos.find((p) => p.id === a.planoClubeId)?.preco ?? 0),
        0,
      ),
      assinantes: vigentes.length,
    });
  }
  return pontos;
}

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/**
 * Ocupação média por dia da semana e faixa de hora, nas últimas N semanas.
 * É o dado por trás do alerta de ociosidade da inteligência comercial.
 */
export function mapaOciosidade(
  agendamentos: Agendamento[],
  barbearia: Barbearia,
  barbeiros: Barbeiro[],
  semanas = 4,
) {
  const limite = Date.now() - semanas * 7 * DIA;
  const horas = Array.from(
    { length: barbearia.fechaAs - barbearia.abreAs },
    (_, i) => barbearia.abreAs + i,
  );
  const ativos = barbeiros.filter((b) => b.ativo).length;
  const grade = DIAS_SEMANA.map((dia, d) => ({
    dia,
    indice: d,
    horas: horas.map((h) => ({ hora: h, ocupados: 0, capacidade: semanas * ativos })),
  }));

  for (const a of agendamentos) {
    const inicio = new Date(a.inicio);
    if (inicio.getTime() < limite || inicio.getTime() > Date.now()) continue;
    if (a.status === "cancelado") continue;
    const linha = grade[inicio.getDay()];
    const celula = linha.horas.find((x) => x.hora === inicio.getHours());
    if (celula) celula.ocupados += 1;
  }

  return grade
    .filter((l) => l.indice !== 0)
    .map((l) => ({
      ...l,
      horas: l.horas.map((c) => ({
        ...c,
        ocupacao: Math.min(1, c.ocupados / Math.max(1, c.capacidade)),
      })),
    }));
}

export function resumoIa(
  agendamentos: Agendamento[],
  conversas: number,
  dias = 30,
) {
  const limite = Date.now() - dias * DIA;
  const recentes = agendamentos.filter(
    (a) => new Date(a.inicio).getTime() >= limite,
  );
  const porIa = recentes.filter((a) => a.origem === "ia-whatsapp");
  const receita = porIa.reduce((s, a) => s + (a.valor || 45), 0);
  return {
    conversas,
    agendamentos: porIa.length,
    conversao: recentes.length ? (porIa.length / recentes.length) * 100 : 0,
    receita,
    // 4 min de recepção economizados por conversa resolvida
    horasPoupadas: (conversas * 4) / 60,
  };
}
