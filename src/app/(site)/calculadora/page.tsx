"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  CENARIOS,
  PLANOS,
  calcularCustoTotal,
  projetarCenario,
  planoPorId,
} from "@/lib/demo/pricing";
import { GraficoLinhas } from "@/components/navalha/charts";
import { Kpi } from "@/components/navalha/kpi";
import { money, moneyCompact, percent } from "@/lib/format";
import type { PlanoSaaSId } from "@/lib/demo/types";

const ESCALAS = [10, 50, 100, 250, 500];

function Campo({
  rotulo,
  valor,
  children,
}: {
  rotulo: string;
  valor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <Label className="text-sm">{rotulo}</Label>
        <span className="text-sm font-medium tabular">{valor}</span>
      </div>
      {children}
    </div>
  );
}

function AbaBarbearia() {
  const [plano, setPlano] = useState<PlanoSaaSId>("pro");
  const [unidades, setUnidades] = useState(1);
  const [faturamento, setFaturamento] = useState(42000);
  const [processado, setProcessado] = useState(55);
  const [mix, setMix] = useState({ credito: 45, debito: 20, pix: 35 });
  const [clube, setClube] = useState(2400);
  const [ia, setIa] = useState(true);
  const [conversas, setConversas] = useState(420);
  const [whiteLabel, setWhiteLabel] = useState(false);
  const [lembretes, setLembretes] = useState(1200);

  const r = calcularCustoTotal({
    plano,
    unidades,
    faturamentoMensal: faturamento,
    percentualProcessado: processado / 100,
    mixCredito: mix.credito,
    mixDebito: mix.debito,
    mixPix: mix.pix,
    clubeMensal: clube,
    iaWhatsapp: ia,
    conversasIa: conversas,
    whiteLabel,
    lembretesEnviados: lembretes,
  });

  const linhas = [
    ["Mensalidade", r.mensalidade],
    ["Taxas de pagamento", r.taxasPagamento],
    ["Percentual do Clube", r.taxaClube],
    ["Lembretes excedentes", r.custoLembretes],
    ["Agente de IA", r.custoIa],
    ["White-label", r.custoWhiteLabel],
  ].filter(([, v]) => (v as number) > 0) as [string, number][];

  const alerta = r.pesoSobreFaturamento > 2.5;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">A barbearia</CardTitle>
            <CardDescription>
              Ajuste para o perfil que você quer testar.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label className="text-sm">Plano</Label>
                <Select
                  value={plano}
                  onValueChange={(v) => setPlano(v as PlanoSaaSId)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLANOS.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nome} · {money(p.preco)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {plano === "rede" ? (
                <Campo rotulo="Unidades" valor={String(unidades)}>
                  <Slider
                    min={2}
                    max={20}
                    step={1}
                    value={[unidades]}
                    onValueChange={([v]) => setUnidades(v)}
                  />
                </Campo>
              ) : null}
            </div>

            <Campo
              rotulo="Faturamento mensal da barbearia"
              valor={money(faturamento)}
            >
              <Slider
                min={8000}
                max={160000}
                step={1000}
                value={[faturamento]}
                onValueChange={([v]) => setFaturamento(v)}
              />
            </Campo>

            <Campo
              rotulo="Quanto passa pelo Navalha"
              valor={`${processado}% · ${moneyCompact(r.tpv)}`}
            >
              <Slider
                min={0}
                max={100}
                step={5}
                value={[processado]}
                onValueChange={([v]) => setProcessado(v)}
              />
            </Campo>

            <div className="grid gap-4 sm:grid-cols-3">
              <Campo rotulo="Crédito" valor={`${mix.credito}%`}>
                <Slider
                  min={0}
                  max={100}
                  step={5}
                  value={[mix.credito]}
                  onValueChange={([v]) => setMix((m) => ({ ...m, credito: v }))}
                />
              </Campo>
              <Campo rotulo="Débito" valor={`${mix.debito}%`}>
                <Slider
                  min={0}
                  max={100}
                  step={5}
                  value={[mix.debito]}
                  onValueChange={([v]) => setMix((m) => ({ ...m, debito: v }))}
                />
              </Campo>
              <Campo rotulo="Pix" valor={`${mix.pix}%`}>
                <Slider
                  min={0}
                  max={100}
                  step={5}
                  value={[mix.pix]}
                  onValueChange={([v]) => setMix((m) => ({ ...m, pix: v }))}
                />
              </Campo>
            </div>

            <Campo rotulo="Clube de Assinaturas por mês" valor={money(clube)}>
              <Slider
                min={0}
                max={15000}
                step={100}
                value={[clube]}
                onValueChange={([v]) => setClube(v)}
              />
            </Campo>

            <Campo
              rotulo="Lembretes enviados no mês"
              valor={`${lembretes} · ${r.lembretesExcedentes} excedentes`}
            >
              <Slider
                min={0}
                max={6000}
                step={100}
                value={[lembretes]}
                onValueChange={([v]) => setLembretes(v)}
              />
            </Campo>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm">Agente de IA no WhatsApp</Label>
                <p className="text-xs text-muted-foreground">
                  R$ 79/mês com 500 conversas, excedente a R$ 0,12
                </p>
              </div>
              <Switch checked={ia} onCheckedChange={setIa} />
            </div>

            {ia ? (
              <Campo
                rotulo="Conversas no mês"
                valor={`${conversas} · ${r.excedenteIa} excedentes`}
              >
                <Slider
                  min={0}
                  max={3000}
                  step={50}
                  value={[conversas]}
                  onValueChange={([v]) => setConversas(v)}
                />
              </Campo>
            ) : null}

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm">White-label</Label>
                <p className="text-xs text-muted-foreground">
                  R$ 149/mês · incluso no plano Rede
                </p>
              </div>
              <Switch checked={whiteLabel} onCheckedChange={setWhiteLabel} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit lg:sticky lg:top-4">
        <CardHeader>
          <CardTitle className="text-base">
            Custo Total do Navalha
          </CardTitle>
          <CardDescription>
            O indicador que impede o acúmulo silencioso de cobranças.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <p className="font-display text-4xl">
              {money(r.custoTotal)}
              <span className="font-sans text-sm text-muted-foreground">
                /mês
              </span>
            </p>
            <p
              className={cn(
                "text-sm",
                alerta ? "text-[var(--warning)]" : "text-muted-foreground",
              )}
            >
              {percent(r.pesoSobreFaturamento, 2)} do faturamento da barbearia
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            {linhas.map(([rotulo, valor]) => (
              <div key={rotulo} className="flex justify-between">
                <span className="text-muted-foreground">{rotulo}</span>
                <span className="tabular">{money(valor)}</span>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Repasse a terceiros
              </span>
              <span className="tabular">{money(r.repasses)}</span>
            </div>
            <div className="flex justify-between font-medium text-brand">
              <span>Receita efetiva do Navalha</span>
              <span className="tabular">{money(r.receitaNavalha)}</span>
            </div>
          </div>

          <div
            className={cn(
              "flex items-start gap-2 rounded-lg p-3 text-xs",
              alerta
                ? "bg-[var(--warning)]/10 text-[var(--warning)]"
                : "bg-muted text-muted-foreground",
            )}
          >
            <span>
              {alerta
                ? "Acima de 2,5% do faturamento a conta começa a pesar. Vale rever o mix de add-ons ou migrar para a modalidade que troca mensalidade por percentual do Clube."
                : "Abaixo de 2,5% do faturamento a conta se paga com uma cadeira a mais ocupada por semana."}
            </span>
          </div>

          <p className="text-[11px] text-muted-foreground">
            Plano {planoPorId(plano).nome} · valores ilustrativos deste
            protótipo.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function AbaModelo() {
  const [cenarioId, setCenarioId] = useState("realista");
  const [barbearias, setBarbearias] = useState(100);
  const cenario = CENARIOS.find((c) => c.id === cenarioId)!;
  const p = projetarCenario(cenario, barbearias);

  const serie = useMemo(
    () =>
      ESCALAS.map((n) => {
        const linha: Record<string, string | number> = { escala: `${n}` };
        for (const c of CENARIOS) {
          linha[c.id] = Math.round(projetarCenario(c, n).receitaTotal);
        }
        return linha;
      }),
    [],
  );

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cenário e escala</CardTitle>
          <CardDescription>
            Quanto o Navalha ganha com 10, 50, 100 ou 500 barbearias — e a que
            custo.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Cenário</Label>
            <Select value={cenarioId} onValueChange={setCenarioId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CENARIOS.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              ARPA SaaS {money(cenario.arpaSaaS)} · churn{" "}
              {percent(cenario.churnMensal * 100, 1)}/mês · CAC{" "}
              {money(cenario.cac)}
            </p>
          </div>
          <Campo
            rotulo="Barbearias na base"
            valor={barbearias.toLocaleString("pt-BR")}
          >
            <Slider
              min={10}
              max={500}
              step={10}
              value={[barbearias]}
              onValueChange={([v]) => setBarbearias(v)}
            />
          </Campo>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          rotulo="Receita total/mês"
          valor={money(p.receitaTotal)}
          apoio={`ARPA ${money(p.arpa)}`}
        />
        <Kpi
          rotulo="TPV processado"
          valor={moneyCompact(p.tpv)}
          apoio={`take rate ${percent(p.takeRateEfetivo, 2)}`}
        />
        <Kpi
          rotulo="Margem de contribuição"
          valor={money(p.margemContribuicao)}
          apoio={`${percent(p.margemPercent, 0)} da receita · ${money(
            p.custoVariavelPorConta,
          )}/conta`}
        />
        <Kpi
          rotulo="LTV / CAC"
          valor={`${p.ltvCac.toFixed(1)}×`}
          apoio={`payback em ${p.mesesPaybackCac.toFixed(1)} meses`}
          variacao={(p.ltvCac - 3) * 10}
        />
      </div>

      <div
        className={cn(
          "rounded-md border p-4 text-sm",
          p.ltvCac < 3
            ? "border-[var(--warning)]/40 bg-[var(--warning)]/10"
            : "bg-muted/40",
        )}
      >
        {p.ltvCac < 3 ? (
          <span>
            Nesse cenário o modelo <strong>não se sustenta</strong>: com LTV/CAC
            de {p.ltvCac.toFixed(1)}× e payback em{" "}
            {p.mesesPaybackCac.toFixed(0)} meses, cada barbearia conquistada
            demora demais para pagar a própria aquisição. É o teste que importa
            antes de acelerar venda.
          </span>
        ) : (
          <span>
            Com LTV/CAC de {p.ltvCac.toFixed(1)}× e payback em{" "}
            {p.mesesPaybackCac.toFixed(1)} meses, a aquisição se paga antes do
            segundo semestre de vida do cliente. Repare no mix: o SaaS garante
            previsibilidade, mas pagamentos e Clube é que viram o motor.
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Composição da receita mensal
            </CardTitle>
            <CardDescription>
              Com {barbearias} barbearias no cenário {cenario.nome.toLowerCase()}.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pilar</TableHead>
                  <TableHead className="text-right">Receita/mês</TableHead>
                  <TableHead className="text-right">Peso</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  ["1 · SaaS por unidade", p.mrrSaaS],
                  ["2 · Pagamentos", p.receitaPagamentos],
                  ["2 · Clube de Assinaturas", p.receitaClube],
                  ["3 · Agente de IA", p.receitaIa],
                ].map(([rotulo, valor]) => (
                  <TableRow key={rotulo as string}>
                    <TableCell>{rotulo}</TableCell>
                    <TableCell className="text-right tabular">
                      {money(valor as number)}
                    </TableCell>
                    <TableCell className="text-right tabular text-muted-foreground">
                      {percent(
                        ((valor as number) / p.receitaTotal) * 100,
                        0,
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell className="font-medium">Total</TableCell>
                  <TableCell className="text-right font-semibold tabular">
                    {money(p.receitaTotal)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    100%
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">
                    Custos variáveis
                  </TableCell>
                  <TableCell className="text-right tabular text-muted-foreground">
                    − {money(p.custosVariaveis)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Receita mensal por escala
            </CardTitle>
            <CardDescription>
              Os três cenários lado a lado, de 10 a 500 barbearias.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoLinhas
              dados={serie}
              chaveX="escala"
              series={[
                { chave: "conservador", rotulo: "Conservador", cor: "var(--serie-1)" },
                { chave: "realista", rotulo: "Realista", cor: "var(--serie-2)" },
                { chave: "agressivo", rotulo: "Agressivo", cor: "var(--serie-3)" },
              ]}
              altura={260}
            />
          </CardContent>
        </Card>
      </div>

      <div className="flex items-start gap-3 rounded-md border border-dashed p-4 text-sm text-muted-foreground">
        <span>
          Projeção ilustrativa para discutir a mecânica do modelo, não uma
          previsão. Os parâmetros de cada cenário (ARPA, TPV, take rate,
          attach rate, churn e CAC) estão em{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">
            src/lib/demo/pricing.ts
          </code>
          .
        </span>
      </div>
    </div>
  );
}

export default function CalculadoraPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14">
      <header className="flex flex-col gap-3">
        <h1 className="max-w-3xl font-display text-5xl leading-tight">
          A mesma conta, pelos dois lados do balcão
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          De um lado, quanto o Navalha custa para a barbearia e quanto isso
          pesa no faturamento dela. Do outro, quanto o Navalha ganha conforme a
          base cresce.
        </p>
      </header>

      <Tabs defaultValue="barbearia">
        <TabsList>
          <TabsTrigger value="barbearia">Custo para a barbearia</TabsTrigger>
          <TabsTrigger value="modelo">Modelo do Navalha</TabsTrigger>
        </TabsList>
        <TabsContent value="barbearia" className="mt-6">
          <AbaBarbearia />
        </TabsContent>
        <TabsContent value="modelo" className="mt-6">
          <AbaModelo />
        </TabsContent>
      </Tabs>
    </div>
  );
}
