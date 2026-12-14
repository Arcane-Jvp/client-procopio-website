# Ciclo do portfólio 1.8

Rastreio: issues #5 a #17 do repositório. Referência de trabalho: a auditoria comparativa do Figma com o preview local.

| Área | Referência usada | Decisão no preview |
| --- | --- | --- |
| Capa e home | Família 1.8 desktop e celular; quadros claros e escuros identificados pela aparência, não apenas pelo nome | Composição editorial responsiva, marca, ano, retrato provisório, ordem de leitura, Sobre e serviços. |
| Cases | Referências desktop por trabalho; detalhes mobile rotulados 1.6 no arquivo consultado | Manter ordem mobile robusta e blocos editoriais opcionais. Introduzir Fonte/Mockups em Baby Driver, Porsche e Hazard sem perder Processo; ML mantém o depoimento sem blocos fictícios. |
| Catálogo | Quatro colunas desktop, duas no celular, categorias e controle circular visíveis | Chips filtram a coleção; selecionar novamente remove o filtro. Se a categoria não tem trabalhos, há ação de retorno. O controle móvel expande apenas quando há itens escondidos. As interações escolhidas ainda precisam de validação editorial, já que um quadro estático não confirma o comportamento. |
| Retorno e mídia | Auditoria de estabilidade e navegação | Reserva de espaço para pôsteres; casa e retorno apontam ao índice; âncoras respeitam barra fixa, foco e mobilidade. |
| SEO | Páginas públicas 1–4 e sitemap | O build gera HTML com metadados por rota antes do JavaScript. React assume os metadados depois do boot, sem duplicá-los. |

## Prévia e publicação

- Instalação: `npm ci`. Desenvolvimento: `npm run dev`. Validação: `npm run lint`, `npm test` e `npm run build`.
- Desenvolvimento e produção listam os sete cases autorizados. No celular, cinco aparecem antes de expandir o catálogo; as sete páginas respondem em links diretos.
- Os arquivos 1–7 e a home têm título, canonical, Open Graph e Twitter no HTML inicial. Elementos auxiliares do site, como filtros e tema, precisam de JavaScript. A configuração de hosting ainda deve ser verificada no ambiente de preview antes da publicação.
- As exportações provisórias aprovadas para este PR são versionadas (ver seção abaixo). Não usar o Markdown privado de auditoria ou suas capturas como ativos do site.

## Última revisão editorial

O PR inclui as artes temporárias aprovadas e os sete registros públicos com IDs estáveis. Na migração para Cloudinary, manter as rotas e conferir novamente textos, enquadramentos, temas e o layout de celular. O uso provisório não autoriza alterações futuras de catálogo sem validação.

Repetir desktop/notebook/tablet, telefone estreito, foco, teclado, movimento reduzido e contraste após trocar os ativos. O Chromium emulado não substitui Safari/iOS real.

## Verificação integrada da etapa anterior em 14/12/2026

- Lint, 9 verificações automatizadas (incluindo os quatro casos de metadados) e build passaram no Black Water.
- Chromium local: home em 320, 390, 430, 900, 1440 e 1920 CSS px; sete rotas de case a 320, 390 e 1440 (21 combinações). Sem rolagem horizontal nas combinações verificadas; alturas da grade conferidas entre o primeiro render e a chegada à seção.
- Testados o estado vazio de Web Design, seleção de Logos, expandir catálogo no celular, fechamento do menu por Esc com foco restaurado, retorno ao catálogo pela casa e pelo link de projeto inexistente, e persistência do tema claro após recarga.
- Resposta local antes do JavaScript validada para os quatro cases públicos; URL inexistente respondeu HTTP 404 no preview do build. DOM pós-JavaScript mantém uma única tag canônica e as de compartilhamento sem duplicatas. O preview do build lista apenas os quatro cases públicos.
- Chrome/Chromium neste macOS e viewports emulados; este resultado não certifica Safari/iOS físico, compartilhamento por rastreadores reais ou o roteamento publicado na Vercel. Nenhuma implantação feita.

## Correções após a comparação visual

- Um eixo compartilhado alinha Sobre, Projetos, rodapé e cases: 80% no desktop (limitado a 100 rem) e 90% no celular. A altura da navegação é compartilhada com as páginas e medida pelo retorno às âncoras.
- Paletas móveis usam proporção 4:3; HEX fica visível, e RGB/CMYK continuam no detalhe expansível. O case carrega o pôster conforme a largura real do slot, sem alterar o `sizes` da grade.
- Links e controles sobre vermelho usam primeiro plano branco. Menu móvel, atalhos de case e controle da faixa preservam alvos de pelo menos 44 CSS px.
- Processo fica recolhido após os mockups, sem remoção da galeria existente. Os espaços provisórios dos mockups aceitam proporções individuais e, com imagem, mostram o enquadramento inteiro.
- A abertura e os intervalos móveis foram ajustados com a imagem autorizada para prévia. O recorte, a fotografia secundária, as artes tipográficas e demais imagens definitivas ainda precisam de aprovação editorial.

## Passada de desempenho sem redesenho

Comparação entre o build anterior (`b6101b4`) e o build otimizado, servidos localmente por Vite Preview no mesmo Black Water. Chromium com cache do navegador desativado, DPR 1, temas claro e escuro e mídia real via proxy. Os valores abaixo são a média dos dois temas e contam apenas os recursos de imagem vindos de `/media/`; kB decimais.

| Página | Largura CSS | Antes | Depois | Diferença |
| --- | ---: | ---: | ---: | ---: |
| Home | 390 px | 1.283 kB | 366 kB | −71,5% |
| Home | 1440 px | 1.391 kB | 423 kB | −69,6% |
| Baby Driver | 390 px | 372 kB | 198 kB | −46,9% |
| Baby Driver | 1440 px | 372 kB | 368 kB | −1,0% |

Nos dois tamanhos, Baby Driver passou de cinco para duas requisições de imagem com Processo fechado. A home manteve 14 requisições; o ganho ali veio de servir larguras adequadas em vez de arquivos grandes reduzidos pelo navegador. Cada capa crítica recebe preload responsivo no HTML estático, sem segunda requisição da mesma imagem na medição. O JS minificado caiu de 298,30 para 295,88 kB. Não extrapolar esses números para LCP em produção, outras densidades ou rede móvel real.

Repetir com `npm run build` e `npm run preview`, usando novas abas isoladas, mesmas dimensões e cache desativado, e comparando os bytes transferidos pelo painel Network. Na comparação de 12 capturas (home, Baby Driver e ML; 390/1440 px; claro/escuro), os elementos medidos variaram no máximo 0,4 CSS px, por arredondamento das imagens responsivas. A ordem, o conteúdo e as dimensões dos controles foram preservados.

## Uso provisório de artes exportadas do Figma

Em Black Water, a prévia Vite usa os WebP de `src/assets/figma-preview/`.
O material veio do botão Exportar do Figma: arquivos individuais extraídos
dos PDFs exportados, faixas tipográficas extraídas dos mesmos PDFs e somente
a arte (sem o cabeçalho) do quadro móvel exportado em PNG. Foram preparados
33 arquivos para capas, Sobre, pôsteres, espécimes e aplicações dos cases.
Eles não são capturas do navegador nem dependem de URLs temporárias do Figma.

- **Publicação temporária:** as 33 exportações estão no Git e foram aprovadas
  para o build dos sete cases. O build copia apenas a lista explícita em
  `src/data/publicPortfolioArt.json`, com nomes versionados por hash.
  TFI, Duda e Time Move Slow usam as rotas 5, 6 e 7, estão no catálogo e constam
  no sitemap, sem flag de prévia.
- **Fallback:** onde não há uma exportação aprovada, o site usa a mídia
  existente do Cloudinary ou o placeholder. Se um arquivo aprovado sumir
  ou seu hash mudar, o build falha em vez de publicar mídia inesperada. As
  paletas 5–7 são amostras digitais dos quadros, não valores de impressão.
- **Substituição obrigatória:** aprovar e subir cada imagem ao Cloudinary. Usar os
  links versionados ou public IDs correspondentes e `getResponsiveImageUrls`;
  manter as variantes desktop/mobile da capa, o enquadramento de Sobre e a
  correspondência de espécimes/mockups por case. Substituir o seletor
  `src/data/figmaPreview.ts` pelas referências do Cloudinary ligadas aos dados
  editoriais; atualizar os preloads e o inventário de CI. Remover os WebP
  temporários da pasta após validar essa troca.
- **Gate de publicação:** confirmar que `dist` tem apenas artes aprovadas e
  as sete rotas catalogadas. Rever Safari/iOS, foco, contraste e enquadramento
  após a troca pelas URLs definitivas.

A seta móvel permite expandir o catálogo de cinco para sete cases; o
estado recolhido mostra parte do quinto card. Não foi adicionado um botão equivalente
no desktop, onde os projetos da prévia já aparecem todos e a ação do símbolo
no quadro estático ainda não está definida.

## CI do portfólio

O workflow `.github/workflows/ci.yml` roda em PRs para `main`, pushes em
`main`, fila de merge e execução manual. Usa Node 24, instalação pelo lockfile,
lint sem avisos, testes de módulo, TypeScript/build e Chromium no build de
produção. Não faz deploy nem precisa de segredos ou acesso ao Cloudinary:
nos testes de navegador, o CDN é substituído por uma imagem de teste local.

`npm run test:dist` valida as rotas aprovadas (sete cases e a home), canonical,
Open Graph, sitemap, robots e preloads, exige `noindex` no 404 e bloqueia
arte extra no pacote: somente o inventário
público é permitido, e os arquivos estáticos, artes escolhidas e fontes têm
hashes em `scripts/public-asset-manifest.json` e
`src/data/publicPortfolioArt.json`, inclusive contra substituições com o mesmo nome. Atualize o inventário e os hashes somente ao aprovar novos ativos.
O teste do Chromium confirma 200 nas URLs públicas limpas e 404 nas demais,
sem fallback global de SPA na prévia de produção. Limites comprimidos atuais: 112 KiB de JS e 12 KiB de CSS. Atualize os limites
ou a lista de rotas só com justificativa explícita na revisão.

Para repetir localmente:

```sh
npm ci
npm run lint -- --max-warnings=0
npm test
npm run build
npm run test:dist
npm exec -- playwright install chromium
npm run test:browser
```

Para tornar o resultado um requisito de mesclagem, selecione
`Qualidade do portfólio` na proteção da branch `main` após a primeira
execução no GitHub. O workflow não altera a proteção da branch por conta própria.

## Aceite final: capa e navegação

A capa mantém o retrato, a textura, o monograma e o lettering como arte
decorativa. O ano, as especialidades e a frase passaram a ser texto HTML
visível e selecionável; o título acessível é único. A home inclui a mesma
capa com JavaScript desligado. As duas artes provisórias foram retocadas para
remover a cópia gravada, sem adicionar fontes, dependências ou requisições:
só a variante do breakpoint atual é baixada.

Matriz visual em Chromium no macOS: capa conferida a 320, 390, 430, 768
(checagem de tablet), 900, 1440 e 1920 CSS px. O teste automatizado cobre
os dois temas em 320/390/768, o breakpoint 767/768 com e sem JavaScript,
carregamento frio com falha forçada, menu por teclado e toque, foco e retorno
dos cases, estado vazio e 404, e a ausência do aviso editorial nos sete
cases. A auditoria do build valida também os metadados, sitemap e preloads.

Reproduzir em Chromium com `npm run test:browser`; para cobertura adicional,
`npm exec -- playwright install webkit` e
`npm run test:browser -- --browser=webkit`. O Safari instalado não estava
com automação remota habilitada e não houve iPhone físico disponível para
teste: WebKit do Playwright é cobertura complementar, não certificação do
Safari/iOS. A migração das imagens para o Cloudinary continua separada.

## Microanimações

A entrada do menu móvel usa apenas opacidade, sem deslocar as áreas de
toque. A abertura de Processo combina opacidade e deslocamento de 3 px. O menu continua fechando e devolvendo foco
imediatamente. Controles mantêm a mesma área de toque; a imagem do card é que
responde ao hover ou ao foco, sem mover os demais cards. O botão de expansão
gira o ícone existente, e as categorias mudam de cor sem atrasar a filtragem.
Não há nova animação contínua, bloqueio de rolagem nem biblioteca adicional.
Com movimento reduzido, as mudanças de estado continuam imediatas e a faixa
decorativa existente continua parada.
