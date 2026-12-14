import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

test("case toolbar links back to the catalog and retains adjacent case targets", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
  });
  try {
    const { default: ProjectHeader } = await vite.ssrLoadModule("/src/components/organism/ProjectHeader.tsx");
    const markup = renderToStaticMarkup(createElement(
      MemoryRouter,
      { initialEntries: ["/projetos/2"] },
      createElement(ProjectHeader, {
        projectId: "2",
        prevProject: { id: "1", title: "Primeiro" },
        nextProject: { id: "3", title: "Terceiro" },
      }),
    ));
    assert.match(markup, /aria-label="Ir para projetos"[^>]+href="\/#projetos"/u);
    assert.match(markup, /aria-label="Projeto anterior Primeiro"[^>]+href="\/projetos\/1"/u);
    assert.match(markup, /aria-label="Próximo projeto Terceiro"[^>]+href="\/projetos\/3"/u);
  } finally {
    await vite.close();
  }
});
