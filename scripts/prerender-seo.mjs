import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const dist = new URL("../dist/", import.meta.url);
const template = await readFile(new URL("index.html", dist), "utf8");
const marker = /<!-- SEO_FALLBACK_START -->[\s\S]*?<!-- SEO_FALLBACK_END -->/u;
if (!marker.test(template)) throw new Error("Missing static SEO placeholder");

const vite = await createServer({
  mode: "production",
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, ws: false, watch: null },
});
try {
  const [{ default: App }, { projects }, { coverPortrait }] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx"),
    vite.ssrLoadModule("/src/data/projects/index.ts"),
    vite.ssrLoadModule("/src/data/coverPortrait.ts"),
  ]);
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const renderHead = (path, image) => {
    const markup = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)));
    const tags = markup.match(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*rel="canonical"[^>]*>|<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gu) ?? [];
    const canonical = tags.find((tag) => tag.startsWith("<link"));
    if (!tags[0]?.startsWith("<title") || !canonical) throw new Error(`Missing route metadata for ${path}`);
    const metadata = tags.map((tag) => tag.replace(/^<(title|meta|link|script)/u, "<$1 data-static-seo"));
    if (image?.srcSet && image.sizes) {
      // Keep the image request independent of the JavaScript entry and let
      // the browser select the same variant as the rendered image.
      metadata.push(renderToStaticMarkup(createElement("link", {
        rel: "preload", as: "image", imageSrcSet: image.srcSet,
        imageSizes: image.sizes, fetchPriority: "high",
      })));
    }
    return metadata.join("\n    ");
  };
  const seen = new Set();
  await mkdir(new URL("projetos/", dist), { recursive: true });
  for (const { id, srcSet, sizes } of projects) {
    if (!/^\d+$/u.test(id) || seen.has(id)) throw new Error(`Invalid public project identifier: ${id}`);
    seen.add(id);
    const path = `/projetos/${id}`;
    if (!sitemap.includes(`<loc>https://procoopio.com.br${path}</loc>`)) throw new Error(`Missing sitemap route: ${path}`);
    await writeFile(new URL(`projetos/${id}.html`, dist), template.replace(marker, () => renderHead(path, { srcSet, sizes })));
  }
  await writeFile(new URL("index.html", dist), template.replace(marker, () => renderHead("/", coverPortrait)));
  await writeFile(new URL("404.html", dist), template.replace(marker, '<title data-static-seo>Página não encontrada | Procópio</title>\n    <meta data-static-seo name="robots" content="noindex, nofollow" />').replace(
    '<div id="root"></div>',
    '<div id="root"></div><noscript><main><h1>Página não encontrada</h1><a href="/#projetos">Voltar para projetos</a></main></noscript>',
  ));
} finally {
  await vite.close();
}
