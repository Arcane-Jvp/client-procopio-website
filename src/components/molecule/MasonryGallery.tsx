import { figmaProjectPreview } from "@/data/figmaPreview";
import { generatePath, Link } from "react-router-dom";
import ResponsiveImage from "@/components/atom/ResponsiveImage";
import { PROJECT_ROUTE } from "@/routes";

import type { ProjectItem } from "@/data/projects";
import { CATALOG_SIZES } from "@/utils/portfolioImageSizes";

type MasonryImage = Pick<ProjectItem, "id" | "src" | "alt" | "title" | "draft" | "srcSet" | "placeholderSrc">;

const templates: Record<number, string[][]> = {
  2: [["1", "3", "6"], ["2", "4", "5", "7"]],
  3: [["1", "6"], ["2", "5", "7"], ["4", "3"]],
  4: [["1", "6"], ["2", "5"], ["4", "7"], ["3"]],
};

export default function MasonryGallery({
  images,
  columns,
  useEditorialOrder,
  teaserId,
}: {
  images: MasonryImage[];
  columns: number;
  useEditorialOrder: boolean;
  teaserId?: string;
}) {
  const byId = new Map(images.map((image) => [image.id, image]));
  const placement = templates[columns].map((ids): MasonryImage[] => {
    if (!useEditorialOrder) return [];
    return ids.flatMap((id) => {
      const image = byId.get(id);
      byId.delete(id);
      return image ? [image] : [];
    });
  });
  [...byId.values()].forEach((image, index) => placement[index % columns].push(image));

  return (
    <div id="grade-projetos" className="grid items-start gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {placement.map((column, columnIndex) => (
        <div key={columnIndex} className="grid min-w-0 content-start gap-2 sm:gap-3">
          {column.map((image) => {
            const previewPoster = figmaProjectPreview(image.id)?.poster;
            const teaser = image.id === teaserId;
            return (
              <Link
                key={image.id}
                to={generatePath(PROJECT_ROUTE, { id: image.id })}
                className={`block overflow-hidden bg-foreground-tint transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${teaser ? "aspect-2/1" : ""}`}
                aria-label={`Abrir projeto: ${image.title ?? image.alt ?? image.id}${image.draft ? " (prévia)" : ""}`}
              >
                {previewPoster ? (
                  <ResponsiveImage src={previewPoster} alt={image.alt ?? ""} aspectRatio="1 / 1.4142" fetchPriority="low" />
                ) : typeof image.src === "string" ? (
                  <ResponsiveImage
                    src={image.src}
                    srcSet={image.srcSet}
                    sizes={CATALOG_SIZES}
                    placeholderSrc={image.placeholderSrc}
                    alt={image.alt ?? ""}
                    aspectRatio="1 / 1.4142"
                    fetchPriority="low"
                  />
                ) : (
                  <div className={image.draft ? (teaser ? "h-full" : "aspect-[1/1.4142]") : "flex aspect-[1.23] items-center justify-center p-3 sm:p-4"}>
                    {image.src}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
