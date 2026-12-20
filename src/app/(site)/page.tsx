import Link from "next/link";
import { Bot, CalendarDays, Crown, Layers, Lightbulb, Receipt, Rocket, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MarcaNavalha } from "@/components/navalha/logo";

const DORES = [
  {
    titulo: "Cadeira parada",
    texto:
      "A tarde de terça passa em branco e ninguém percebe até fechar o mês.",
  },
  {
    titulo: "Cliente que some",
    texto:
      "Vinha a cada 20 dias, sumiu há 60, e nada no sistema avisou.",
  },
  {
    titulo: "Caixa no caderno",
    texto:
      "Comissão no fim do mês vira discussão, e a taxa da maquininha ninguém confere.",
  },
  {
    titulo: "Receita que oscila",
    texto:
      "Mês bom e mês ruim, sem nenhuma receita garantida no dia 5.",
  },
];

const MODULOS = [
  {
    Icone: CalendarDays,
    titulo: "Agenda e operação",
    texto:
      "Agenda por barbeiro, encaixe em um clique, lembrete automático e comissão calculada sozinha.",
  },
  {
    Icone: Receipt,
    titulo: "PDV e pagamentos",
    texto:
      "Comanda, Pix e cartão na mesma tela, com a taxa e o prazo de recebimento na frente do dono.",
  },
  {
    Icone: Crown,
    titulo: "Clube de Assinaturas",
    texto:
      "Receita recorrente própria da barbearia, cobrada e gerida dentro do sistema.",
  },
  {
    Icone: Lightbulb,
    titulo: "Inteligência comercial",
    texto:
      "Ociosidade, falta, cliente atrasado e upsell viram ação de um clique, não relatório.",
  },
];

const PILARES = [
  {
    numero: "01",
    titulo: "Receita principal",
    subtitulo: "SaaS por unidade",
    texto:
      "Mensalidade por estabelecimento, não por barbeiro. Garante previsibilidade e não pune quem contrata gente.",
    Icone: Layers,
  },
  {
    numero: "02",
    titulo: "Receita de expansão",
    subtitulo: "Pagamentos e Clube",
    texto:
      "Cresce com o volume financeiro e com a recorrência da barbearia. Sem taxa extra indiscriminada: participação no spread negociado.",
    Icone: Wallet,
  },
  {
    numero: "03",
    titulo: "Expansão de ticket",
    subtitulo: "IA, WhatsApp e white-label",
    texto:
      "Funcionalidades premium com custo variável coberto por pacote e excedente, nunca por 'ilimitado' sem conta na ponta.",
    Icone: Bot,
  },
  {
    numero: "04",
    titulo: "Escala futura",
    subtitulo: "Marketplace e parcerias",
    texto:
      "Só depois de ter distribuição e base. Primeiro o produto principal, depois o ecossistema.",
    Icone: Rocket,
  },
];

const ONDAS = [
  {
    fase: "Onda 1",
    titulo: "Base e monetização",
    itens: [
      "Planos SaaS e mensalidade por unidade",
      "Gateway parceiro, subcontas e split",
      "Pix, cartão e conciliação financeira",
    ],
    objetivo: "Construir receita recorrente e começar a monetizar transações.",
  },
  {
    fase: "Onda 2",
    titulo: "Recorrência e ticket",
    itens: [
      "Clube de Assinaturas",
      "Agente de IA no WhatsApp e lembretes",
      "Recuperação de clientes inativos",
    ],
    objetivo: "Aumentar a receita por estabelecimento e o resultado da barbearia.",
  },
  {
    fase: "Onda 3",
    titulo: "Escala e ecossistema",
    itens: [
      "Antecipação de recebíveis via parceiro",
      "White-label completo e plano Rede",
      "Marketplace B2B de insumos",
    ],
    objetivo: "Diversificar receita sobre uma base já conquistada.",
  },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 10%, var(--brand) 0, transparent 45%), radial-gradient(circle at 85% 30%, var(--chart-1) 0, transparent 40%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:py-24">

          <h1 className="max-w-4xl font-display text-5xl leading-[1.05] md:text-7xl">
            Organizar a barbearia é o começo.
            <br />
            <span className="text-brand">Ganhar mais</span> é o produto.
          </h1>

          <p className="max-w-2xl text-lg text-muted-foreground">
            O Navalha cuida da agenda, do caixa e dos pagamentos — e usa os
            dados da própria operação para preencher cadeira vazia, trazer
            cliente de volta e transformar fiel em assinante.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/painel">
                Ver o painel da barbearia
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/app"> Ver o app do cliente
              </Link>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link href="/calculadora"> Calculadora do modelo
              </Link>
            </Button>
          </div>

          <dl className="grid gap-6 border-t pt-8 sm:grid-cols-3">
            {[
              ["4 pilares", "de monetização, não 6 cobranças soltas"],
              ["1 número", "o Custo Total do Navalha por barbearia"],
              ["3 ondas", "de implementação, da base ao ecossistema"],
            ].map(([valor, texto]) => (
              <div key={valor}>
                <dt className="font-display text-3xl">{valor}</dt>
                <dd className="text-sm text-muted-foreground">{texto}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-b">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-3xl md:text-4xl">
            O que trava uma barbearia hoje
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DORES.map((d) => (
              <div key={d.titulo} className="rounded-md border bg-card p-5">
                <p className="font-medium">{d.titulo}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">{d.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-xl font-display text-3xl md:text-4xl">
              Quatro frentes dentro do mesmo sistema
            </h2>
            <Button variant="outline" asChild>
              <Link href="/painel">
                Abrir a demonstração
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {MODULOS.map(({ Icone, titulo, texto }) => (
              <div
                key={titulo}
                className="flex gap-4 rounded-md border bg-card p-6"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                  <Icone className="size-5" />
                </span>
                <div>
                  <p className="text-lg font-medium">{titulo}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="max-w-2xl font-display text-3xl md:text-4xl">
            Como o Navalha ganha dinheiro
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Seis fontes de receita confundem o cliente. Quatro pilares contam
            uma história: vende-se primeiro o produto principal, o resto entra
            conforme a barbearia cresce.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {PILARES.map((p) => (
              <div
                key={p.numero}
                className="flex flex-col gap-3 rounded-md border bg-card p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl text-brand/40">
                    {p.numero}
                  </span>
                  <p.Icone className="size-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-medium">{p.titulo}</p>
                  <p className="text-sm text-brand">{p.subtitulo}</p>
                </div>
                <p className="text-sm text-muted-foreground">{p.texto}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-md border border-dashed p-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="font-medium">
                O risco que a gente leva a sério: cobrar demais pela mesma
                operação
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Mensalidade, taxa, percentual do Clube e add-on somados podem
                virar uma conta alta. Por isso o Navalha mostra o{" "}
                <strong className="text-foreground">
                  Custo Total por Barbearia
                </strong>{" "}
                em um número só, comparado ao faturamento dela.
              </p>
            </div>
            <Button asChild>
              <Link href="/calculadora">
                Simular o custo
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-b">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-3xl md:text-4xl">
            A ordem das coisas
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {ONDAS.map((o) => (
              <div key={o.fase} className="flex flex-col gap-3 rounded-md border bg-card p-6">
                <Badge variant="outline" className="w-fit">
                  {o.fase}
                </Badge>
                <p className="text-lg font-medium">{o.titulo}</p>
                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                  {o.itens.map((i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-brand">·</span>
                      {i}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto border-t pt-3 text-xs text-muted-foreground">
                  {o.objetivo}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center">
          <span className="grid size-14 place-items-center rounded-md bg-foreground text-brand">
            <MarcaNavalha className="size-8" />
          </span>
          <h2 className="max-w-2xl font-display text-4xl md:text-5xl">
            Veja o sistema funcionando por dentro
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Navegue como dono de barbearia, como cliente final e pelos planos.
            Tudo com dados fictícios e estado em memória — mexa à vontade.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/painel">Painel da barbearia</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/app">App do cliente</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/planos">Planos</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
