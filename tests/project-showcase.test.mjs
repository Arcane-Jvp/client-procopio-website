import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createSsrTestServer } from "./helpers/vite-ssr.mjs";

test("portfolio cases distinguish typography, mockups, process and feedback", async () => {
  const vite = await createSsrTestServer();
  try {
    const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
    const view = (id) => renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: [`/projetos/${id}`] }, createElement(App)),
    );

    for (const [id, fonts] of [["1", ["Gunsplay"]], ["3", ["Uniwars"]], ["4", ["Rocky Compressed", "Vicente"]]]) {
      const html = view(id);
      assert.match(html, /<h1[^>]*>Pôster/);
      assert.match(html, /id="palette-heading"/);
      for (const font of fonts) assert.ok(html.includes(font));
      assert.ok(html.indexOf('id="project-type"') < html.indexOf('id="project-mockups"'));
      assert.ok(html.indexOf('id="project-mockups"') < html.indexOf('id="project-process"'));
      assert.match(html, /<details class="group[^"]*"><summary id="project-process"/);
      assert.match(html, /Processo do projeto/);
      assert.match(html, /sizes="\(width &lt; 48rem\) 90vw/);
      assert.equal((html.match(/Imagem provisória/g) ?? []).length, 3);
    }

    const logo = view("2");
    assert.match(logo, /Feedback do cliente/);
    assert.doesNotMatch(logo, /id="(?:project-type|project-mockups|project-process|palette-heading)"/);
    assert.match(view("999"), /name="robots" content="noindex(?:, nofollow)?"/);
    assert.match(view("999"), /href="\/#projetos"[^>]*>Voltar para projetos/);
  } finally {
    await vite.close();
  }
});
