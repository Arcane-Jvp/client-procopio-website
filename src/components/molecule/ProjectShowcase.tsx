import ResponsiveImage from "@/components/atom/ResponsiveImage";
import { getContrastingTextColor } from "@/utils/colorConversion";
import type { ProjectItem } from "@/data/projects";

type Props = Pick<NonNullable<ProjectItem["content"]>, "typography" | "typographyColors" | "mockups"> & { specimen?: { src: string; alt: string; width: number; height: number } };

export default function ProjectShowcase({ typography, typographyColors, mockups, specimen }: Props) {
  return (
    <>
      {(specimen || !!typography?.length) && (
        <section aria-labelledby="project-type" className="overflow-hidden rounded-md bg-foreground md:rounded-xl">
          <h2 id="project-type" className="px-3 py-2 font-title text-lg md:p-4 md:text-2xl">Fonte</h2>
          {specimen ? (
            <img {...specimen} className="block h-auto w-full" loading="lazy" decoding="async" />
          ) : (
            <div className="flex flex-wrap bg-accent text-center text-white">
              {typography?.map((font, index) => {
                const backgroundColor = typographyColors?.[index];
                return (
                  <span key={font} className="min-w-[min(100%,9rem)] flex-1 px-2 py-5 font-title text-[clamp(1.125rem,4.6vw,2rem)] md:px-6 md:py-10 md:text-[clamp(1.5rem,3vw,3rem)]"
                    style={backgroundColor ? { backgroundColor, color: getContrastingTextColor(backgroundColor) } : undefined}>
                    {font}
                  </span>
                );
              })}
            </div>
          )}
          {!specimen && <p className="px-3 py-1.5 text-xs md:px-4 md:text-sm">Nomes das fontes da peça. Arte tipográfica provisória.</p>}
        </section>
      )}
      {!!mockups?.length && (
        <section aria-labelledby="project-mockups" className="overflow-hidden rounded-md bg-foreground md:rounded-xl">
          <h2 id="project-mockups" className="px-3 py-2 font-title text-lg md:p-4 md:text-2xl">Mockups</h2>
          <div className={`grid grid-cols-1 items-start gap-1.5 px-2 pb-2 md:gap-2 ${mockups.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {mockups.map(({ title, image, aspectRatio = "1 / 1", objectFit = "contain" }) => (
              <figure key={title} className="min-w-0 overflow-hidden rounded-sm bg-foreground-tint [--figma-mockup-ratio:4/3] md:[--figma-mockup-ratio:4/5]">
                {image ? (
                  <ResponsiveImage {...image} alt={title} aspectRatio={aspectRatio} objectFit={objectFit} />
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
