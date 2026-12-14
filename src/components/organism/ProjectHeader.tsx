import { Link } from "react-router-dom";
import { Home, ChevronLeft, ChevronRight } from "lucide-react";

type ProjectRef = { id: string; title?: string | null };

export default function ProjectHeader({
  projectId,
  prevProject,
  nextProject,
}: {
  projectId: string;
  prevProject?: ProjectRef | null;
  nextProject?: ProjectRef | null;
}) {
  return (
    <div className="rounded-md bg-foreground grid grid-cols-[5.5rem_minmax(0,1fr)_5.5rem] items-center md:rounded-xl md:px-2">
      <div className="justify-self-start">
        <Link
          to="/#projetos"
          aria-label="Ir para projetos"
          className="portfolio-motion-control grid size-11 place-items-center rounded-md hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        >
          <Home size={20} aria-hidden />
        </Link>
      </div>

      <p className="text-center text-base md:text-xl xl:text-2xl font-title">
        Projeto {projectId.padStart(2, "0")}
      </p>

      <div className="flex items-center justify-end">
        {prevProject ? (
          <Link
            to={`/projetos/${prevProject.id}`}
            aria-label={`Projeto anterior ${prevProject.title ?? prevProject.id}`}
            className="portfolio-motion-control grid size-11 place-items-center rounded-md hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <ChevronLeft size={18} aria-hidden />
          </Link>
        ) : (
          <button
            disabled
            className="grid size-11 place-items-center rounded-md opacity-40 cursor-not-allowed"
            aria-hidden
          >
            <ChevronLeft size={18} />
          </button>
        )}

        {nextProject ? (
          <Link
            to={`/projetos/${nextProject.id}`}
            aria-label={`Próximo projeto ${nextProject.title ?? nextProject.id}`}
            className="portfolio-motion-control grid size-11 place-items-center rounded-md hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <ChevronRight size={18} aria-hidden />
          </Link>
        ) : (
          <button
            disabled
            className="grid size-11 place-items-center rounded-md opacity-40 cursor-not-allowed"
            aria-hidden
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
