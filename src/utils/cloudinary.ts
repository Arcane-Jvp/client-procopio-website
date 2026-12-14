const MEDIA_BASE = "/media/dfuzu0ds1/image/upload";
const RESPONSIVE_WIDTHS = [320, 480, 640, 800, 1024, 1280, 1600, 1920, 2560] as const;
const AVATAR_WIDTHS = [48, 96, 144] as const;

type Transformations = Record<string, string | number>;

interface ImageConfig {
  publicId: string;
  sizes: string;
  fallbackWidth: number;
  crop?: Transformations;
  kind?: "avatar";
}

export interface ResponsiveImageUrls {
  src: string;
  srcSet: string;
  placeholderSrc: string;
  sizes: string;
}

function serialize(transformations: Transformations) {
  return Object.entries(transformations).map(([key, value]) => `${key}_${value}`).join(",");
}

export function getResponsiveImageUrls({
  publicId,
  sizes,
  fallbackWidth,
  crop,
  kind,
}: ImageConfig): ResponsiveImageUrls {
  const widths = kind === "avatar" ? AVATAR_WIDTHS : RESPONSIVE_WIDTHS;
  const prefix = crop ? `${MEDIA_BASE}/${serialize({ c: "crop", ...crop })}` : MEDIA_BASE;
  // Crop coordinates belong to the source. Resize the result in a second step;
  // otherwise a fixed crop width overwrites every width in the srcset.
  const url = (transformations: Transformations) => `${prefix}/${serialize({
    q: "auto:best", f: "auto", c: "limit", fl: "progressive", ...transformations,
  })}/${publicId}`;

  return {
    src: url({ w: fallbackWidth }),
    srcSet: widths.map((width) => `${url({ w: width })} ${width}w`).join(", "),
    placeholderSrc: url({ w: 40, q: "auto:good", e: "blur:500" }),
    sizes,
  };
}
