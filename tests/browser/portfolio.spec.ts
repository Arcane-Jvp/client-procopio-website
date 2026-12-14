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

  for (const path of ["/", "/projetos/1", "/projetos/2", "/projetos/3", "/projetos/4", "/projetos/5", "/projetos/6", "/projetos/7"]) {
    expect((await request.get(path)).status()).toBe(200);
  }
  for (const path of ["/projetos/8", "/projetos/999",
    "/src/assets/figma-preview/duda-poster.webp", "/portfolio-art/duda-poster.webp"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Portfólio 2026" })).toBeAttached();
  const cards = page.locator("#grade-projetos a");
  await expect(cards).toHaveCount(7);
  await page.getByRole("button", { name: "Logos", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute("href", "/projetos/2");
  await page.getByRole("button", { name: "Web Design", exact: true }).click();
  await expect(page.getByText("Nenhum projeto nesta categoria.")).toBeVisible();
  await page.getByRole("button", { name: "Mostrar todos os projetos" }).click();
  await expect(cards).toHaveCount(7);

  await page.getByRole("link", { name: "Abrir projeto: Pôster Em Ritmo de Fuga" }).click();
  await expect(page).toHaveURL(/\/projetos\/1$/u);
  const poster = page.getByRole("img", { name: "Pôster do filme Baby Driver" });
  await expect(poster).toHaveAttribute("src", /^\/portfolio-art\/baby-poster\.[0-9a-f]{12}\.webp$/u);
  await expect.poll(() => poster.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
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
      const cover = page.locator(".portfolio-cover");
      const mode = width < 768 ? "mobile" : "desktop";
      await expect.poll(() => cover.evaluate((node) => getComputedStyle(node).backgroundImage))
        .toMatch(new RegExp(`/portfolio-art/cover-${mode}\\.[0-9a-f]{12}\\.webp`, "u"));
      const response = await page.request.get(await cover.evaluate((node) => {
        const css = getComputedStyle(node).backgroundImage;
        return css.match(/url\("([^"]+)"\)/u)?.[1] ?? "";
      }));
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/webp");

      if (width < 640) {
        const cards = page.locator("#grade-projetos a");
        await expect(cards).toHaveCount(5);
        await page.getByRole("button", { name: "Mostrar mais projetos", exact: true }).click();
        await expect(cards).toHaveCount(7);
        await expect(page.getByRole("link", { name: "Abrir projeto: Time Move Slow" })).toBeVisible();
        await page.getByRole("button", { name: "Mostrar menos projetos", exact: true }).click();
        await expect(cards).toHaveCount(5);
      }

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
      const specimen = page.getByRole("img", { name: "Rocky Compressed e Vicente" });
      await expect(specimen).toHaveAttribute("src", /^\/portfolio-art\/hazard-specimen\.[0-9a-f]{12}\.webp$/u);
      await specimen.scrollIntoViewIfNeeded();
      await expect.poll(() => specimen.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      const mockups = page.locator("#project-mockups").locator("xpath=..").locator("figure img");
      await expect(mockups).toHaveCount(3);
    });
  }
}

test("newly released cases serve their real artwork and approved mockups", async ({ page }) => {
  for (const [id, slug, mockupCount] of [["5", "tfi", 3], ["6", "duda", 2], ["7", "time", 3]] as const) {
    await page.goto(`/projetos/${id}`);
    const poster = page.locator(`main img[src^="/portfolio-art/${slug}-poster."]`);
    await expect(poster).toBeVisible();
    await expect.poll(() => poster.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole("region", { name: "Mockups" }).locator("figure img")).toHaveCount(mockupCount);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  }
});

test("cover copy is visible HTML and only the matching artwork is downloaded", async ({ browser }) => {
  for (const width of [320, 767, 768, 1920]) {
    for (const javaScriptEnabled of [true, false]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, javaScriptEnabled });
      try {
        const page = await ctx.newPage();
        const covers: string[] = [];
        page.on("request", (req) => {
          const path = new URL(req.url()).pathname;
          if (/\/portfolio-art\/cover-(desktop|mobile)\./u.test(path)) covers.push(path);
        });
        await page.goto(origin);
        const cover = page.getByRole("region", { name: "Portfólio 2026" });
        await expect(cover.getByRole("heading", { name: "Portfólio 2026" })).toHaveCount(1);
        await expect(cover.getByRole("heading", { name: "Portfólio 2026" })).toBeInViewport();
        const roles = cover.getByRole("list", { name: "Especialidades" });
        await expect(roles.getByRole("listitem")).toHaveText(["Designer gráfico", "Web designer", "UX designer"]);
        await expect(roles).toBeInViewport();
        await expect(cover.getByText("Um pequeno passo para um futuro mais criativo")).toBeInViewport();
        await expect.poll(() => covers.length).toBe(1);
        expect(covers[0]).toMatch(width < 768 ? /cover-mobile\./u : /cover-desktop\./u);
        const left = await roles.boundingBox();
        const right = await cover.locator(".portfolio-cover__tagline").boundingBox();
        expect(left && right && left.x + left.width).toBeLessThan(right!.x);
      } finally {
        await ctx.close();
      }
    }
  }
});

test("none of the seven published cases displays an editorial preview banner", async ({ page }) => {
  for (const id of [1, 2, 3, 4, 5, 6, 7]) {
    await page.goto(`/projetos/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Prévia editorial|Materiais provisórios, não publicados/iu)).toHaveCount(0);
  }
});

test("touch navigation and a cold catalog image failure keep the layout usable", async ({ browser }) => {
  for (const width of [320, 390, 430]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 650 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    try {
      const page = await ctx.newPage();
      let failImage!: () => void;
      const pending = new Promise<void>((resolve) => { failImage = resolve; });
      await page.route("**/portfolio-art/baby-poster.*.webp", async (route) => {
        await pending;
        await route.abort();
      });
      await page.goto(origin, { waitUntil: "domcontentloaded" });
      const toggler = page.getByRole("button", { name: "Abrir menu" });
      await toggler.tap();
      await page.getByRole("dialog", { name: "Menu móvel" }).getByRole("link", { name: /Projetos/u }).tap();
      await expect(page).toHaveURL(/\/#projetos$/u);
      const card = page.getByRole("link", { name: "Abrir projeto: Pôster Em Ritmo de Fuga" });
      await card.scrollIntoViewIfNeeded();
      const before = (await card.boundingBox())?.height ?? 0;
      expect(before).toBeGreaterThan(100);
      failImage();
      await expect(card.getByText("Imagem indisponível")).toBeVisible();
      const after = (await card.boundingBox())?.height ?? 0;
      expect(after).toBeCloseTo(before, 1);
      await expectNoHorizontalOverflow(page);
    } finally {
      await ctx.close();
    }
  }
});

test("microanimations preserve layout, focus and state with or without reduced motion", async ({ page, browserName }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const moving = reducedMotion === "no-preference";
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const card = page.getByRole("link", { name: "Abrir projeto: Pôster Em Ritmo de Fuga" });
    await card.scrollIntoViewIfNeeded();
    const before = await card.boundingBox();
    await card.hover();
    const art = card.locator(":scope > :first-child");
    await expect.poll(() => art.evaluate((el) => getComputedStyle(el).scale)).toBe(moving ? "1.04" : "none");
    expect(await card.boundingBox()).toEqual(before);
    await page.mouse.move(8, 100);
    const lastFilter = page.getByRole("button", { name: "Web Design", exact: true });
    await lastFilter.focus();
    await page.keyboard.press("Tab");
    // WebKit on macOS can reserve plain Tab for controls; Option+Tab includes links.
    if (browserName === "webkit" && !(await card.evaluate((node) => node === document.activeElement))) {
      await lastFilter.focus();
      await page.keyboard.press("Alt+Tab");
    }
    await expect(card).toBeFocused();
    await expect(card).toHaveCSS("outline-style", "solid");
    await expect.poll(() => art.evaluate((el) => getComputedStyle(el).scale)).toBe(moving ? "1.025" : "none");
    const logos = page.getByRole("button", { name: "Logos", exact: true });
    await logos.click();
    await expect(logos).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#grade-projetos a")).toHaveCount(1);

    await page.setViewportSize({ width: 390, height: 750 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Abrir menu" });
    await toggle.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("dialog", { name: "Menu móvel" });
    await expect(menu.getByRole("link", { name: "Contato" })).toBeFocused();
    expect(await menu.evaluate((el) => getComputedStyle(el).animationName)).toBe(moving ? "portfolio-menu-in" : "none");
    await expect(menu).toHaveCSS("translate", "none");
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(toggle).toBeFocused();

    await page.getByRole("button", { name: "Mostrar mais projetos" }).click();
    const expanded = page.getByRole("button", { name: "Mostrar menos projetos" });
    await expect(expanded).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => expanded.locator("svg").evaluate((el) => getComputedStyle(el).rotate)).toBe("180deg");
    await expect(page.locator("#grade-projetos a")).toHaveCount(7);

    await page.goto("/projetos/1");
    await page.locator("#project-process").focus();
    await page.keyboard.press("Enter");
    const details = page.locator("details[open] > .portfolio-motion-details");
    await expect(details).toBeVisible();
    expect(await details.evaluate((el) => getComputedStyle(el).animationName)).toBe(moving ? "portfolio-details-in" : "none");
    await page.keyboard.press("Enter");
    await expect(details).toHaveCount(0);
    await expect(page.locator("#project-process")).toBeFocused();
  }
});
