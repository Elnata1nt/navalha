export type PlanoSaaSId = "essencial" | "pro" | "rede";

export type MetodoPagamento =
  | "pix"
  | "credito"
  | "debito"
  | "dinheiro"
  | "assinatura";

export type OrigemAgendamento =
  | "ia-whatsapp"
  | "app-cliente"
  | "balcao"
  | "link-online";

export type StatusAgendamento =
  | "confirmado"
  | "aguardando"
  | "em-atendimento"
  | "atendido"
  | "cancelado"
  | "falta";

export type StatusCliente = "ativo" | "em-risco" | "inativo" | "novo";

export type StatusAssinatura = "ativa" | "inadimplente" | "cancelada";

export interface Barbearia {
  id: string;
  nome: string;
  unidade: string;
  endereco: string;
  telefone: string;
  plano: PlanoSaaSId;
  addons: AddonId[];
  abreAs: number;
  fechaAs: number;
}

export interface Barbeiro {
  id: string;
  nome: string;
  apelido: string;
  cargo: string;
  comissaoPercent: number;
  especialidades: string[];
  ativo: boolean;
  cor: string;
  notaMedia: number;
}

export interface Servico {
  id: string;
  nome: string;
  duracaoMin: number;
  preco: number;
  categoria: "corte" | "barba" | "quimica" | "estetica" | "combo";
}

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  custo: number;
  estoque: number;
  estoqueMinimo: number;
}

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  clienteDesde: string;
  ultimaVisita: string | null;
  visitas: number;
  totalGasto: number;
  frequenciaMediaDias: number;
  barbeiroPreferidoId: string | null;
  assinaturaId: string | null;
  tags: string[];
  observacao?: string;
}

export interface Agendamento {
  id: string;
  clienteId: string;
  barbeiroId: string;
  servicoIds: string[];
  inicio: string;
  fim: string;
  status: StatusAgendamento;
  origem: OrigemAgendamento;
  valor: number;
  viaAssinatura: boolean;
  observacao?: string;
}

export interface ItemVenda {
  tipo: "servico" | "produto";
  refId: string;
  nome: string;
  quantidade: number;
  valorUnitario: number;
}

export interface Venda {
  id: string;
  data: string;
  clienteId: string | null;
  barbeiroId: string;
  agendamentoId: string | null;
  itens: ItemVenda[];
  desconto: number;
  total: number;
  metodo: MetodoPagamento;
  /** taxa cobrada pelo adquirente/gateway (custo da transação) */
  custoTransacao: number;
  /** parte da margem negociada que fica com o Navalha */
  receitaNavalha: number;
  /** valor que cai na subconta da barbearia */
  liquidoBarbearia: number;
}

export interface PlanoClube {
  id: string;
  nome: string;
  preco: number;
  cortesInclusos: number | "ilimitado";
  beneficios: string[];
  destaque?: boolean;
}

export interface Assinatura {
  id: string;
  clienteId: string;
  planoClubeId: string;
  status: StatusAssinatura;
  inicio: string;
  proximaCobranca: string;
  cobrancasRealizadas: number;
  usosNoCiclo: number;
}

export type AddonId =
  | "ia-whatsapp"
  | "lembretes-extra"
  | "white-label"
  | "antecipacao";

export interface Addon {
  id: AddonId;
  nome: string;
  descricao: string;
  preco: number;
  unidade: string;
  pilar: 3 | 4;
  incluidoEm?: PlanoSaaSId[];
}

export interface PlanoSaaS {
  id: PlanoSaaSId;
  nome: string;
  preco: number;
  promessa: string;
  publico: string;
  beneficioEconomico: string;
  recursos: string[];
  limites: { unidades: string; lembretes: number; conversasIa: number };
  destaque?: boolean;
}

export interface Insight {
  id: string;
  tipo: "ociosidade" | "inativos" | "faltas" | "ticket" | "clube" | "equipe";
  titulo: string;
  descricao: string;
  impactoMensal: number;
  severidade: "oportunidade" | "atencao" | "critico";
  acao: string;
  premium: boolean;
}

export interface ConversaIA {
  id: string;
  cliente: string;
  canal: "whatsapp";
  horario: string;
  resumo: string;
  desfecho: "agendou" | "remarcou" | "informou" | "escalou";
  mensagens: { de: "cliente" | "ia"; texto: string }[];
}
