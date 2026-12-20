import type {
  Addon,
  MetodoPagamento,
  PlanoSaaS,
  PlanoSaaSId,
} from "./types";

/**
 * Todos os valores desta tela são ILUSTRATIVOS e servem para demonstrar a
 * mecânica da monetização descrita na análise estratégica — não são tabela
 * comercial fechada.
 */

export const PLANOS: PlanoSaaS[] = [
  {
    id: "essencial",
    nome: "Essencial",
    preco: 59,
    promessa: "Organiza a operação",
    publico: "Barbearia de 1 a 3 cadeiras",
    beneficioEconomico:
      "Acaba com agenda no caderno e caixa no papel. Reduz falta com lembrete automático.",
    recursos: [
      "Agenda online e link de agendamento",
      "Caixa e PDV",
      "Cadastro de clientes",
      "Comissão por barbeiro",
      "Pagamento Pix e cartão na maquininha integrada",
      "Lembretes automáticos (franquia de 300/mês)",
    ],
    limites: { unidades: "1 unidade", lembretes: 300, conversasIa: 0 },
  },
  {
    id: "pro",
    nome: "Pro",
    preco: 99,
    promessa: "Aumenta faturamento e retenção",
    publico: "Barbearia consolidada, 3 a 10 cadeiras",
    beneficioEconomico:
      "Clube de Assinaturas cria receita recorrente e a inteligência comercial recupera horário ocioso.",
    recursos: [
      "Tudo do Essencial",
      "Clube de Assinaturas (recorrência própria)",
      "Inteligência comercial: ociosidade, retorno e inativos",
      "Controle de estoque e margem de produtos",
      "Relatórios de desempenho por barbeiro",
      "Lembretes automáticos (franquia de 1.500/mês)",
    ],
    limites: { unidades: "1 unidade", lembretes: 1500, conversasIa: 0 },
    destaque: true,
  },
  {
    id: "rede",
    nome: "Rede",
    preco: 189,
    promessa: "Controla e otimiza várias unidades",
    publico: "Redes e franquias, a partir de 2 unidades",
    beneficioEconomico:
      "Padroniza a operação, compara unidades e dá ao franqueador visão gerencial consolidada.",
    recursos: [
      "Tudo do Pro",
      "Gestão multiunidade consolidada",
      "BI gerencial e comparativo entre unidades",
      "White-label (app e agendamento com a marca da rede)",
      "Perfis de acesso e auditoria",
      "Implantação, migração e treinamento inclusos",
    ],
    limites: { unidades: "por unidade", lembretes: 5000, conversasIa: 500 },
  },
];

/**
 * Modalidade alternativa citada no item 2.3 da análise: o percentual sobre o
 * Clube substitui parte da mensalidade, reduzindo a barreira de entrada.
 */
export const MODALIDADE_PERFORMANCE = {
  nome: "Essencial Performance",
  mensalidade: 0,
  percentualClube: 0.15,
  descricao:
    "Sem mensalidade. O Navalha é remunerado por 15% do Clube de Assinaturas gerido e recebido na plataforma.",
  condicao: "Disponível na entrada, migra para Pro quando o Clube passa de R$ 4.000/mês.",
};

export const ADDONS: Addon[] = [
  {
    id: "ia-whatsapp",
    nome: "Agente de IA no WhatsApp",
    descricao:
      "Atende, agenda e remarca sozinho no WhatsApp. Pacote de 500 conversas/mês, excedente a R$ 0,12.",
    preco: 79,
    unidade: "/mês + excedente",
    pilar: 3,
  },
  {
    id: "lembretes-extra",
    nome: "Lembretes excedentes",
    descricao:
      "Além da franquia do plano. Cobrado só pelo que passar do incluso.",
    preco: 0.08,
    unidade: "/mensagem",
    pilar: 3,
  },
  {
    id: "white-label",
    nome: "White-label",
    descricao:
      "App e agendamento com a marca da barbearia. Incluso no plano Rede.",
    preco: 149,
    unidade: "/mês",
    pilar: 3,
    incluidoEm: ["rede"],
  },
  {
    id: "antecipacao",
    nome: "Antecipação de recebíveis",
    descricao:
      "Via parceiro de pagamentos. Taxa negociada por operação, sem custo fixo.",
    preco: 0,
    unidade: "sob demanda",
    pilar: 4,
  },
];

/**
 * Economia dos pagamentos. O Navalha NÃO cobra taxa adicional sobre a venda:
 * ele negocia a condição com o parceiro e captura o spread sobre a margem.
 */
export const TAXAS: Record<
  MetodoPagamento,
  { cobradaDaBarbearia: number; custoGateway: number; prazoDias: number }
> = {
  credito: { cobradaDaBarbearia: 0.0279, custoGateway: 0.0219, prazoDias: 30 },
  debito: { cobradaDaBarbearia: 0.0149, custoGateway: 0.0109, prazoDias: 1 },
  pix: { cobradaDaBarbearia: 0.0079, custoGateway: 0.0039, prazoDias: 0 },
  dinheiro: { cobradaDaBarbearia: 0, custoGateway: 0, prazoDias: 0 },
  assinatura: { cobradaDaBarbearia: 0.0279, custoGateway: 0.0219, prazoDias: 30 },
};

/** Percentual do Navalha sobre o Clube gerido e recebido na plataforma. */
export const TAKE_CLUBE = 0.08;

export const LABEL_METODO: Record<MetodoPagamento, string> = {
  pix: "Pix",
  credito: "Crédito",
  debito: "Débito",
  dinheiro: "Dinheiro",
  assinatura: "Assinatura",
};

export function decomporPagamento(total: number, metodo: MetodoPagamento) {
  const taxa = TAXAS[metodo];
  const custoTransacao = total * taxa.cobradaDaBarbearia;
  const custoGateway = total * taxa.custoGateway;
  const receitaNavalha = custoTransacao - custoGateway;
  return {
    total,
    custoTransacao,
    custoGateway,
    receitaNavalha,
    liquidoBarbearia: total - custoTransacao,
    prazoDias: taxa.prazoDias,
  };
}

export function planoPorId(id: PlanoSaaSId) {
  return PLANOS.find((p) => p.id === id)!;
}

export function addonPorId(id: Addon["id"]) {
  return ADDONS.find((a) => a.id === id)!;
}

/**
 * Custo Total do Navalha por Barbearia — o indicador proposto no item 4 da
 * análise. Soma tudo que a barbearia paga e compara com o faturamento dela.
 */
export interface EntradaCustoTotal {
  plano: PlanoSaaSId;
  unidades: number;
  faturamentoMensal: number;
  /** fatia do faturamento que passa pelo Navalha */
  percentualProcessado: number;
  mixCredito: number;
  mixDebito: number;
  mixPix: number;
  clubeMensal: number;
  iaWhatsapp: boolean;
  conversasIa: number;
  whiteLabel: boolean;
  lembretesEnviados: number;
}

export function calcularCustoTotal(e: EntradaCustoTotal) {
  const plano = planoPorId(e.plano);
  const mensalidade = plano.preco * (e.plano === "rede" ? e.unidades : 1);

  const tpv = e.faturamentoMensal * e.percentualProcessado;
  const mixTotal = e.mixCredito + e.mixDebito + e.mixPix || 1;
  const porMetodo = [
    { metodo: "credito" as const, valor: (tpv * e.mixCredito) / mixTotal },
    { metodo: "debito" as const, valor: (tpv * e.mixDebito) / mixTotal },
    { metodo: "pix" as const, valor: (tpv * e.mixPix) / mixTotal },
  ];

  let taxasPagamento = 0;
  let receitaNavalhaPagamentos = 0;
  let custoGatewayTotal = 0;
  for (const m of porMetodo) {
    const d = decomporPagamento(m.valor, m.metodo);
    taxasPagamento += d.custoTransacao;
    receitaNavalhaPagamentos += d.receitaNavalha;
    custoGatewayTotal += d.custoGateway;
  }

  const taxaClube = e.clubeMensal * TAKE_CLUBE;

  const franquiaLembretes = plano.limites.lembretes * (e.plano === "rede" ? e.unidades : 1);
  const lembretesExcedentes = Math.max(0, e.lembretesEnviados - franquiaLembretes);
  const custoLembretes = lembretesExcedentes * 0.08;

  const franquiaIa = e.iaWhatsapp ? 500 : 0;
  const excedenteIa = e.iaWhatsapp ? Math.max(0, e.conversasIa - franquiaIa) : 0;
  const custoIa = e.iaWhatsapp ? 79 + excedenteIa * 0.12 : 0;

  const custoWhiteLabel = e.whiteLabel && e.plano !== "rede" ? 149 : 0;

  const custoTotal =
    mensalidade +
    taxasPagamento +
    taxaClube +
    custoLembretes +
    custoIa +
    custoWhiteLabel;

  const receitaNavalha =
    mensalidade +
    receitaNavalhaPagamentos +
    taxaClube +
    custoLembretes * 0.45 +
    custoIa * 0.55 +
    custoWhiteLabel;

  return {
    mensalidade,
    taxasPagamento,
    taxaClube,
    custoLembretes,
    custoIa,
    custoWhiteLabel,
    custoTotal,
    tpv,
    lembretesExcedentes,
    excedenteIa,
    /** quanto do custo total é repasse a terceiros (gateway/infra) */
    repasses: custoGatewayTotal + custoLembretes * 0.55 + custoIa * 0.45,
    receitaNavalha,
    /** % do faturamento da barbearia que fica com o Navalha */
    pesoSobreFaturamento:
      e.faturamentoMensal > 0 ? (custoTotal / e.faturamentoMensal) * 100 : 0,
  };
}

/** Cenários do item 5: quanto o Navalha ganha com 10, 50, 100 e 500 barbearias. */
export interface Cenario {
  id: "conservador" | "realista" | "agressivo";
  nome: string;
  arpaSaaS: number;
  tpvPorBarbearia: number;
  percentualProcessado: number;
  takeRatePagamentos: number;
  clubePorBarbearia: number;
  attachIa: number;
  churnMensal: number;
  cac: number;
  custoVariavelPorConta: number;
}

export const CENARIOS: Cenario[] = [
  {
    id: "conservador",
    nome: "Conservador",
    arpaSaaS: 72,
    tpvPorBarbearia: 28000,
    percentualProcessado: 0.35,
    takeRatePagamentos: 0.005,
    clubePorBarbearia: 400,
    attachIa: 0.1,
    churnMensal: 0.055,
    cac: 1500,
    custoVariavelPorConta: 44,
  },
  {
    id: "realista",
    nome: "Realista",
    arpaSaaS: 92,
    tpvPorBarbearia: 42000,
    percentualProcessado: 0.55,
    takeRatePagamentos: 0.006,
    clubePorBarbearia: 1200,
    attachIa: 0.22,
    churnMensal: 0.038,
    cac: 1200,
    custoVariavelPorConta: 58,
  },
  {
    id: "agressivo",
    nome: "Agressivo",
    arpaSaaS: 118,
    tpvPorBarbearia: 55000,
    percentualProcessado: 0.7,
    takeRatePagamentos: 0.006,
    clubePorBarbearia: 2200,
    attachIa: 0.35,
    churnMensal: 0.03,
    cac: 1100,
    custoVariavelPorConta: 76,
  },
];

export function projetarCenario(c: Cenario, barbearias: number) {
  const mrrSaaS = barbearias * c.arpaSaaS;
  const tpv = barbearias * c.tpvPorBarbearia * c.percentualProcessado;
  const receitaPagamentos = tpv * c.takeRatePagamentos;
  const receitaClube = barbearias * c.clubePorBarbearia * TAKE_CLUBE;
  const receitaIa = barbearias * c.attachIa * 79;
  const receitaTotal = mrrSaaS + receitaPagamentos + receitaClube + receitaIa;
  // infra e suporte por conta + operação financeira (conciliação, chargeback,
  // antifraude) + o custo real de tokens e tarifas do agente de IA
  const custosVariaveis =
    barbearias * c.custoVariavelPorConta +
    (receitaPagamentos + receitaClube) * 0.12 +
    receitaIa * 0.45;
  const margemContribuicao = receitaTotal - custosVariaveis;
  const arpa = receitaTotal / barbearias;
  const custoVariavelPorConta = custosVariaveis / barbearias;
  const ltv = (arpa - custoVariavelPorConta) / c.churnMensal;
  return {
    barbearias,
    mrrSaaS,
    tpv,
    receitaPagamentos,
    receitaClube,
    receitaIa,
    receitaTotal,
    custosVariaveis,
    margemContribuicao,
    margemPercent: (margemContribuicao / receitaTotal) * 100,
    arpa,
    ltv,
    ltvCac: ltv / c.cac,
    takeRateEfetivo: (receitaPagamentos / tpv) * 100,
    custoVariavelPorConta,
    mesesPaybackCac: c.cac / (arpa - custoVariavelPorConta),
  };
}
