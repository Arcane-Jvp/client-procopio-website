import { figmaProjectPreview } from "@/data/figmaPreview";
import { ChevronDown } from "lucide-react";
import { generatePath, useParams, Link } from "react-router-dom";

import { portfolioProjects as projects } from "@/data/projects/previewProjects";
import { SITE } from "@/data/site";
import { PROJECT_ROUTE } from "@/routes";

import ProjectDescription from "@/components/molecule/ProjectDescription";
import ColorPalette from "@/components/molecule/ColorPalette";
import ProjectHeader from "@/components/organism/ProjectHeader";
import ResponsiveImage from "@/components/atom/ResponsiveImage";
import ProjectGallery from "@/components/molecule/ProjectGallery";
import ProjectShowcase from "@/components/molecule/ProjectShowcase";
import ProjectFeedback from "@/components/molecule/ProjectFeedback";
import SEO from "@/components/molecule/Seo";

export default function ProjectPage() {
  const { id } = useParams<{ id?: string }>();

  const project = projects.find((item) => item.id === id);

  if (!project) {
    return (
      <>
        <SEO title="Projeto não encontrado" noindex />
        <section className="portfolio-page-offset max-w-4xl mx-auto p-6">
          <h1 className="text-2xl font-semibold mb-4">Projeto não encontrado</h1>
          <p className="mb-4">
            Não foi possível localizar o projeto com ID “{id}”.
          </p>
          <Link to="/#projetos" className="text-primary underline">
            Voltar para projetos
          </Link>
        </section>
      </>
    );
  }

  const preview = figmaProjectPreview(project.id);
  const altText = project.alt ?? project.title ?? "Projeto";

  // Índice e navegação entre projetos (anterior/próximo)
  const currentIndex = projects.findIndex((p) => p.id === project.id);
  // Navegação circular: se não houver anterior/próximo, volta para o último/primeiro respectivamente
  const prevProject =
    currentIndex > 0
      ? projects[currentIndex - 1]
      : projects[projects.length - 1];
  const nextProject =
    currentIndex >= 0 && currentIndex < projects.length - 1
      ? projects[currentIndex + 1]
      : projects[0];

  const shareSource = preview?.poster?.startsWith("/portfolio-art/")
    ? preview.poster
    : typeof project.src === "string" ? project.src : undefined;
  const shareImage = shareSource ? new URL(shareSource, SITE.url).href : undefined;

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": project.title,
    "description": project.description,
    "image": shareImage,
    "author": {
      "@type": "Person",
      "name": "Procópio"
    }
  };

  return (
    <>
      <SEO
        title={project.title}
        description={
          project.description ||
          `Projeto ${project.title} desenvolvido por Procópio.`
        }
        image={shareImage}
        url={new URL(generatePath(PROJECT_ROUTE, { id: project.id }), SITE.url).href}
        type="article"
        noindex={project.draft}
        schema={projectSchema}
      />
      <section className="portfolio-frame portfolio-page-offset flex min-h-[calc(100svh-var(--portfolio-nav-height))] flex-col gap-2.5 pb-6 pt-2 text-primary md:gap-4 md:pb-12 md:pt-4">
        <ProjectHeader
          projectId={project.id}
          prevProject={prevProject}
          nextProject={nextProject}
        />

        {project.draft && <p className="rounded-xl bg-foreground p-4 text-sm">Prévia editorial. Materiais provisórios, não publicados.</p>}
        <div className="grid items-stretch gap-2.5 md:gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {preview?.poster ? (
            <ResponsiveImage src={preview.poster} alt={altText} loading="eager" fetchPriority="high"
              objectFit="contain" aspectRatio="1 / 1.414" containerClassName="self-start rounded-md md:rounded-xl bg-foreground" />
          ) : typeof project.src === "string" ? (
            <ResponsiveImage
              src={project.src}
              srcSet={project.srcSet}
              placeholderSrc={project.placeholderSrc}
              sizes={project.sizes}
              loading="eager"
              fetchPriority="high"
              alt={altText}
              objectFit="contain"
              aspectRatio="1 / 1.414"
              containerClassName="self-start rounded-md md:rounded-xl bg-foreground"
            />
          ) : (
            <div
              role="img"
              aria-label={altText}
              className="grid w-full place-items-center self-start rounded-md bg-foreground px-[17%] py-3 md:rounded-xl md:p-6"
            >
              {project.src}
            </div>
          )}

          <div className="min-w-0 gap-2.5 md:gap-4 flex items-stretch flex-col">
            <ProjectDescription
              title={project.title}
              description={project.description ?? undefined}
            />
            <ColorPalette
              colors={preview?.palette ?? project.content?.palette}
            />
            {!!project.content?.comments?.length && (
              <ProjectFeedback
                comments={project.content?.comments ?? []}
                headingId="feedback-heading"
              />
            )}
          </div>

        </div>
        <ProjectShowcase
          typography={project.content?.typography}
          typographyColors={project.content?.typographyColors}
          mockups={preview?.mockups ?? project.content?.mockups}
          specimen={preview?.specimen}
        />
        {!!project.content?.galleryImages?.length && (
          <details key={project.id} className="group rounded-md bg-foreground md:rounded-xl">
            <summary id="project-process" className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md px-3 py-2 font-title focus-visible:outline-2 focus-visible:outline-offset-[-2px] [&::-webkit-details-marker]:hidden md:px-4">
              Processo do projeto
              <ChevronDown size={18} className="shrink-0 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="grid grid-cols-1 gap-4 p-3 md:grid-cols-3 md:p-4">
              <ProjectGallery galleryImages={project.content.galleryImages} altText={altText} />
            </div>
          </details>
        )}
      </section>
    </>
  );
}
