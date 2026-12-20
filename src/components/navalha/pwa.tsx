"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PromptInstalacao extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function RegistrarServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    const id = window.setTimeout(() => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }, 1200);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}

export function BannerInstalar() {
  const [evento, setEvento] = useState<PromptInstalacao | null>(null);
  const [oculto, setOculto] = useState(false);

  useEffect(() => {
    const aoReceber = (e: Event) => {
      e.preventDefault();
      setEvento(e as PromptInstalacao);
    };
    window.addEventListener("beforeinstallprompt", aoReceber);
    return () => window.removeEventListener("beforeinstallprompt", aoReceber);
  }, []);

  if (!evento || oculto) return null;

  return (
    <div className="mx-4 mb-3 flex items-center gap-3 rounded-md border bg-card p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Instalar o Navalha</p>
        <p className="text-xs text-muted-foreground">
          Abre direto na tela de início, sem navegador.
        </p>
      </div>
      <Button
        size="sm"
        onClick={async () => {
          await evento.prompt();
          await evento.userChoice;
          setEvento(null);
        }}
      >
        Instalar
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Agora não"
        onClick={() => setOculto(true)}
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
