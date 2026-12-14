import { getResponsiveImageUrls } from "@/utils/cloudinary";

// Temporary asset until the transparent editorial portrait is approved.
export const coverPortrait = getResponsiveImageUrls({
  publicId: "Copio_kphmvi.jpg",
  fallbackWidth: 1024,
  sizes: "(width < 48rem) 125vw, 55vw",
});
