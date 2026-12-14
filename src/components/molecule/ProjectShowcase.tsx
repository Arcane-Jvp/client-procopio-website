import ResponsiveImage from "@/components/atom/ResponsiveImage";
import { getContrastingTextColor } from "@/utils/colorConversion";
import type { ProjectItem } from "@/data/projects";

type Props = Pick<NonNullable<ProjectItem["content"]>, "typography" | "typographyColors" | "mockups">;

export default function ProjectShowcase({ typography, typographyColors, mockups }: Props) {
  return (
    <>
      {!!typography?.length && (
        <section aria-labelledby="project-type" className="overflow-hidden rounded-md bg-foreground md:rounded-xl">
          <h2 id="project-type" className="px-3 py-2 font-title text-lg md:p-4 md:text-2xl">Fonte</h2>
          <div className="flex flex-wrap bg-accent text-center text-white">
            {typography.map((font, index) => {
              const backgroundColor = typographyColors?.[index];
              return (
                <span key={font} className="min-w-[min(100%,9rem)] flex-1 break-words px-3 py-5 font-title text-3xl md:px-6 md:py-10 md:text-5xl"
                  style={backgroundColor ? { backgroundColor, color: getContrastingTextColor(backgroundColor) } : undefined}>
                  {font}
                </span>
              );
            })}
          </div>
          <p className="px-3 py-1.5 text-xs md:px-4 md:text-sm">Nomes das fontes da peça. Arte tipográfica provisória.</p>
        </section>
      )}
      {!!mockups?.length && (
        <section aria-labelledby="project-mockups" className="overflow-hidden rounded-md bg-foreground md:rounded-xl">
          <h2 id="project-mockups" className="px-3 py-2 font-title text-lg md:p-4 md:text-2xl">Mockups</h2>
          <div className="grid grid-cols-1 items-start gap-1.5 px-2 pb-2 md:grid-cols-3 md:gap-2">
            {mockups.map(({ title, image, aspectRatio = "1 / 1" }) => (
              <figure key={title} className="min-w-0 overflow-hidden rounded-sm bg-foreground-tint">
                {image ? (
                  <ResponsiveImage {...image} alt={title} aspectRatio={aspectRatio} objectFit="contain" />
                ) : (
                  <div className="grid place-items-center bg-foreground-tint px-4 text-center" style={{ aspectRatio }} aria-hidden="true">
                    <span className="font-title text-lg">Imagem provisória</span>
                  </div>
                )}
                <figcaption className="px-2 py-1.5 text-center text-xs md:text-sm">{title}{image ? "" : " (provisório)"}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
