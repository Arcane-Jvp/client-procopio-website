import type { CSSProperties } from "react";
import { figmaPreview } from "@/data/figmaPreview";
import Logo from "@/components/atom/Logo";
import ResponsiveImage from "@/components/atom/ResponsiveImage";
import { coverPortrait } from "@/data/coverPortrait";
import "./Hero.css";

export default function Hero() {
  const desktopArt = figmaPreview("cover-desktop");
  const mobileArt = figmaPreview("cover-mobile");
  const style = {
    "--figma-cover-desktop": desktopArt ? `url("${desktopArt}")` : undefined,
    "--figma-cover-mobile": mobileArt ? `url("${mobileArt}")` : undefined,
  } as CSSProperties;

  return (
    <section className="portfolio-cover" aria-labelledby="portfolio-cover-title" style={style}
      data-figma-desktop={desktopArt ? "" : undefined} data-figma-mobile={mobileArt ? "" : undefined}>
      <h1 id="portfolio-cover-title" className="sr-only">Portfólio 2026</h1>
      <p className="sr-only">Designer gráfico, web designer e UX designer. Um pequeno passo para um futuro mais criativo.</p>
      {(!desktopArt || !mobileArt) && (
        <div className="portfolio-cover__composition" aria-hidden="true">
          <div className="portfolio-cover__pattern">
            {Array.from({ length: 24 }, (_, index) => <Logo key={index} />)}
          </div>
          <svg className="portfolio-cover__word portfolio-cover__word--desktop" aria-hidden="true" viewBox="0 0 1460 360" preserveAspectRatio="none">
            <text x="0" y="332" textLength="1457" lengthAdjust="spacingAndGlyphs">PORTFOLIO</text>
          </svg>
          <svg className="portfolio-cover__word portfolio-cover__word--mobile" aria-hidden="true" viewBox="0 0 610 635" preserveAspectRatio="none">
            <text x="0" y="280" textLength="605" lengthAdjust="spacingAndGlyphs">PORT</text>
            <text x="0" y="609" textLength="605" lengthAdjust="spacingAndGlyphs">FOLIO</text>
          </svg>
          <div className="portfolio-cover__signature" aria-hidden="true">
            <Logo className="portfolio-cover__mark" />
            <span>2026</span>
          </div>
          <div className="portfolio-cover__roles">
            Designer gráfico<br />Web designer<br />UX designer
          </div>
          <p className="portfolio-cover__tagline">Um pequeno passo<br />para um futuro<br />mais criativo</p>
          <div className="portfolio-cover__portrait" aria-hidden="true">
            <ResponsiveImage
              {...coverPortrait}
              alt=""
              loading="eager"
              fetchPriority="high"
              containerClassName="h-full w-full"
            />
          </div>
        </div>
      )}
    </section>
  );
}
