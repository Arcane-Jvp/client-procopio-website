import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

test("project canonical and share URLs match the public project route", async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
  });

  try {
    const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
    const { projects } = await vite.ssrLoadModule("/src/data/projects/index.ts");
    const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
    assert.ok(projects.length > 0, "Expected published projects");

    for (const { id } of projects) {
      await t.test(`/projetos/${id}`, () => {
        const path = `/projetos/${id}`;
        const expected = `https://procoopio.com.br${path}`;
        const html = renderToStaticMarkup(
          createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)),
        );

        assert.ok(sitemap.includes(`<loc>${expected}</loc>`));
        const metadata = {
          canonical: html.match(/<link rel="canonical" href="([^"]+)"/u)?.[1],
          openGraph: html.match(/<meta property="og:url" content="([^"]+)"/u)?.[1],
          twitter: html.match(/<meta property="twitter:url" content="([^"]+)"/u)?.[1],
        };
        assert.deepEqual(metadata, {
          canonical: expected,
          openGraph: expected,
          twitter: expected,
        });
      });
    }
  } finally {
    await vite.close();
  }
});
