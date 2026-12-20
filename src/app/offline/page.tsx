import { Logo } from "@/components/navalha/logo";

export const metadata = { title: "Sem conexão" };

export default function OfflinePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <Logo />
      <div>
        <h1 className="font-display text-2xl">Você está sem internet</h1>
        <p className="text-sm text-muted-foreground">
          Assim que a conexão voltar, seus horários aparecem aqui de novo.
        </p>
      </div>
    </div>
  );
}
