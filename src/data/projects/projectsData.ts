import type { ResponsiveImageUrls } from "@/utils/cloudinary";
import { getResponsiveImageUrls } from "@/utils/cloudinary";

import { POSTER_SIZES, PROCESS_SIZES } from "@/utils/portfolioImageSizes";

export type GalleryItem = {
  title: string;
  image: ResponsiveImageUrls;
  layout?: {
    height?: "full" | "half";
    splitWithNext?: boolean;
    padding?: string;
  };
};

const poster = (publicId: string) =>
  getResponsiveImageUrls({ publicId, fallbackWidth: 1920, sizes: POSTER_SIZES });

const buildGalleryItem = (
  title: string, publicId: string, layout?: GalleryItem["layout"],
): GalleryItem => ({
  title,
  image: getResponsiveImageUrls({ publicId, fallbackWidth: 640, sizes: PROCESS_SIZES }),
  ...(layout && { layout }),
});

export const babyDriverPosterImage = poster("Final_Poster_Retrato_cuoljq.png");
export const porschePosterImage = poster("Final_Porsche_usvyhi.png");
export const hazardPosterImage = poster("Hazard-t5_emyzhb.png");
export const commentLogoMP = getResponsiveImageUrls({
  publicId: "IMG_20250830_164119-1x1_fdfxbz.jpg",
  fallbackWidth: 96,
  kind: "avatar",
  sizes: "(width < 48rem) 40px, 48px",
});

// Gallery images definitions
const babyDriverGallery: GalleryItem[] = [
  buildGalleryItem("Foto base", "Base_Poster_Retrato_xtp8hc.jpg"),
  buildGalleryItem("Foto editada", "Edit_Poster_Retrato_iiu9ww.png"),
  buildGalleryItem("Conteúdo textual", "Texto_Poster_Retrato_lq41yw.png"),
];

const porscheGallery: GalleryItem[] = [
  buildGalleryItem("Fundo", "Fundo_Porsche_wjwsig.png"),
  buildGalleryItem("Conteúdo textual", "Texto_Porsche_yg5ijc.png"),
  buildGalleryItem("Foto sem edição", "Porche_snbcjv.png", {
    splitWithNext: true,
    height: "half",
  }),
  buildGalleryItem("Foto editada", "Edit_Porsche_h02aj8.png", {
    height: "half",
    padding: "1rem",
  }),
];

const hazardGallery: GalleryItem[] = [
  buildGalleryItem("Fundo", "Fundo_Hazard-t5_sx1slm.png"),
  buildGalleryItem("Personagem", "Personagem_Hazard-t5_sc8gds.png"),
  buildGalleryItem("Conteúdo textual", "Texto_Hazard-t5_dzn9en.png"),
];

export const projectsGallery = {
  babyDriver: babyDriverGallery,
  porsche: porscheGallery,
  hazard: hazardGallery,
};

