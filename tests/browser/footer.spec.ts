import { expect, test } from "@playwright/test";

test("footer social glyphs match the Figma color for each theme without recoloring focus", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [colorScheme, rgb] of [["dark", "rgb(159, 19, 19)"], ["light", "rgb(53, 0, 0)"]] as const) {
      await page.emulateMedia({ colorScheme });
      for (const path of ["/", "/projetos/1"]) {
        await page.goto(path);
        const socials = page.getByRole("navigation", { name: "Redes sociais" });
        await expect(socials.getByRole("link")).toHaveCount(3);
        for (const name of ["LinkedIn", "Instagram", "Email"]) {
          const link = socials.getByRole("link", { name, exact: true });
          await expect(link.locator("svg path")).toHaveCSS("fill", rgb);
          await expect(link).toHaveCSS("color", "rgb(255, 255, 255)");
          const bounds = await link.boundingBox();
          expect(Math.min(bounds?.width ?? 0, bounds?.height ?? 0)).toBeGreaterThanOrEqual(44);
        }
      }
    }
  }
  await page.emulateMedia({ colorScheme: "dark", contrast: "more" });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Redes sociais" }).getByRole("link", { name: "LinkedIn" }).locator("svg path"))
    .toHaveCSS("fill", "rgb(255, 255, 255)");
});
