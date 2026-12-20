import { cn } from "@/lib/utils";

export function Kpi({
  rotulo,
  valor,
  apoio,
  variacao,
  sentidoBom = "cima",
  className,
}: {
  rotulo: string;
  valor: string;
  apoio?: string;
  variacao?: number;
  sentidoBom?: "cima" | "baixo";
  className?: string;
}) {
  const tem = typeof variacao === "number" && Number.isFinite(variacao);
  const subiu = tem && variacao! > 0.05;
  const desceu = tem && variacao! < -0.05;
  const bom = sentidoBom === "cima" ? subiu : desceu;
  const ruim = sentidoBom === "cima" ? desceu : subiu;

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-sm border bg-card px-5 py-4",
        className,
      )}
    >
      <span className="text-xs text-muted-foreground">{rotulo}</span>
      <span className="text-[26px] font-medium leading-none tracking-tight tabular">
        {valor}
      </span>
      {tem || apoio ? (
        <div className="flex items-center gap-2 text-xs">
          {tem ? (
            <span
              className={cn(
                "tabular",
                bom && "text-[var(--good)]",
                ruim && "text-[var(--critical)]",
                !bom && !ruim && "text-muted-foreground",
              )}
            >
              {subiu ? "+" : desceu ? "−" : ""}
              {Math.abs(variacao!).toLocaleString("pt-BR", {
                maximumFractionDigits: 1,
              })}
              %
            </span>
          ) : null}
          {apoio ? (
            <span className="text-muted-foreground">{apoio}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function SecaoTitulo({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao?: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-base font-medium tracking-tight">{titulo}</h2>
        {descricao ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{descricao}</p>
        ) : null}
      </div>
      {acao}
    </div>
  );
}

export function TituloPagina({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao?: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="font-display text-[28px] leading-tight">{titulo}</h1>
        {descricao ? (
          <p className="mt-1.5 text-sm text-muted-foreground">{descricao}</p>
        ) : null}
      </div>
      {acao}
    </div>
  );
}
