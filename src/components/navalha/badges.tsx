import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  OrigemAgendamento,
  StatusAgendamento,
  StatusCliente,
} from "@/lib/demo/types";

/** Cor é reservada para o que exige ação. O resto é tipografia. */
const STATUS_AG: Record<StatusAgendamento, { rotulo: string; classe: string }> = {
  confirmado: { rotulo: "Confirmado", classe: "text-muted-foreground" },
  aguardando: {
    rotulo: "A confirmar",
    classe: "border-[var(--warning)]/35 text-[var(--warning)]",
  },
  "em-atendimento": {
    rotulo: "Em atendimento",
    classe: "border-foreground/25 text-foreground font-medium",
  },
  atendido: { rotulo: "Atendido", classe: "text-muted-foreground/70" },
  cancelado: {
    rotulo: "Cancelado",
    classe: "text-muted-foreground/70 line-through",
  },
  falta: {
    rotulo: "Falta",
    classe: "border-[var(--critical)]/35 text-[var(--critical)]",
  },
};

export function StatusAgendamentoBadge({
  status,
}: {
  status: StatusAgendamento;
}) {
  const { rotulo, classe } = STATUS_AG[status];
  return (
    <Badge variant="outline" className={cn("rounded-sm font-normal", classe)}>
      {rotulo}
    </Badge>
  );
}

const STATUS_CL: Record<StatusCliente, { rotulo: string; classe: string }> = {
  ativo: { rotulo: "Ativo", classe: "text-muted-foreground" },
  "em-risco": {
    rotulo: "Em risco",
    classe: "border-[var(--warning)]/35 text-[var(--warning)]",
  },
  inativo: {
    rotulo: "Inativo",
    classe: "border-[var(--critical)]/35 text-[var(--critical)]",
  },
  novo: { rotulo: "Novo", classe: "border-foreground/25 text-foreground" },
};

export function StatusClienteBadge({ status }: { status: StatusCliente }) {
  const { rotulo, classe } = STATUS_CL[status];
  return (
    <Badge variant="outline" className={cn("rounded-sm font-normal", classe)}>
      {rotulo}
    </Badge>
  );
}

export const ORIGEM_ROTULO: Record<OrigemAgendamento, string> = {
  "ia-whatsapp": "WhatsApp",
  "app-cliente": "App",
  balcao: "Balcão",
  "link-online": "Link online",
};

export function OrigemTexto({ origem }: { origem: OrigemAgendamento }) {
  return (
    <span className="text-xs text-muted-foreground">
      {ORIGEM_ROTULO[origem]}
    </span>
  );
}

/** Marca discreta de assinante — sem ícone, sem cor de alerta. */
export function MarcaClube({ className }: { className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-sm border-brand/40 font-normal text-brand",
        className,
      )}
    >
      Clube
    </Badge>
  );
}
