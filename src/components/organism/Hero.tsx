import Logo from "@/components/atom/Logo";
import CachedImage from "@/components/atom/OtimizedImage";
import { getResponsiveImageUrls } from "@/utils/cloudinary";
import "./Hero.css";

// Temporary: replace with the approved, transparent 1.8 cover portrait.
const coverPortrait = getResponsiveImageUrls(
  { publicId: "Copio_kphmvi.jpg", size: "large" },
  "(max-width: 767px) 100vw, 55vw",
);

export default function Hero() {
  return (
    <section className="portfolio-cover" aria-labelledby="portfolio-cover-title">
      <div className="portfolio-cover__pattern" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => <Logo key={index} />)}
      </div>
      <h1 id="portfolio-cover-title" className="sr-only">Portfólio 2026</h1>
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
        <CachedImage
          {...coverPortrait}
          alt=""
          loading="eager"
          fetchPriority="high"
          containerClassName="h-full w-full"
        />
      </div>
    </section>
  );
}
