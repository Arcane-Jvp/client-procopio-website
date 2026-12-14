# Exportações provisórias do Figma (somente dev)

Pasta para os WebP **locais** extraídos de exportações autorizadas do Figma.
Os arquivos binários não são versionados nem empacotados no build público.
Se a pasta não contiver uma arte, a prévia usa a imagem existente ou o placeholder.

A capa mobile é a faixa de arte exportada, sem navegação nem conteúdo da página.
Os espécimes são somente as faixas de tipografia da arte de cada case. Os
mockups, pôsteres e fotos foram extraídos dos arquivos exportados, não de
capturas do navegador.

**Migração:** após aprovação editorial, subir cada arquivo aprovado ao Cloudinary
e conectar seu public ID às imagens de capa, Sobre, projetos e mockups. Usar
`getResponsiveImageUrls` com `sizes` de cada slot e conferir os dois temas, 320 px
e desktop. Só então remover a mídia provisória e o seletor local. A aprovação
de imagens não torna os cases 5–7 públicos automaticamente.
