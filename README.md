# Navalha — protótipo de usabilidade

Front-end em Next.js que demonstra o modelo do sistema Navalha: gestão de
barbearia, pagamentos, Clube de Assinaturas e inteligência comercial.

**Não há back-end.** Todos os dados são fictícios, gerados por uma semente
determinística, e o estado vive em memória no navegador (com sessão guardada
em `sessionStorage`, para que recarregar a página no meio de uma apresentação
não apague o que já foi demonstrado).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de produção (o service worker só registra aqui)
npm start
```

## As três superfícies

O botão fixo no canto inferior direito alterna entre elas, troca o tema e
reinicia a demonstração.

| Rota | O que é | Para quem |
|---|---|---|
| `/` | Site: posicionamento, 4 pilares de monetização, 3 ondas | Investidor e dono de barbearia |
| `/planos` | Essencial, Pro e Rede, add-ons e a conta dos pagamentos | Comercial |
| `/calculadora` | Custo Total do Navalha por barbearia **e** projeção do modelo por cenário | Investidor |
| `/painel` | Painel da barbearia — 11 telas | Dono / gerente |
| `/app` | App do cliente final (PWA instalável) | Cliente da barbearia |

### Painel da barbearia

`/painel` visão geral · `agenda` grade por barbeiro com encaixe ·
`pdv` comanda, pagamento e decomposição da taxa · `clientes` base com
situação e recuperação · `clube` assinaturas e MRR · `inteligencia` ociosidade,
faltas, inativos · `ia` conversas do agente no WhatsApp ·
`equipe` comissões e ocupação · `financeiro` conciliação e recebíveis ·
`estoque` margem e reposição · `plano` plano Navalha, add-ons e Custo Total.

## Roteiro sugerido de apresentação (≈10 min)

1. **`/`** — o problema e os quatro pilares. Ancora a conversa antes de abrir tela.
2. **`/painel`** — o dia da barbearia: faturamento, ocupação, o que o Navalha sugere.
3. **`/painel/agenda`** — clique num espaço vazio e crie um agendamento ao vivo.
4. **`/painel/pdv`** — feche uma comanda e abra *“Ver a economia desta transação”*:
   é onde o modelo de pagamentos fica visível sem mentira para a barbearia.
5. **`/painel/inteligencia`** — o mapa de ociosidade e um insight aplicado em 1 clique.
6. **`/painel/clube`** — receita recorrente e o percentual do Navalha, aberto.
7. **`/app`** — a mesma barbearia pelo olho do cliente; assine o Clube ao vivo.
8. **`/painel/plano`** — o Custo Total somado, comparado ao faturamento.
9. **`/calculadora`**, aba *Modelo do Navalha* — cenário conservador mostra
   LTV/CAC de 1,3×: o modelo só fecha a partir do cenário realista. É o ponto
   honesto da conversa com investidor.

O botão flutuante devolve tudo ao estado inicial a qualquer momento.

## Onde mexer

| Arquivo | O que controla |
|---|---|
| `src/lib/demo/pricing.ts` | Planos, add-ons, taxas de cartão/Pix, take rate do Clube, cenários financeiros |
| `src/lib/demo/seed.ts` | Barbearia, equipe, serviços, produtos, clientes, agenda, histórico, insights |
| `src/lib/demo/metrics.ts` | Indicadores derivados (ocupação, comissões, MRR, Custo Total) |
| `src/lib/demo/store.ts` | Estado da demo e as ações (agendar, fechar comanda, assinar…) |
| `src/app/globals.css` | Tema: preto fosco, branco gelo e vinho, nos dois modos |
| `src/components/navalha/logo.tsx` | Monograma vetorizado de `public/logo/logo-navalha.jpeg` |

A semente é determinística (`mulberry32`), mas ancorada em **hoje**: a agenda
sempre mostra o dia da apresentação. Trocar o número da semente em
`seed.ts` gera outra barbearia plausível.

### Números

Todos os valores são ilustrativos. As taxas seguem a lógica da análise
estratégica: a barbearia paga a taxa do meio de pagamento e o Navalha fica com
o *spread* entre a condição negociada e o custo do parceiro — não existe
cobrança extra por venda. O percentual do Clube (8%) incide só sobre
assinaturas recebidas dentro da plataforma.

## Design

Preto fosco, branco gelo e vinho — uma cor de marca só. Tipografia:
**Instrument Sans** na interface e **Newsreader** apenas nos títulos de
página. Cantos a 4px, ícone só quando ele carrega informação sozinho
(navegação, quantidade, avaliação), cor reservada para o que exige ação.

Os gráficos usam a mesma rampa de vinho, validada com o script de
acessibilidade: hue único, lightness monotônica e ponta clara acima de 2:1
na superfície de cada tema. Nos três cenários da calculadora a rampa é
ordinal — quanto maior a grandeza, mais contraste contra o fundo.

## PWA

`/app` é instalável: manifesto em `src/app/manifest.ts`, service worker em
`public/sw.js` (rede primeiro para navegação, cache primeiro para estáticos,
com tela `/offline`). O service worker **só registra em produção** — rode
`npm run build && npm start` para testar a instalação.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 ·
shadcn/ui sobre Radix · Recharts · Zustand · TypeScript estrito.
# navalha
