import { expect, test, type Page } from "@playwright/test";

const origin = "http://127.0.0.1:4173";
const fixture = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560"><rect width="400" height="560" fill="#812234"/></svg>';

test.beforeEach(async ({ context }) => {
  // CI checks application behavior, not availability of the image CDN.
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.startsWith("/media/")) {
      return route.fulfill({ status: 200, contentType: "image/svg+xml", body: fixture });
    }
    return route.continue();
  });
});

async function expectNoHorizontalOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
}

test("public route contract, catalog filters, and anchored case return", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  for (const path of ["/", "/projetos/1", "/projetos/2", "/projetos/3", "/projetos/4"]) {
    expect((await request.get(path)).status()).toBe(200);
  }
  for (const path of ["/projetos/5", "/projetos/6", "/projetos/7", "/projetos/999",
    "/src/assets/figma-preview/duda-poster.webp"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Portfólio 2026" })).toBeAttached();
  const cards = page.locator("#grade-projetos a");
  await expect(cards).toHaveCount(4);
  await page.getByRole("button", { name: "Logos", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute("href", "/projetos/2");
  await page.getByRole("button", { name: "Web Design", exact: true }).click();
  await expect(page.getByText("Nenhum projeto nesta categoria.")).toBeVisible();
  await page.getByRole("button", { name: "Mostrar todos os projetos" }).click();
  await expect(cards).toHaveCount(4);

  await page.getByRole("link", { name: "Abrir projeto: Pôster Em Ritmo de Fuga" }).click();
  await expect(page).toHaveURL(/\/projetos\/1$/u);
  await expect(page.locator("link[rel=canonical]")).toHaveCount(1);
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", "https://procoopio.com.br/projetos/1");
  const process = page.getByText("Processo do projeto", { exact: true });
  await expect(page.getByRole("heading", { name: "Foto base" })).toBeHidden();
  await process.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Foto base" })).toBeVisible();

  await page.getByRole("link", { name: "Ir para projetos" }).click();
  await expect(page).toHaveURL(/\/#projetos$/u);
  await expect(page.locator("#projetos")).toBeFocused();
  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`layout ${width}px · tema ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      await expectNoHorizontalOverflow(page);

      if (width < 768) {
        const toggle = page.getByRole("button", { name: "Abrir menu" });
        await toggle.focus();
        await page.keyboard.press("Enter");
        const menu = page.getByRole("dialog", { name: "Menu móvel" });
        await expect(menu).toBeVisible();
        await expect(menu.getByRole("link", { name: "Contato" })).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(menu).toBeHidden();
        await expect(toggle).toBeFocused();
        await toggle.click();
        await menu.getByRole("button", { name: "Alternar tema" }).click();
        const next = colorScheme === "dark" ? "light" : "dark";
        await expect(page.locator("html")).toHaveAttribute("data-theme", next);
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", next);
      } else {
        await expect(page.getByRole("navigation", { name: "Navegação principal" })).toBeVisible();
        const widths = await page.locator(".portfolio-about__services dd")
          .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
        expect(widths).toHaveLength(3);
        expect(Math.min(...widths)).toBeGreaterThan(220);
      }

      await page.goto("/projetos/4");
      await expectNoHorizontalOverflow(page);
      await expect(page.locator("[title^='#']")).toHaveCount(5);
      const specimen = page.getByText("Rocky Compressed", { exact: true });
      await expect(specimen).toBeVisible();
      const rangeRows = await specimen.evaluate(async (element) => {
        await document.fonts.ready;
        const node = element.firstChild!;
        const text = node.textContent!;
        const start = text.indexOf("Compressed");
        const first = new Range(), last = new Range();
        first.setStart(node, start); first.setEnd(node, start + 1);
        last.setStart(node, text.length - 1); last.setEnd(node, text.length);
        return [first.getBoundingClientRect().y, last.getBoundingClientRect().y];
      });
      expect(rangeRows[0]).toBe(rangeRows[1]);
    });
  }
}
