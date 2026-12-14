import type { ImgHTMLAttributes, CSSProperties } from "react";
import { useState } from "react";

interface OtimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'style'> {
  src: string;
  alt: string;
  placeholderSrc?: string;
  srcSet?: string;
  sizes?: string;
  objectFit?: CSSProperties['objectFit'];
  aspectRatio?: string;
  containerClassName?: string;
  containerStyle?: CSSProperties;
}

export default function OtimizedImage(props: OtimizedImageProps) {
  return <ImageSlot key={JSON.stringify([props.src, props.srcSet, props.sizes, props.placeholderSrc])} {...props} />;
}

function ImageSlot({
  src,
  alt,
  placeholderSrc,
  srcSet,
  sizes,
  loading = "lazy",
  decoding = "async",
  objectFit = "cover",
  aspectRatio,
  className = "",
  containerClassName = "",
  containerStyle,
  onLoad,
  onError,
  ...props
}: OtimizedImageProps) {
  const [state, setState] = useState<"pending" | "loaded" | "failed">("pending");
  const [placeholderFailed, setPlaceholderFailed] = useState(false);
  const imageLoaded = state === "loaded";

  const baseContainerStyle: CSSProperties = {
    position: "relative",
    overflow: "hidden",
    width: "100%",
    height: aspectRatio ? "auto" : "100%",
    ...(aspectRatio && { aspectRatio }),
    ...containerStyle,
  };

  const placeholderStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    filter: "blur(20px)",
    transform: "scale(1.1)",
    transition: "opacity 0.4s ease-out",
    opacity: imageLoaded ? 0 : 1,
    pointerEvents: "none",
    visibility: imageLoaded ? "hidden" : "visible",
  };

  const imageStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit,
    opacity: imageLoaded ? 1 : 0,
    ...(aspectRatio && { position: "absolute", inset: 0 }),
  };

  return (
    <div className={containerClassName} style={baseContainerStyle}>
      {placeholderSrc && !placeholderFailed && (
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          style={placeholderStyle}
          onError={() => setPlaceholderFailed(true)}
        />
      )}
      {state === "failed" && (!placeholderSrc || placeholderFailed) && (
        <span
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center bg-background px-2 text-center text-sm text-primary"
        >
          Imagem indisponível
        </span>
      )}
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={(event) => {
          setState("loaded");
          onLoad?.(event);
        }}
        onError={(event) => {
          setState("failed");
          onError?.(event);
        }}
        className={className}
        style={imageStyle}
        {...props}
      />
    </div>
  );
}
