import ResponsiveImage from "@/components/atom/ResponsiveImage";
import type { GalleryItem as GalleryEntry } from "@/data/projects/projectsData";

export default function ProjectGallery({
  galleryImages,
  altText,
}: {
  galleryImages: GalleryEntry[];
  altText: string;
}) {
  const items = [];
  for (let index = 0; index < galleryImages.length; index++) {
    const image = galleryImages[index];
    const item = <GalleryItem key={image.title} image={image} altText={altText} index={index} />;
    const next = galleryImages[index + 1];
    if (image.layout?.splitWithNext && next) {
      items.push(
        <div key={image.title} className="md:col-span-1 space-y-4">
          {item}
          <GalleryItem image={next} altText={altText} index={index + 1} />
        </div>,
      );
      index++;
    } else {
      items.push(item);
    }
  }
  return <>{items}</>;
}

interface GalleryItemProps {
    image: GalleryEntry;
    altText: string;
    index: number;
}

function GalleryItem({ image, altText, index }: GalleryItemProps) {
    return (
        <div
            role="region"
            aria-labelledby={`gallery-heading-${index}`}
            className="bg-foreground rounded-xl flex-1 pb-4 sm:pb-6 flex items-stretch flex-col"
        >
            <h2
                id={`gallery-heading-${index}`}
                className="font-title text-2xl xl:text-3xl p-4 xl:p-6"
            >
                {image.title}
            </h2>
            <div
                className="flex items-stretch justify-center flex-1 max-sm:flex-col bg-foreground-tint"
                style={
                    image.layout?.padding
                        ? { paddingTop: image.layout.padding, paddingBottom: image.layout.padding }
                        : undefined
                }
            >
                <ResponsiveImage
                    {...image.image}
                    alt={`${altText} - ${image.title}`}
                    objectFit="contain"
                    containerClassName={`lg:max-w-180 ${image.layout?.height === 'half' ? 'h-48' : ''}`}
                />
            </div>
        </div>
    );
}
