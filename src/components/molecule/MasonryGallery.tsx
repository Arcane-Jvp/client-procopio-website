import type { ReactNode } from "react";
import { generatePath, Link } from "react-router-dom";
import CachedImage from "@/components/atom/OtimizedImage";
import { PROJECT_ROUTE } from "@/routes";

interface MasonryImage {
  id: string;
  src: string | ReactNode;
  alt?: string;
  title?: string;
  draft?: boolean;
  srcSet?: string;
  placeholderSrc?: string;
  sizes?: string;
}

const templates: Record<number, string[][]> = {
  2: [["1", "3", "6"], ["2", "4", "5", "7"]],
  3: [["1", "6"], ["2", "5", "7"], ["4", "3"]],
  4: [["1", "6"], ["2", "5"], ["4", "7"], ["3"]],
};

export default function MasonryGallery({
  images,
  columns,
  useEditorialOrder,
}: {
  images: MasonryImage[];
  columns: number;
  useEditorialOrder: boolean;
}) {
  const byId = new Map(images.map((image) => [image.id, image]));
  const placement = templates[columns].map((ids) => useEditorialOrder
    ? ids.flatMap((id) => byId.get(id) ?? [])
    : [] as MasonryImage[]);
  const used = new Set(placement.flat().map((image) => image.id));
  images.filter((image) => !used.has(image.id)).forEach((image, index) => placement[index % columns].push(image));

  return (
    <div id="grade-projetos" className="grid items-start gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {placement.map((column, columnIndex) => (
        <div key={columnIndex} className="grid min-w-0 content-start gap-2 sm:gap-3">
          {column.map((image) => (
            <Link
              key={image.id}
              to={generatePath(PROJECT_ROUTE, { id: image.id })}
              className="block overflow-hidden bg-foreground-tint transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-label={`Abrir projeto: ${image.title ?? image.alt ?? image.id}${image.draft ? " (prévia)" : ""}`}
            >
              {typeof image.src === "string" ? (
                <CachedImage
                  src={image.src}
                  srcSet={image.srcSet}
                  sizes={image.sizes}
                  placeholderSrc={image.placeholderSrc}
                  alt={image.alt ?? ""}
                  aspectRatio="1 / 1.4142"
                  fetchPriority="low"
                />
              ) : (
                <div className={image.draft ? "aspect-[1/1.4142]" : "flex aspect-[1.23] items-center justify-center p-3 sm:p-4"}>
                  {image.src}
                </div>
              )}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
