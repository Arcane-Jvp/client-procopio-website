# Ciclo do portfólio 1.8

Rastreio: issues #5 a #17 do repositório. Referência de trabalho: a auditoria comparativa do Figma com o preview local.

| Área | Referência usada | Decisão no preview |
| --- | --- | --- |
| Capa e home | Família 1.8 desktop e celular; quadros claros e escuros identificados pela aparência, não apenas pelo nome | Composição editorial responsiva, marca, ano, retrato provisório, ordem de leitura, Sobre e serviços. |
| Cases | Referências desktop por trabalho; detalhes mobile rotulados 1.6 no arquivo consultado | Manter ordem mobile robusta e blocos editoriais opcionais. Introduzir Fonte/Mockups em Baby Driver, Porsche e Hazard sem perder Processo; ML mantém o depoimento sem blocos fictícios. |
| Catálogo | Quatro colunas desktop, duas no celular, categorias e controle circular visíveis | Chips filtram a coleção; selecionar novamente remove o filtro. Se a categoria não tem trabalhos, há ação de retorno. O controle móvel expande apenas quando há itens escondidos. As interações escolhidas ainda precisam de validação editorial, já que um quadro estático não confirma o comportamento. |
| Retorno e mídia | Auditoria de estabilidade e navegação | Reserva de espaço para pôsteres; casa e retorno apontam ao índice; âncoras respeitam barra fixa, foco e mobilidade. |
| SEO | Páginas públicas 1–4 e sitemap | O build gera HTML com metadados por rota antes do JavaScript. React assume os metadados depois do boot, sem duplicá-los. Os rascunhos não são incluídos no sitemap ou HTML público. |

## Prévia e publicação

- Instalação: `npm ci`. Desenvolvimento: `npm run dev`. Validação: `npm run lint`, `npm test` e `npm run build`.
- A aba de desenvolvimento mostra sete projetos: quatro existentes e três rascunhos marcados. Os rascunhos têm rotas para revisão, mensagem editorial e `noindex`. **O build público padrão contém apenas os quatro cases existentes.** Não usar `VITE_SHOW_PORTFOLIO_DRAFTS=true` em produção.
- Os arquivos 1–4 e a home têm título, canonical, Open Graph e Twitter no HTML inicial. Elementos auxiliares do site, como filtros e tema, precisam de JavaScript. A configuração de hosting ainda deve ser verificada no ambiente de preview antes da publicação.
- Não há cópia de arte inédita do Figma no repositório. Não usar o Markdown privado de auditoria ou suas capturas como ativos do site.

## Última revisão editorial

Antes de publicar, substituir retrato/arte de capa e mockups provisórios por arquivos autorizados; validar textos de perfil e serviço, variantes claras/escuras, e selecionar descrições e visuais definitivos dos três novos trabalhos. Confirmar filtros e padrão mobile dos cases com o cliente. Quando aprovados, mover os novos registros de preview para a lista pública com IDs estáveis e atualizar sitemap, metadados e testes. Não confundir aprovação para editar com aprovação para publicar.

Repetir desktop/notebook/tablet, telefone estreito, foco, teclado, movimento reduzido e contraste após trocar os ativos. O Chromium emulado não substitui Safari/iOS real.

## Verificação integrada em 14/12/2026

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
