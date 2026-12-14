import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createSsrTestServer } from "./helpers/vite-ssr.mjs";

test("catalog lists all seven approved projects", async () => {
  const vite = await createSsrTestServer();
  try {
    const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
    const { projects } = await vite.ssrLoadModule("/src/data/projects/index.ts");
    assert.deepEqual(projects.map((project) => project.id), ["1", "2", "3", "4", "5", "6", "7"]);
    const render = (path) => renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)),
    );
    const home = render("/");
    assert.match(home, /aria-label="Categorias de projetos"/u);
    for (const category of ["Design Gráfico", "Logos", "Web Design"]) assert.ok(home.includes(category));
    for (const [id, title] of [["5", "Cardápio TFI"], ["6", "Convite Duda"], ["7", "Time Move Slow"]]) {
      const page = render(`/projetos/${id}`);
      assert.ok(page.includes(title));
      assert.doesNotMatch(page, /name="robots" content="noindex|Materiais provisórios, não publicados/u);
    }
    assert.match(render("/projetos/8"), /name="robots" content="noindex, nofollow"/u);
  } finally {
    await vite.close();
  }
});
