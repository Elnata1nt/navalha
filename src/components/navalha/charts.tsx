"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { moneyCompact } from "@/lib/format";

const eixo = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
  className: "text-[11px] fill-muted-foreground",
} as const;

/** Barras verticais, série única. Sem legenda: o título nomeia a série. */
export function GraficoBarras({
  dados,
  chaveX,
  chaveY,
  rotulo,
  altura = 220,
  formatador = moneyCompact,
  destacarUltimo = true,
}: {
  dados: Record<string, unknown>[];
  chaveX: string;
  chaveY: string;
  rotulo: string;
  altura?: number;
  formatador?: (v: number) => string;
  destacarUltimo?: boolean;
}) {
  const config = {
    [chaveY]: { label: rotulo, color: "var(--chart-1)" },
  } satisfies ChartConfig;

  return (
    <ChartContainer config={config} style={{ height: altura }} className="w-full">
      <BarChart data={dados} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/60" />
        <XAxis dataKey={chaveX} {...eixo} interval="preserveStartEnd" />
        <YAxis {...eixo} width={68} tickFormatter={(v) => formatador(Number(v))} />
        <ChartTooltip
          cursor={{ className: "fill-foreground/5" }}
          content={
            <ChartTooltipContent
              formatter={(v) => formatador(Number(v))}
              labelClassName="font-medium"
            />
          }
        />
        <Bar dataKey={chaveY} radius={[4, 4, 0, 0]} maxBarSize={34}>
          {dados.map((_, i) => (
            <Cell
              key={i}
              fill="var(--chart-1)"
              fillOpacity={destacarUltimo && i === dados.length - 1 ? 1 : 0.62}
            />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

/** Barras horizontais com rótulo direto — usado em rankings curtos. */
export function BarrasRanking({
  itens,
  formatador = moneyCompact,
}: {
  itens: { rotulo: string; valor: number; cor?: string; apoio?: string }[];
  formatador?: (v: number) => string;
}) {
  const max = Math.max(...itens.map((i) => i.valor), 1);
  return (
    <ul className="flex flex-col gap-3">
      {itens.map((item) => (
        <li key={item.rotulo} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium">{item.rotulo}</span>
            <span className="shrink-0 tabular text-muted-foreground">
              {formatador(item.valor)}
              {item.apoio ? (
                <span className="ml-1.5 text-xs">{item.apoio}</span>
              ) : null}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(2, (item.valor / max) * 100)}%`,
                background: item.cor ?? "var(--chart-1)",
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Área empilhada de 2 séries — composição de receita ao longo do tempo. */
export function GraficoAreaDupla({
  dados,
  chaveX,
  series,
  altura = 240,
}: {
  dados: Record<string, unknown>[];
  chaveX: string;
  series: { chave: string; rotulo: string; cor: string }[];
  altura?: number;
}) {
  const config = Object.fromEntries(
    series.map((s) => [s.chave, { label: s.rotulo, color: s.cor }]),
  ) satisfies ChartConfig;

  return (
    <ChartContainer config={config} style={{ height: altura }} className="w-full">
      <AreaChart data={dados} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.chave} id={`fill-${s.chave}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.cor} stopOpacity={0.45} />
              <stop offset="100%" stopColor={s.cor} stopOpacity={0.05} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/60" />
        <XAxis dataKey={chaveX} {...eixo} interval="preserveStartEnd" />
        <YAxis {...eixo} width={68} tickFormatter={(v) => moneyCompact(Number(v))} />
        <ChartTooltip
          content={<ChartTooltipContent formatter={(v) => moneyCompact(Number(v))} />}
        />
        {series.map((s) => (
          <Area
            key={s.chave}
            dataKey={s.chave}
            type="monotone"
            stackId="1"
            stroke={s.cor}
            strokeWidth={2}
            fill={`url(#fill-${s.chave})`}
          />
        ))}
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  );
}

/** Linhas múltiplas — cenários de projeção. */
export function GraficoLinhas({
  dados,
  chaveX,
  series,
  altura = 260,
  formatador = moneyCompact,
}: {
  dados: Record<string, unknown>[];
  chaveX: string;
  series: { chave: string; rotulo: string; cor: string }[];
  altura?: number;
  formatador?: (v: number) => string;
}) {
  const config = Object.fromEntries(
    series.map((s) => [s.chave, { label: s.rotulo, color: s.cor }]),
  ) satisfies ChartConfig;

  return (
    <ChartContainer config={config} style={{ height: altura }} className="w-full">
      <LineChart data={dados} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/60" />
        <XAxis dataKey={chaveX} {...eixo} />
        <YAxis {...eixo} width={72} tickFormatter={(v) => formatador(Number(v))} />
        <ChartTooltip
          content={<ChartTooltipContent formatter={(v) => formatador(Number(v))} />}
        />
        {series.map((s) => (
          <Line
            key={s.chave}
            dataKey={s.chave}
            type="monotone"
            stroke={s.cor}
            strokeWidth={2}
            dot={{ r: 3, strokeWidth: 0, fill: s.cor }}
            activeDot={{ r: 5 }}
          />
        ))}
        <ChartLegend content={<ChartLegendContent />} />
      </LineChart>
    </ChartContainer>
  );
}
