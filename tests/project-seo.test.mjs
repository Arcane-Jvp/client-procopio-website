import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createSsrTestServer } from "./helpers/vite-ssr.mjs";

test("project canonical and share URLs match the public project route", async (t) => {
  const vite = await createSsrTestServer();

  try {
    const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
    const { projects } = await vite.ssrLoadModule("/src/data/projects/index.ts");
    const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
    assert.ok(projects.length > 0, "Expected published projects");

    for (const { id, src } of projects) {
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
          twitter: html.match(/<meta name="twitter:url" content="([^"]+)"/u)?.[1],
        };
        assert.deepEqual(metadata, {
          canonical: expected,
          openGraph: expected,
          twitter: expected,
        });
        const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u);
        assert.ok(jsonLd, "Expected CreativeWork JSON-LD");
        const schema = JSON.parse(jsonLd[1]);
        const image = typeof src === "string" ? new URL(src, expected).href : undefined;
        assert.equal(schema.image, image);
        if (image) {
          assert.equal(html.match(/<meta property="og:image" content="([^"]+)"/u)?.[1], image);
          assert.equal(html.match(/<meta name="twitter:image" content="([^"]+)"/u)?.[1], image);
        }
      });
    }
  } finally {
    await vite.close();
  }
});
