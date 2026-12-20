import { cn } from "@/lib/utils";

/**
 * Monograma do Navalha — o "N" com as laterais em curva de lâmina.
 * Vetorizado a partir de public/logo/logo-navalha.jpeg para funcionar em
 * qualquer tamanho e herdar a cor do contexto.
 */
export function MarcaNavalha({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-6 -6 112 112"
      className={cn("size-6", className)}
      role="img"
      aria-label="Navalha"
    >
      <path d="M4.8 0L34.1 0L36.1 2.4L36.1 2.9L36.5 3.4L37 4.8L38 5.8L38 6.3L38.5 6.8L39 8.2L40 9.2L40.4 10.7L41.4 11.7L41.4 12.2L41.9 12.6L42.4 14.1L43.4 15.1L43.4 15.6L43.9 16.1L44.3 17.5L45.3 18.5L45.8 20L46.8 20.9L46.8 21.4L47.3 21.9L47.8 23.4L48.7 24.3L48.7 24.8L49.2 25.3L49.7 26.8L50.7 27.8L50.7 28.2L51.2 28.7L51.7 30.2L52.6 31.2L52.6 31.7L53.1 32.2L53.6 33.6L54.6 34.6L55.1 36.1L56.1 37L56.1 37.5L56.5 38L57 38L57.5 37.5L57.5 37L58.5 36.1L59 34.6L60 33.6L60 33.1L60.4 32.6L60.9 31.2L61.9 30.2L61.9 29.7L62.4 29.2L62.9 27.8L63.9 26.8L63.9 26.3L64.3 25.8L64.3 25.3L65.3 24.3L65.3 23.9L95.6 23.9L95.6 24.3L95.1 24.8L95.1 25.8L94.6 26.3L94.6 26.8L93.6 28.2L93.6 29.2L92.6 30.7L92.6 31.7L92.2 32.2L92.2 33.1L91.7 33.6L91.7 34.6L91.2 35.1L91.2 36.1L90.7 36.5L90.7 37.5L90.2 38L90.2 39.5L89.7 40L89.7 41.4L89.2 41.9L89.2 43.4L88.7 43.9L88.7 45.8L88.2 46.3L88.2 48.7L87.8 49.2L87.8 52.6L87.3 53.1L87.3 60.4L86.8 60.9L86.8 63.4L87.3 63.9L87.3 71.2L87.8 71.7L87.8 74.6L88.2 75.1L88.2 78L88.7 78.5L88.7 80.4L89.2 80.9L89.2 82.4L89.7 82.9L89.7 84.3L90.2 84.8L90.2 86.3L90.7 86.8L90.7 87.8L91.2 88.2L91.2 89.2L91.7 89.7L91.7 90.7L92.2 91.2L92.2 92.2L92.6 92.6L92.6 93.6L93.6 95.1L93.6 96.1L94.1 96.5L94.1 97L94.6 97.5L94.6 98.5L95.6 100L65.3 100L65.3 99.5L64.8 99L64.3 97.5L63.4 96.5L62.9 95.1L61.9 94.1L61.9 93.6L61.4 93.1L60.9 91.7L60 90.7L59.5 89.2L58.5 88.2L58.5 87.8L58 87.3L57.5 85.8L56.5 84.8L56.5 84.3L56.1 83.9L55.6 82.4L54.6 81.4L54.6 80.9L54.1 80.4L53.6 79L52.6 78L52.6 77.5L52.2 77L52.2 76.5L51.2 75.6L51.2 75.1L50.7 74.6L50.2 73.1L49.2 72.2L49.2 71.7L48.7 71.2L48.2 69.7L47.3 68.7L47.3 68.2L46.8 67.8L46.3 66.3L45.3 65.3L44.8 63.9L43.9 62.9L43.9 62.4L43.4 61.9L42.9 61.9L42.4 62.4L42.4 62.9L41.9 63.4L41.4 64.8L40.4 65.8L40.4 66.3L40 66.8L39.5 68.2L38.5 69.2L38 70.7L37 71.7L37 72.2L36.5 72.6L36.1 74.1L35.1 75.1L34.6 76.5L4.3 76.5L4.3 75.6L4.8 75.1L4.8 74.6L6.3 72.2L6.3 71.2L7.3 69.7L7.3 68.7L7.8 68.2L7.8 67.3L8.2 66.8L8.2 65.8L8.7 65.3L8.7 64.3L9.2 63.9L9.2 62.9L9.7 62.4L9.7 60.9L10.2 60.4L10.2 59.5L10.7 59L10.7 57L11.2 56.5L11.2 54.6L11.7 54.1L11.7 51.7L12.2 51.2L12.2 48.7L12.6 48.2L12.6 42.9L13.1 42.4L13.1 33.6L12.6 33.1L12.6 27.8L12.2 27.3L12.2 24.3L11.7 23.9L11.7 21.4L11.2 20.9L11.2 19.5L10.7 19L10.7 17L10.2 16.5L10.2 15.1L9.7 14.6L9.7 13.6L9.2 13.1L9.2 11.7L8.7 11.2L8.7 10.2L8.2 9.7L8.2 8.7L7.3 7.3L7.3 6.3L6.8 5.8L6.8 4.8L5.3 2.4L5.3 1.4L4.8 0.9L4.8 0.4Z" fill="currentColor" />
    </svg>
  );
}

export function Logo({
  className,
  sub,
}: {
  className?: string;
  sub?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-foreground text-background">
        <MarcaNavalha className="size-[18px]" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-medium tracking-tight">Navalha</span>
        {sub ? (
          <span className="mt-1 text-[11px] text-muted-foreground">{sub}</span>
        ) : null}
      </span>
    </span>
  );
}
