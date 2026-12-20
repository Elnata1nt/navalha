"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/demo/store";
import { horariosLivres } from "@/lib/demo/metrics";
import { hhmm, money } from "@/lib/format";

export function NovoAgendamento({
  dia,
  barbeiroInicial,
  horaInicial,
  gatilho,
  aberto,
  aoMudarAberto,
}: {
  dia: Date;
  barbeiroInicial?: string;
  horaInicial?: Date;
  gatilho?: React.ReactNode;
  aberto?: boolean;
  aoMudarAberto?: (v: boolean) => void;
}) {
  const { barbeiros, servicos, clientes, agendamentos, barbearia, agendar } =
    useDemo();

  const [clienteId, setClienteId] = useState<string>("");
  const [barbeiroId, setBarbeiroId] = useState(barbeiroInicial ?? barbeiros[0].id);
  const [servicoId, setServicoId] = useState(servicos[0].id);
  const [horario, setHorario] = useState<string>(
    horaInicial ? horaInicial.toISOString() : "",
  );
  const [observacao, setObservacao] = useState("");

  const servico = servicos.find((s) => s.id === servicoId)!;
  const cliente = clientes.find((c) => c.id === clienteId);

  const slots = useMemo(
    () =>
      horariosLivres(agendamentos, barbeiroId, dia, barbearia, servico.duracaoMin),
    [agendamentos, barbeiroId, dia, barbearia, servico.duracaoMin],
  );

  const ordenados = useMemo(
    () => [...clientes].sort((a, b) => a.nome.localeCompare(b.nome)),
    [clientes],
  );

  const podeSalvar = Boolean(clienteId && horario);

  function salvar() {
    if (!podeSalvar) return;
    agendar({
      clienteId,
      barbeiroId,
      servicoIds: [servicoId],
      inicio: new Date(horario),
      origem: "balcao",
      observacao: observacao || undefined,
    });
    toast.success("Agendamento criado", {
      description: `${cliente?.nome} · ${servico.nome} às ${hhmm(new Date(horario))}`,
    });
    aoMudarAberto?.(false);
    setClienteId("");
    setHorario("");
    setObservacao("");
  }

  return (
    <Dialog open={aberto} onOpenChange={aoMudarAberto}>
      {gatilho ? <DialogTrigger asChild>{gatilho}</DialogTrigger> : null}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"> Novo agendamento
          </DialogTitle>
          <DialogDescription>
            {dia.toLocaleDateString("pt-BR", {
              weekday: "long",
              day: "2-digit",
              month: "long",
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Cliente</Label>
            <Select value={clienteId} onValueChange={setClienteId}>
              <SelectTrigger>
                <SelectValue placeholder="Quem vai atender?" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {ordenados.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                    {c.assinaturaId ? " · Clube" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {cliente?.assinaturaId ? (
              <p className="text-xs text-[var(--good)]">
                Assinante do Clube — o serviço entra como incluso na comanda.
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label>Serviço</Label>
              <Select
                value={servicoId}
                onValueChange={(v) => {
                  setServicoId(v);
                  setHorario("");
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {servicos.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nome} · {s.duracaoMin}min
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Barbeiro</Label>
              <Select
                value={barbeiroId}
                onValueChange={(v) => {
                  setBarbeiroId(v);
                  setHorario("");
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {barbeiros.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Horário livre</Label>
            {slots.length ? (
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-lg border p-2">
                {slots.map((s) => {
                  const iso = s.toISOString();
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setHorario(iso)}
                      className={cn(
                        "rounded-md border px-2.5 py-1 text-xs font-medium tabular transition-colors",
                        horario === iso
                          ? "border-primary bg-primary text-primary-foreground"
                          : "hover:bg-accent",
                      )}
                    >
                      {hhmm(s)}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
                Sem horário livre para esse serviço neste dia.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label>Observação</Label>
            <Textarea
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Máquina 1 nas laterais, tesoura em cima…"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter className="items-center sm:justify-between">
          <Badge variant="outline" className="font-normal">
            {servico.duracaoMin} min ·{" "}
            {cliente?.assinaturaId ? "Incluso no Clube" : money(servico.preco)}
          </Badge>
          <Button onClick={salvar} disabled={!podeSalvar}>
            Confirmar agendamento
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
