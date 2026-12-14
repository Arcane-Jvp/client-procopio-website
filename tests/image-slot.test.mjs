import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("a lazy image with a known ratio occupies its slot before it loads", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
  });
  try {
    const { default: ImageSlot } = await vite.ssrLoadModule("/src/components/atom/ResponsiveImage.tsx");
    const html = renderToStaticMarkup(createElement(ImageSlot, {
      src: "/poster.webp",
      srcSet: "/poster-sm.webp 320w, /poster.webp 640w",
      sizes: "50vw",
      alt: "Cartaz",
      placeholderSrc: "/poster-preview.webp",
      aspectRatio: "1 / 1.4142",
    }));
    assert.match(html, /width:100%;height:auto;aspect-ratio:1 \/ 1\.4142/u);
    assert.match(html, /alt="Cartaz" loading="lazy"/u);
    assert.match(html, /src="\/poster-preview\.webp" alt="" loading="lazy"[^>]+aria-hidden="true"/u);
    assert.match(html, /opacity:0;position:absolute;inset:0/u);

    const noRatio = renderToStaticMarkup(createElement(ImageSlot, { src: "/portrait.webp", alt: "Retrato" }));
    assert.doesNotMatch(noRatio, /aspect-ratio/u);
    assert.match(noRatio, /position:relative;overflow:hidden;width:100%;height:100%/u);
  } finally {
    await vite.close();
  }
});
