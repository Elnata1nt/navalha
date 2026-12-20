import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  ADDONS,
  MODALIDADE_PERFORMANCE,
  PLANOS,
  TAKE_CLUBE,
  TAXAS,
} from "@/lib/demo/pricing";
import { LABEL_METODO } from "@/lib/demo/pricing";
import { money, percent } from "@/lib/format";
import type { MetodoPagamento } from "@/lib/demo/types";

export const metadata = {
  title: "Planos",
  description:
    "Planos Essencial, Pro e Rede, add-ons por utilização e a economia dos pagamentos do Navalha.",
};

const FAQ = [
  {
    p: "A cobrança é por barbeiro ou por unidade?",
    r: "Por unidade. Contratar mais um barbeiro não aumenta a mensalidade — quem cresce a equipe não é penalizado.",
  },
  {
    p: "O Navalha cobra taxa extra sobre as vendas?",
    r: "Não. A taxa que a barbearia paga é a do meio de pagamento. O Navalha negocia a condição com o parceiro e fica com parte do spread, sem nenhuma linha a mais na fatura da barbearia.",
  },
  {
    p: "E o percentual sobre o Clube de Assinaturas?",
    r: "Incide somente sobre assinaturas geridas e recebidas dentro da plataforma. Cobrança feita por fora não entra na conta. No Essencial Performance, esse percentual substitui a mensalidade.",
  },
  {
    p: "O que acontece se eu passar da franquia de lembretes ou de conversas de IA?",
    r: "Você paga só o excedente, no preço unitário da tabela. Não existe plano 'ilimitado' porque o custo de mensagem e de atendimento por IA é variável e real.",
  },
  {
    p: "Implantação e treinamento são cobrados?",
    r: "Para redes e franquias sim, como serviço, porque envolve migração de base e treinamento presencial. Para barbearias menores está incluso no plano.",
  },
];

export default function PlanosPage() {
  const metodos: MetodoPagamento[] = ["pix", "debito", "credito"];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-16">
      <header className="flex flex-col gap-4">
        <h1 className="max-w-3xl font-display text-5xl leading-tight">
          Um plano para organizar. Outro para crescer. Outro para padronizar
          a rede.
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          A diferença entre os planos não é quantidade de funcionalidade: é o
          benefício econômico que cada um entrega.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {PLANOS.map((p) => (
          <div
            key={p.id}
            className={cn(
              "flex flex-col gap-5 rounded-md border bg-card p-6",
              p.destaque && "border-brand ring-1 ring-brand/30",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-3xl">{p.nome}</p>
                <p className="text-sm text-brand">{p.promessa}</p>
              </div>
              {p.destaque ? (
                <Badge className="bg-brand text-primary-foreground">
                  Mais contratado
                </Badge>
              ) : null}
            </div>

            <div>
              <p className="font-display text-4xl">
                {money(p.preco)}
                <span className="text-base font-sans text-muted-foreground">
                  /mês
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                {p.id === "rede" ? "por unidade · a partir de 2" : p.limites.unidades}
              </p>
            </div>

            <p className="text-sm text-muted-foreground">{p.publico}</p>

            <ul className="flex flex-1 flex-col gap-2 text-sm">
              {p.recursos.map((r) => (
                <li key={r} className="flex items-start gap-2">
                  {r}
                </li>
              ))}
            </ul>

            <div className="rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
              {p.beneficioEconomico}
            </div>

            <Button variant={p.destaque ? "default" : "outline"} asChild>
              <Link href="/painel">
                Testar no painel
              </Link>
            </Button>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-md border border-dashed p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <div className="max-w-2xl">
            <p className="text-lg font-medium">{MODALIDADE_PERFORMANCE.nome}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {MODALIDADE_PERFORMANCE.descricao}{" "}
              {MODALIDADE_PERFORMANCE.condicao}
            </p>
          </div>
        </div>
        <p className="font-display text-4xl whitespace-nowrap">
          R$ 0<span className="text-base font-sans text-muted-foreground">/mês</span>
        </p>
      </section>

      <section className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-3xl">Add-ons por utilização</h2>
          <p className="mt-1 text-muted-foreground">
            Funcionalidade com custo variável se paga por pacote e excedente.
            Sem &ldquo;ilimitado&rdquo; que ninguém sabe sustentar.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {ADDONS.map((a) => (
            <div key={a.id} className="flex flex-col gap-2 rounded-md border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{a.nome}</p>
                <p className="whitespace-nowrap text-sm font-medium tabular">
                  {a.preco ? money(a.preco) : "sob demanda"}
                  <span className="text-xs text-muted-foreground">
                    {a.preco ? a.unidade : ""}
                  </span>
                </p>
              </div>
              <p className="text-sm text-muted-foreground">{a.descricao}</p>
              {a.incluidoEm?.length ? (
                <Badge
                  variant="outline"
                  className="w-fit border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]"
                >
                  Incluso no plano Rede
                </Badge>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-3xl">A conta dos pagamentos</h2>
          <p className="mt-1 max-w-3xl text-muted-foreground">
            A barbearia paga a taxa do meio de pagamento — a mesma que já
            pagaria na maquininha avulsa, normalmente melhor. O Navalha fica
            com a diferença entre a condição negociada e o custo do parceiro.
          </p>
        </div>

        <div className="overflow-hidden rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Forma</TableHead>
                <TableHead className="text-right">Taxa da barbearia</TableHead>
                <TableHead className="text-right">Custo do parceiro</TableHead>
                <TableHead className="text-right">Fica com o Navalha</TableHead>
                <TableHead className="text-right">Prazo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metodos.map((m) => {
                const t = TAXAS[m];
                return (
                  <TableRow key={m}>
                    <TableCell className="font-medium">
                      {LABEL_METODO[m]}
                    </TableCell>
                    <TableCell className="text-right tabular">
                      {percent(t.cobradaDaBarbearia * 100, 2)}
                    </TableCell>
                    <TableCell className="text-right tabular text-muted-foreground">
                      {percent(t.custoGateway * 100, 2)}
                    </TableCell>
                    <TableCell className="text-right tabular text-brand">
                      {percent(
                        (t.cobradaDaBarbearia - t.custoGateway) * 100,
                        2,
                      )}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {t.prazoDias === 0
                        ? "na hora"
                        : t.prazoDias === 1
                          ? "1 dia útil"
                          : `${t.prazoDias} dias`}
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell className="font-medium">
                  Clube de Assinaturas
                </TableCell>
                <TableCell className="text-right tabular" colSpan={2}>
                  {percent(TAKE_CLUBE * 100, 0)} sobre a assinatura recebida na
                  plataforma
                </TableCell>
                <TableCell className="text-right tabular text-brand">
                  {percent(TAKE_CLUBE * 100, 0)}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  mensal
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="flex items-start gap-3 rounded-md bg-muted/50 p-4 text-sm text-muted-foreground">
          <span>
            Subconta e split reduzem a necessidade de custodiar recursos, mas
            não eliminam as questões regulatórias — a estrutura precisa ser
            validada juridicamente junto ao parceiro de pagamentos.
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="font-display text-3xl">Perguntas diretas</h2>
        <Accordion type="single" collapsible className="rounded-md border bg-card px-5">
          {FAQ.map((f) => (
            <AccordionItem key={f.p} value={f.p}>
              <AccordionTrigger className="text-left">{f.p}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {f.r}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="flex flex-col items-center gap-4 rounded-md border bg-muted/30 p-10 text-center">
        <h2 className="font-display text-3xl">
          Quanto isso pesa no seu faturamento?
        </h2>
        <p className="max-w-xl text-muted-foreground">
          A calculadora soma mensalidade, taxas, percentual do Clube e add-ons
          e compara com o que a barbearia fatura.
        </p>
        <Button size="lg" asChild>
          <Link href="/calculadora">
            Abrir a calculadora
          </Link>
        </Button>
      </section>
    </div>
  );
}
