import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

test("catalog previews stay separate from the four public projects", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
  });
  try {
    const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
    const { projects } = await vite.ssrLoadModule("/src/data/projects/index.ts");
    const { portfolioProjects } = await vite.ssrLoadModule("/src/data/projects/previewProjects.tsx");
    assert.deepEqual(projects.map((project) => project.id), ["1", "2", "3", "4"]);
    assert.deepEqual(portfolioProjects.filter((project) => project.draft).map((project) => project.id), ["5", "6", "7"]);
    const render = (path) => renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)),
    );
    const home = render("/");
    assert.match(home, /aria-label="Categorias de projetos"/u);
    for (const category of ["Design Gráfico", "Logos", "Web Design"]) assert.ok(home.includes(category));
    const draft = render("/projetos/5");
    assert.match(draft, /name="robots" content="noindex, nofollow"/u);
    assert.match(draft, /Materiais provisórios, não publicados/u);
    assert.doesNotMatch(render("/projetos/1"), /name="robots" content="noindex/u);
  } finally {
    await vite.close();
  }
});
