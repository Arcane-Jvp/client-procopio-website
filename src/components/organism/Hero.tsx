import type { CSSProperties } from "react";
import { figmaPreview } from "@/data/figmaPreview";
import "./Hero.css";

export default function Hero() {
  const desktopArt = figmaPreview("cover-desktop");
  const mobileArt = figmaPreview("cover-mobile");
  const style = {
    "--figma-cover-desktop": desktopArt ? `url("${desktopArt}")` : "none",
    "--figma-cover-mobile": mobileArt ? `url("${mobileArt}")` : "none",
  } as CSSProperties;

  return (
    <section className="portfolio-cover" aria-labelledby="portfolio-cover-title" style={style}>
      {/* The artwork contains the decorative wordmark, monogram, texture and portrait.
          All informational copy is visible, selectable text in this single reading order. */}
      <h1 id="portfolio-cover-title" className="portfolio-cover__year">
        <span className="sr-only">Portfólio </span>2026
      </h1>
      <ul className="portfolio-cover__roles" role="list" aria-label="Especialidades">
        <li>Designer gráfico</li>
        <li>Web designer</li>
        <li>UX designer</li>
      </ul>
      <p className="portfolio-cover__tagline">
        Um pequeno passo<br /> para um futuro<br /> mais criativo
      </p>
    </section>
  );
}
