import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const image = (markup, label) => [...markup.matchAll(/<img\b[^>]*>/gu)]
  .map(([element]) => element)
  .find((element) => element.includes(`alt="${label}"`));

test("responsive media preserves the source crop and selects widths per slot", async (t) => {
  const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
  try {
    const [{ getResponsiveImageUrls }, { default: App }] = await Promise.all([
      vite.ssrLoadModule("/src/utils/cloudinary.ts"),
      vite.ssrLoadModule("/src/App.tsx"),
    ]);

    await t.test("preview, responsive variants and fallback keep the same crop", () => {
      const urls = getResponsiveImageUrls({
        publicId: "portrait.jpg",
        crop: { x: 0, y: 75, w: 800, h: 500 },
        sizes: "90vw",
        fallbackWidth: 800,
      });
      const candidates = [...urls.srcSet.matchAll(/(\/media\/\S+) (\d+)w/gu)];
      assert.ok(candidates.length > 4);
      for (const [, url, width] of candidates) {
        assert.match(url, /\/c_crop,x_0,y_75,w_800,h_500\//u);
        assert.ok(url.endsWith(`,w_${width}/portrait.jpg`));
        assert.doesNotMatch(url, /dpr_auto/u);
      }
      assert.match(urls.placeholderSrc, /\/c_crop,x_0,y_75,w_800,h_500\/[^/]*w_40[^/]*\/portrait.jpg/u);
      assert.ok(urls.src.endsWith(",w_800/portrait.jpg"));
    });

    await t.test("same poster chooses different sizes for catalog and case", () => {
      const render = (path) => renderToStaticMarkup(
        createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)),
      );
      const title = "Pôster do filme Baby Driver";
      const card = image(render("/"), title);
      const poster = image(render("/projetos/1"), title);
      assert.match(card, /sizes="[^"]*45vw - 16px/u);
      assert.match(card, /loading="lazy"/u);
      assert.match(poster, /sizes="[^"]*90vw/u);
      assert.match(poster, /loading="eager"/u);
      assert.match(poster, /fetchPriority="high"/iu);
      const process = image(render("/projetos/1"), `${title} - Foto base`);
      assert.match(process, /sizes="[^"]*90vw - 24px/u);
      assert.match(process, /loading="lazy"/u);
      assert.match(image(render("/projetos/2"), "Marcos Lopes"), /sizes="[^"]*40px, 48px/u);
    });
  } finally {
    await vite.close();
  }
});
