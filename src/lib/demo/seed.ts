import { decomporPagamento } from "./pricing";
import type {
  Agendamento,
  Assinatura,
  Barbearia,
  Barbeiro,
  Cliente,
  ConversaIA,
  Insight,
  ItemVenda,
  MetodoPagamento,
  OrigemAgendamento,
  PlanoClube,
  Produto,
  Servico,
  StatusAgendamento,
  Venda,
} from "./types";

/** PRNG determinístico — a demo precisa ser idêntica no servidor e no cliente. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20_260_219);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rnd() * arr.length)];
const between = (min: number, max: number) =>
  min + Math.floor(rnd() * (max - min + 1));

export function inicioDoDia(base = new Date()) {
  const d = new Date(base);
  d.setHours(0, 0, 0, 0);
  return d;
}

export const HOJE = inicioDoDia();

function emDias(dias: number, hora = 0, minuto = 0) {
  const d = new Date(HOJE);
  d.setDate(d.getDate() + dias);
  d.setHours(hora, minuto, 0, 0);
  return d;
}

export const BARBEARIA: Barbearia = {
  id: "unid-centro",
  nome: "Barbearia Dom Vito",
  unidade: "Unidade Centro",
  endereco: "Rua Marechal Deodoro, 412 — Centro",
  telefone: "(31) 99812-4477",
  plano: "pro",
  addons: ["ia-whatsapp"],
  abreAs: 9,
  fechaAs: 20,
};

export const BARBEIROS: Barbeiro[] = [
  {
    id: "b1",
    nome: "Vitor Hugo Prado",
    apelido: "Vitor",
    cargo: "Proprietário",
    comissaoPercent: 0,
    especialidades: ["Corte social", "Barba terapia"],
    ativo: true,
    cor: "var(--barbeiro-1)",
    notaMedia: 4.9,
  },
  {
    id: "b2",
    nome: "Rafael Souza",
    apelido: "Rafa",
    cargo: "Barbeiro sênior",
    comissaoPercent: 45,
    especialidades: ["Degradê", "Freestyle"],
    ativo: true,
    cor: "var(--barbeiro-2)",
    notaMedia: 4.8,
  },
  {
    id: "b3",
    nome: "Diego Martins",
    apelido: "Diego",
    cargo: "Barbeiro",
    comissaoPercent: 40,
    especialidades: ["Platinado", "Coloração"],
    ativo: true,
    cor: "var(--barbeiro-3)",
    notaMedia: 4.6,
  },
  {
    id: "b4",
    nome: "Kauã Lima",
    apelido: "Kauã",
    cargo: "Barbeiro júnior",
    comissaoPercent: 35,
    especialidades: ["Corte infantil", "Pezinho"],
    ativo: true,
    cor: "var(--barbeiro-4)",
    notaMedia: 4.4,
  },
];

export const SERVICOS: Servico[] = [
  { id: "s1", nome: "Corte social", duracaoMin: 40, preco: 45, categoria: "corte" },
  { id: "s2", nome: "Corte + barba", duracaoMin: 70, preco: 75, categoria: "combo" },
  { id: "s3", nome: "Barba terapia", duracaoMin: 30, preco: 40, categoria: "barba" },
  { id: "s4", nome: "Pezinho", duracaoMin: 15, preco: 20, categoria: "corte" },
  { id: "s5", nome: "Platinado", duracaoMin: 120, preco: 190, categoria: "quimica" },
  { id: "s6", nome: "Sobrancelha", duracaoMin: 15, preco: 18, categoria: "estetica" },
  { id: "s7", nome: "Corte infantil", duracaoMin: 30, preco: 35, categoria: "corte" },
  { id: "s8", nome: "Hidratação capilar", duracaoMin: 30, preco: 55, categoria: "estetica" },
];

export const PRODUTOS: Produto[] = [
  { id: "p1", nome: "Pomada modeladora 120g", preco: 48, custo: 23, estoque: 14, estoqueMinimo: 6 },
  { id: "p2", nome: "Óleo para barba 30ml", preco: 39, custo: 18, estoque: 4, estoqueMinimo: 6 },
  { id: "p3", nome: "Shampoo anticaspa", preco: 34, custo: 16, estoque: 21, estoqueMinimo: 8 },
  { id: "p4", nome: "Minoxidil 60ml", preco: 89, custo: 54, estoque: 3, estoqueMinimo: 4 },
  { id: "p5", nome: "Talco pós-barba", preco: 22, custo: 9, estoque: 17, estoqueMinimo: 5 },
  { id: "p6", nome: "Kit presente Dom Vito", preco: 139, custo: 71, estoque: 6, estoqueMinimo: 3 },
];

export const PLANOS_CLUBE: PlanoClube[] = [
  {
    id: "c1",
    nome: "Clube Essencial",
    preco: 89,
    cortesInclusos: 2,
    beneficios: ["2 cortes sociais por mês", "Pezinho livre", "10% em produtos"],
  },
  {
    id: "c2",
    nome: "Clube Premium",
    preco: 149,
    cortesInclusos: 4,
    beneficios: [
      "4 cortes por mês",
      "Barba terapia inclusa",
      "15% em produtos",
      "Prioridade na agenda",
    ],
    destaque: true,
  },
  {
    id: "c3",
    nome: "Clube Black",
    preco: 229,
    cortesInclusos: "ilimitado",
    beneficios: [
      "Cortes ilimitados",
      "Barba e sobrancelha inclusas",
      "20% em produtos",
      "Horário reservado toda semana",
      "Convidado 1x por mês",
    ],
  },
];

const NOMES = [
  "André Vasconcelos", "Bruno Teixeira", "Caio Ferreira", "Daniel Moreira",
  "Eduardo Nunes", "Felipe Andrade", "Gabriel Rocha", "Henrique Barbosa",
  "Igor Pacheco", "João Pedro Alves", "Kleber Dias", "Leonardo Castro",
  "Marcelo Figueiredo", "Nathan Siqueira", "Otávio Ramalho", "Paulo Henrique Sá",
  "Rodrigo Carvalho", "Samuel Antunes", "Thiago Monteiro", "Ulisses Prado",
  "Vinícius Tavares", "Wesley Gomes", "Yuri Albuquerque", "Alexandre Pinto",
  "Breno Loureiro", "César Aguiar", "Davi Rezende", "Emerson Quadros",
  "Fábio Marinho", "Gustavo Peixoto", "Hélio Sampaio", "Ivan Brandão",
  "Jonas Vilela", "Luan Macedo", "Murilo Bastos", "Nelson Araújo",
  "Osvaldo Freitas", "Pedro Lacerda", "Renan Cordeiro", "Sérgio Bittencourt",
  "Tales Fontoura", "Valter Guimarães", "William Chagas", "Arthur Benício",
  "Bernardo Paes", "Cauê Medeiros", "Douglas Tormen", "Enzo Vitorino",
];

function telefone() {
  return `(31) 9${between(6000, 9999)}-${between(1000, 9999)}`;
}

export const CLIENTES: Cliente[] = NOMES.map((nome, i) => {
  // perfis: 0-23 fiéis, 24-35 em risco, 36-43 inativos, 44-47 novos
  const perfil = i < 24 ? "fiel" : i < 36 ? "risco" : i < 44 ? "inativo" : "novo";
  const frequencia =
    perfil === "fiel" ? between(14, 25) : perfil === "risco" ? between(28, 40) : between(35, 60);
  const diasDesdeUltima =
    perfil === "fiel"
      ? between(1, 22)
      : perfil === "risco"
        ? between(38, 62)
        : perfil === "inativo"
          ? between(95, 220)
          : between(0, 6);
  const visitas =
    perfil === "fiel" ? between(9, 42) : perfil === "risco" ? between(4, 14) : perfil === "inativo" ? between(2, 9) : 1;
  const ticket = between(45, 110);
  return {
    id: `cl${i + 1}`,
    nome,
    telefone: telefone(),
    clienteDesde: emDias(-between(120, 1100)).toISOString(),
    ultimaVisita: perfil === "novo" && i % 2 === 0 ? null : emDias(-diasDesdeUltima, 14, 0).toISOString(),
    visitas,
    totalGasto: visitas * ticket,
    frequenciaMediaDias: frequencia,
    barbeiroPreferidoId: rnd() > 0.15 ? pick(BARBEIROS).id : null,
    assinaturaId: null,
    tags:
      perfil === "fiel"
        ? pick([["fiel"], ["fiel", "indica amigos"], ["fiel"], ["alto ticket"]])
        : perfil === "risco"
          ? ["em risco"]
          : perfil === "inativo"
            ? ["inativo"]
            : ["novo"],
    observacao:
      perfil === "fiel" && i % 7 === 0
        ? "Gosta de máquina 1 nas laterais, tesoura em cima."
        : undefined,
  };
});

/** Assinantes do Clube: 26 dos clientes fiéis/em risco. */
export const ASSINATURAS: Assinatura[] = Array.from({ length: 26 }, (_, i) => {
  const cliente = CLIENTES[i < 20 ? i : i + 6];
  const plano =
    i % 7 === 0 ? PLANOS_CLUBE[2] : i % 3 === 0 ? PLANOS_CLUBE[0] : PLANOS_CLUBE[1];
  const status: Assinatura["status"] = i === 5 || i === 17 ? "inadimplente" : "ativa";
  const diaCobranca = between(1, 28);
  const prox = new Date(HOJE);
  prox.setDate(diaCobranca);
  if (prox < HOJE) prox.setMonth(prox.getMonth() + 1);
  const assinatura: Assinatura = {
    id: `as${i + 1}`,
    clienteId: cliente.id,
    planoClubeId: plano.id,
    status,
    inicio: emDias(-between(30, 540)).toISOString(),
    proximaCobranca: prox.toISOString(),
    cobrancasRealizadas: between(1, 18),
    usosNoCiclo: between(0, plano.cortesInclusos === "ilimitado" ? 6 : plano.cortesInclusos),
  };
  cliente.assinaturaId = assinatura.id;
  return assinatura;
});

/** 2 assinaturas canceladas, para a tela de churn do Clube. */
ASSINATURAS.push(
  {
    id: "as27",
    clienteId: CLIENTES[38].id,
    planoClubeId: "c1",
    status: "cancelada",
    inicio: emDias(-300).toISOString(),
    proximaCobranca: emDias(-40).toISOString(),
    cobrancasRealizadas: 8,
    usosNoCiclo: 0,
  },
  {
    id: "as28",
    clienteId: CLIENTES[41].id,
    planoClubeId: "c2",
    status: "cancelada",
    inicio: emDias(-420).toISOString(),
    proximaCobranca: emDias(-75).toISOString(),
    cobrancasRealizadas: 11,
    usosNoCiclo: 0,
  },
);

const ORIGENS: OrigemAgendamento[] = [
  "ia-whatsapp", "app-cliente", "balcao", "link-online",
  "ia-whatsapp", "app-cliente", "ia-whatsapp", "link-online",
];

const METODOS: MetodoPagamento[] = [
  "pix", "credito", "credito", "debito", "pix", "dinheiro", "credito", "pix",
];

function montarAgendamento(
  id: string,
  dia: number,
  hora: number,
  minuto: number,
  barbeiroId: string,
  cliente: Cliente,
  servico: Servico,
  status: StatusAgendamento,
): Agendamento {
  const inicio = emDias(dia, hora, minuto);
  const fim = new Date(inicio.getTime() + servico.duracaoMin * 60_000);
  const viaAssinatura = Boolean(cliente.assinaturaId) && rnd() > 0.35;
  return {
    id,
    clienteId: cliente.id,
    barbeiroId,
    servicoIds: [servico.id],
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    status,
    origem: pick(ORIGENS),
    valor: viaAssinatura ? 0 : servico.preco,
    viaAssinatura,
  };
}


/**
 * A procura não é plana ao longo do dia: fim de tarde lota, e a tarde de
 * terça a quinta é o buraco que a inteligência comercial aponta depois.
 */
const PESO_HORA: Record<number, number> = {
  9: 0.7, 10: 0.95, 11: 1.05, 12: 0.8, 13: 0.6, 14: 0.6,
  15: 0.65, 16: 0.95, 17: 1.25, 18: 1.35, 19: 1.0,
};

function horaPonderada(diaDaSemana: number) {
  const pesos = Object.entries(PESO_HORA).map(([h, peso]) => {
    const hora = Number(h);
    let p = peso;
    if (diaDaSemana >= 2 && diaDaSemana <= 4 && hora >= 13 && hora <= 15) p *= 0.3;
    if (diaDaSemana >= 5 && hora >= 17) p *= 1.4;
    return { hora, p };
  });
  const soma = pesos.reduce((s, x) => s + x.p, 0);
  let alvo = rnd() * soma;
  for (const { hora, p } of pesos) {
    alvo -= p;
    if (alvo <= 0) return hora;
  }
  return pesos[pesos.length - 1].hora;
}

const agendamentos: Agendamento[] = [];
const vendas: Venda[] = [];
let seqAg = 0;
let seqVenda = 0;

function registrarVenda(ag: Agendamento, cliente: Cliente) {
  const servico = SERVICOS.find((s) => s.id === ag.servicoIds[0])!;
  const itens: ItemVenda[] = [
    {
      tipo: "servico",
      refId: servico.id,
      nome: servico.nome,
      quantidade: 1,
      valorUnitario: ag.viaAssinatura ? 0 : servico.preco,
    },
  ];
  // ~22% das comandas levam produto junto
  if (rnd() > 0.78) {
    const produto = pick(PRODUTOS);
    itens.push({
      tipo: "produto",
      refId: produto.id,
      nome: produto.nome,
      quantidade: 1,
      valorUnitario: produto.preco,
    });
  }
  const bruto = itens.reduce((s, i) => s + i.valorUnitario * i.quantidade, 0);
  const desconto = rnd() > 0.9 ? Math.round(bruto * 0.1) : 0;
  const total = bruto - desconto;
  const metodo: MetodoPagamento = ag.viaAssinatura && bruto === 0 ? "assinatura" : pick(METODOS);
  const d = decomporPagamento(total, metodo);
  seqVenda += 1;
  vendas.push({
    id: `v${seqVenda}`,
    data: ag.fim,
    clienteId: cliente.id,
    barbeiroId: ag.barbeiroId,
    agendamentoId: ag.id,
    itens,
    desconto,
    total,
    metodo,
    custoTransacao: d.custoTransacao,
    receitaNavalha: d.receitaNavalha,
    liquidoBarbearia: d.liquidoBarbearia,
  });
}

// ---- histórico: 45 dias para trás -------------------------------------------
for (let dia = -45; dia < 0; dia += 1) {
  const data = emDias(dia);
  if (data.getDay() === 0) continue; // fecha domingo
  const movimento = data.getDay() >= 4 ? between(36, 44) : between(26, 34);
  for (let k = 0; k < movimento; k += 1) {
    const barbeiro = pick(BARBEIROS);
    const cliente = pick(CLIENTES);
    const servico = pick(SERVICOS);
    const hora = horaPonderada(data.getDay());
    const minuto = pick([0, 15, 30, 45]);
    const sorte = rnd();
    const status: StatusAgendamento =
      sorte > 0.93 ? "falta" : sorte > 0.9 ? "cancelado" : "atendido";
    seqAg += 1;
    const ag = montarAgendamento(
      `ag${seqAg}`, dia, hora, minuto, barbeiro.id, cliente, servico, status,
    );
    agendamentos.push(ag);
    if (status === "atendido") registrarVenda(ag, cliente);
  }
}

// ---- hoje: agenda densa, com ociosidade concentrada na tarde ----------------
/** Clientes que assinam o Clube são os índices 0-19 e 26-31 (ver ASSINATURAS). */
const ASSINANTES = [...Array(20).keys(), 26, 27, 28, 29, 30, 31];
const AVULSOS = [20, 21, 22, 23, 24, 25, ...Array.from({ length: 16 }, (_, i) => 32 + i)];

/** ~30% das cadeiras do dia são de assinante — o resto paga avulso. */
function clienteDoDia(n: number) {
  return n % 10 < 3
    ? CLIENTES[ASSINANTES[n % ASSINANTES.length]]
    : CLIENTES[AVULSOS[n % AVULSOS.length]];
}

const OCUPACAO_ALVO: Record<string, number> = { b1: 0.8, b2: 0.82, b3: 0.74, b4: 0.56 };
const agora = new Date();
let contadorHoje = 0;

for (const barbeiro of BARBEIROS) {
  const alvo = OCUPACAO_ALVO[barbeiro.id] ?? 0.7;
  let minuto = BARBEARIA.abreAs * 60;
  const limite = BARBEARIA.fechaAs * 60;

  while (minuto < limite - 20) {
    const servico = pick(SERVICOS);
    if (minuto + servico.duracaoMin > limite) break;

    // a tarde de 13h às 16h recebe o dobro de buraco — é a ociosidade que a
    // tela de inteligência comercial aponta depois
    const tarde = minuto >= 13 * 60 && minuto < 16 * 60;
    const chanceDeVaga = (1 - alvo) * (tarde ? 2 : 0.7);
    if (rnd() < chanceDeVaga) {
      minuto += pick([15, 30, 30, 45]);
      continue;
    }

    contadorHoje += 1;
    const cliente = clienteDoDia(contadorHoje);
    const hora = Math.floor(minuto / 60);
    const min = minuto % 60;
    const inicio = emDias(0, hora, min);
    const fim = new Date(inicio.getTime() + servico.duracaoMin * 60_000);

    let status: StatusAgendamento;
    if (fim < agora) status = rnd() > 0.93 ? "falta" : "atendido";
    else if (inicio <= agora && fim >= agora) status = "em-atendimento";
    else status = rnd() > 0.82 ? "aguardando" : "confirmado";

    seqAg += 1;
    const ag = montarAgendamento(
      `ag${seqAg}`, 0, hora, min, barbeiro.id, cliente, servico, status,
    );
    agendamentos.push(ag);
    if (status === "atendido") registrarVenda(ag, cliente);

    minuto += servico.duracaoMin + pick([0, 0, 5, 10]);
  }
}

// ---- próximos 10 dias --------------------------------------------------------
for (let dia = 1; dia <= 10; dia += 1) {
  const data = emDias(dia);
  if (data.getDay() === 0) continue;
  const movimento = data.getDay() >= 4 ? between(28, 36) : between(18, 26);
  for (let k = 0; k < movimento; k += 1) {
    const barbeiro = pick(BARBEIROS);
    const cliente = pick(CLIENTES);
    const servico = pick(SERVICOS);
    const hora = horaPonderada(data.getDay());
    const minuto = pick([0, 15, 30, 45]);
    seqAg += 1;
    agendamentos.push(
      montarAgendamento(
        `ag${seqAg}`, dia, hora, minuto, barbeiro.id, cliente, servico,
        rnd() > 0.8 ? "aguardando" : "confirmado",
      ),
    );
  }
}

// ---- vendas avulsas de balcão (só produto) -----------------------------------
for (let dia = -30; dia <= 0; dia += 1) {
  if (emDias(dia).getDay() === 0) continue; // domingo a casa fecha
  if (rnd() > 0.55) continue;
  const produto = pick(PRODUTOS);
  const total = produto.preco;
  const metodo = pick(METODOS);
  const d = decomporPagamento(total, metodo);
  seqVenda += 1;
  vendas.push({
    id: `v${seqVenda}`,
    data: emDias(dia, between(10, 19), 0).toISOString(),
    clienteId: null,
    barbeiroId: pick(BARBEIROS).id,
    agendamentoId: null,
    itens: [
      { tipo: "produto", refId: produto.id, nome: produto.nome, quantidade: 1, valorUnitario: produto.preco },
    ],
    desconto: 0,
    total,
    metodo,
    custoTransacao: d.custoTransacao,
    receitaNavalha: d.receitaNavalha,
    liquidoBarbearia: d.liquidoBarbearia,
  });
}

export const AGENDAMENTOS = agendamentos.sort(
  (a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime(),
);
export const VENDAS = vendas.sort(
  (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime(),
);

// Os números dos cartões de inteligência saem dos mesmos dados das telas —
// se a base muda, o texto muda junto.
const DIA_MS = 86_400_000;
const CLIENTES_ATRASADOS = CLIENTES.filter((c) => {
  if (!c.ultimaVisita) return false;
  const dias = (Date.now() - new Date(c.ultimaVisita).getTime()) / DIA_MS;
  return dias > c.frequenciaMediaDias * 1.5;
});
const FIEIS_SEM_CLUBE = CLIENTES.filter(
  (c) => !c.assinaturaId && c.visitas >= 5 && c.frequenciaMediaDias <= 32,
);
const TICKET_CLUBE = 149;

export const INSIGHTS: Insight[] = [
  {
    id: "i1",
    tipo: "ociosidade",
    titulo: "14 horários vagos nesta semana entre 13h e 16h",
    descricao:
      "A faixa da tarde de terça a quinta tem 38% de ociosidade. Uma campanha de desconto progressivo nesse intervalo historicamente preenche 6 de cada 10 vagas.",
    impactoMensal: 2480,
    severidade: "oportunidade",
    acao: "Criar campanha Tarde Livre",
    premium: true,
  },
  {
    id: "i2",
    tipo: "inativos",
    titulo: `${CLIENTES_ATRASADOS.length} clientes passaram do tempo médio de retorno`,
    descricao:
      "Cada um já passou de 1,5x a própria frequência sem aparecer. A recuperação por WhatsApp converte cerca de 24% desse grupo.",
    impactoMensal: Math.round(CLIENTES_ATRASADOS.length * 0.24 * 62),
    severidade: "atencao",
    acao: "Disparar recuperação",
    premium: true,
  },
  {
    id: "i3",
    tipo: "faltas",
    titulo: "Taxa de falta em 7,4% nas sextas-feiras",
    descricao:
      "Quase o dobro da média da semana. Confirmação ativa 24h antes com pedido de resposta reduz falta para a faixa de 3%.",
    impactoMensal: 940,
    severidade: "critico",
    acao: "Ativar confirmação dupla",
    premium: false,
  },
  {
    id: "i4",
    tipo: "clube",
    titulo: `${FIEIS_SEM_CLUBE.length} clientes fiéis ainda não assinam o Clube`,
    descricao:
      "Vêm a cada 32 dias ou menos e pagam avulso. No Clube Premium gastariam o mesmo e a barbearia garantiria a receita no dia 5.",
    impactoMensal: Math.round(FIEIS_SEM_CLUBE.length * 0.35 * TICKET_CLUBE),
    severidade: "oportunidade",
    acao: "Convidar para o Clube",
    premium: true,
  },
  {
    id: "i5",
    tipo: "ticket",
    titulo: "Só 22% das comandas levam produto",
    descricao:
      "Barbeiros que oferecem pomada no fechamento chegam a 41%. A diferença equivale a R$ 1.240 de margem por mês.",
    impactoMensal: 1240,
    severidade: "oportunidade",
    acao: "Ativar sugestão no PDV",
    premium: true,
  },
  {
    id: "i6",
    tipo: "equipe",
    titulo: "Kauã com 58% de ocupação contra 86% da equipe",
    descricao:
      "O júnior tem agenda livre enquanto Rafael recusa encaixe. Redistribuir novos clientes equilibra a ocupação sem contratar.",
    impactoMensal: 1550,
    severidade: "atencao",
    acao: "Rever regra de distribuição",
    premium: true,
  },
];

export const CONVERSAS_IA: ConversaIA[] = [
  {
    id: "ia1",
    cliente: "Caio Ferreira",
    canal: "whatsapp",
    horario: emDias(0, 8, 12).toISOString(),
    resumo: "Pediu horário para hoje à tarde, agente ofereceu 14h com o Vitor.",
    desfecho: "agendou",
    mensagens: [
      { de: "cliente", texto: "bom dia, tem horário hoje pra corte?" },
      { de: "ia", texto: "Bom dia, Caio! Tenho 14h com o Vitor e 16h com o Kauã. Qual fica melhor?" },
      { de: "cliente", texto: "14h ta bom" },
      { de: "ia", texto: "Fechado! Corte social às 14h com o Vitor, R$ 45. Te mando o lembrete 2h antes. 💈" },
    ],
  },
  {
    id: "ia2",
    cliente: "Marcelo Figueiredo",
    canal: "whatsapp",
    horario: emDias(0, 9, 41).toISOString(),
    resumo: "Remarcou de quarta para sexta sem passar pela recepção.",
    desfecho: "remarcou",
    mensagens: [
      { de: "cliente", texto: "preciso mudar meu horário de quarta" },
      { de: "ia", texto: "Sem problema. Posso passar para sexta às 15h ou sábado às 10h30. Prefere qual?" },
      { de: "cliente", texto: "sexta" },
      { de: "ia", texto: "Remarcado para sexta às 15h com o Rafael. A vaga de quarta já voltou para a agenda." },
    ],
  },
  {
    id: "ia3",
    cliente: "Yuri Albuquerque",
    canal: "whatsapp",
    horario: emDias(0, 10, 3).toISOString(),
    resumo: "Perguntou preço do platinado e condições do Clube.",
    desfecho: "informou",
    mensagens: [
      { de: "cliente", texto: "quanto fica o platinado?" },
      { de: "ia", texto: "O platinado sai R$ 190 e leva cerca de 2h com o Diego. Quer que eu reserve?" },
      { de: "cliente", texto: "vou ver ainda, e esse clube de vcs?" },
      { de: "ia", texto: "O Clube Premium é R$ 149/mês com 4 cortes e barba inclusa — quem vem 2x no mês já economiza. Posso te mandar o link?" },
    ],
  },
  {
    id: "ia4",
    cliente: "Bruno Teixeira",
    canal: "whatsapp",
    horario: emDias(0, 11, 20).toISOString(),
    resumo: "Reclamou de corte, agente escalou para o proprietário.",
    desfecho: "escalou",
    mensagens: [
      { de: "cliente", texto: "o degradê de ontem ficou torto, queria resolver" },
      { de: "ia", texto: "Sinto muito, Bruno. Isso eu passo direto para o Vitor resolver com você agora." },
      { de: "ia", texto: "Vitor, o Bruno relatou problema no corte de ontem (Rafael, 16h). Precisa de retorno." },
    ],
  },
];
