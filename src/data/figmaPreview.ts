import publicArt from "./publicPortfolioArt.json";

export function publicPortfolioArt(name: string): string | undefined {
  if (!Object.hasOwn(publicArt, name)) return undefined;
  const digest = publicArt[name as keyof typeof publicArt];
  return `/portfolio-art/${name}.${digest.slice(0, 12)}.webp`;
}

// Exports for unpublished cases stay in the dev preview; only entries in the
// explicit public art inventory are available in the production application.
const assets = import.meta.env.DEV && !import.meta.env.SSR
  ? import.meta.glob("/src/assets/figma-preview/*.webp")
  : {};

export function figmaPreview(name: string): string | undefined {
  if (import.meta.env.MODE === "production" || import.meta.env.PROD) return publicPortfolioArt(name);
  if (!import.meta.env.DEV || import.meta.env.SSR) return undefined;
  const path = `/src/assets/figma-preview/${name}.webp`;
  return Object.hasOwn(assets, path) ? path : undefined;
}

const projects: Record<string, { prefix: string; fonts?: string[]; specimenHeight?: number; palette?: string[]; mockups: string[] }> = {
  "1": { prefix: "baby", specimenHeight: 306, fonts: ["Gunsplay"], mockups: ["Pôster emoldurado", "Pôster curvado", "Pôster instalado"] },
  "3": { prefix: "porsche", specimenHeight: 306, fonts: ["Uniwars"], mockups: ["Pôster em vitrine", "Pôster em suporte de rua", "Pôster em painel"] },
  "4": { prefix: "hazard", specimenHeight: 322, fonts: ["Rocky Compressed", "Vicente"], mockups: ["Pôster em painel", "Pôster curvado", "Pôster emoldurado"] },
  "5": { prefix: "tfi", specimenHeight: 322, palette: ["#F7EF68", "#E6B505", "#5B3B1A", "#1E2B59", "#FAF6DD"], fonts: ["Gelato Luxe", "Puffin Display Soft"], mockups: ["Cardápio em suporte", "Menu instalado", "Cardápio curvado"] },
  "6": { prefix: "duda", palette: ["#28193F", "#402965", "#D10E64", "#F9D9E9", "#26A5B6"], mockups: ["Convite curvado", "Convites impressos"] },
  "7": { prefix: "time", specimenHeight: 320, palette: ["#2669BF", "#193559", "#F2EED8"], fonts: ["Contempora Sans"], mockups: ["Pôster curvado", "Pôster em painel", "Pôster na parede"] },
};

export function figmaProjectPreview(id: string) {
  if ((id === "5" || id === "6" || id === "7") &&
    (import.meta.env.MODE === "production" || import.meta.env.PROD || import.meta.env.SSR)) return undefined;
  const project = projects[id];
  if (!project) return undefined;

  const poster = figmaPreview(`${project.prefix}-poster`);
  const specimen = figmaPreview(`${project.prefix}-specimen`);
  const mockups = project.mockups.map((title, index) => {
    const src = figmaPreview(`${project.prefix}-mockup-${index + 1}`);
    return { title, image: src ? { src } : undefined, aspectRatio: "var(--figma-mockup-ratio)", objectFit: "cover" as const };
  });

  return {
    poster,
    palette: poster ? project.palette : undefined,
    specimen: specimen && project.fonts && project.specimenHeight
      ? { src: specimen, alt: project.fonts.join(" e "), width: 1536, height: project.specimenHeight }
      : undefined,
    mockups: mockups.some(({ image }) => image) ? mockups : undefined,
  };
}
