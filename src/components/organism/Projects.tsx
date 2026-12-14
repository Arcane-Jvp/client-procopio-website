import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import MasonryGallery from "@/components/molecule/MasonryGallery";
import { useGalleryColumnCount } from "@/components/molecule/useGalleryColumnCount";
import { portfolioProjects } from "@/data/projects/previewProjects";

const categories = ["Design Gráfico", "Logos", "Web Design"] as const;
type Category = typeof categories[number];
const categoryFor = (id: string): Category => id === "2" ? "Logos" : "Design Gráfico";
const mobileFeatured = new Set(["1", "2", "3", "4", "5"]);

export default function Projects() {
  const columns = useGalleryColumnCount();
  const [category, setCategory] = useState<Category | null>(null);
  const [expanded, setExpanded] = useState(false);
  const filtered = category
    ? portfolioProjects.filter(({ id }) => categoryFor(id) === category)
    : portfolioProjects;
  const visible = columns === 2 && !category && !expanded
    ? filtered.filter(({ id }) => mobileFeatured.has(id))
    : filtered;
  const hasExpansion = !category && columns === 2 && filtered.some(({ id }) => !mobileFeatured.has(id));

  return (
    <section id="projetos" aria-labelledby="projects-heading" className="portfolio-frame mb-5 md:mb-10">
      <div className="bg-foreground text-primary rounded-md w-full p-3 sm:rounded-xl sm:p-6">
        <h2 id="projects-heading" className="font-title text-2xl sm:text-3xl mb-2">Alguns projetos</h2>
        <div role="group" aria-label="Categorias de projetos" className="mb-2 flex flex-wrap gap-1.5 sm:mb-3 sm:gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => { setCategory(category === item ? null : item); setExpanded(false); }}
              className="min-h-9 rounded-full border border-primary/60 px-2.5 text-xs sm:px-3 sm:text-sm aria-pressed:bg-primary aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {item}
            </button>
          ))}
        </div>
        <p role="status" className={visible.length ? "sr-only" : "py-3"}>
          {visible.length ? `${visible.length} projetos exibidos` : "Nenhum projeto nesta categoria."}
        </p>
        {visible.length ? (
          <MasonryGallery images={visible} columns={columns} useEditorialOrder={!category} />
        ) : (
          <button type="button" className="min-h-11 underline focus-visible:outline-2" onClick={() => setCategory(null)}>
            Mostrar todos os projetos
          </button>
        )}
        {hasExpansion && (
          <div className="relative z-1 flex justify-center">
            <button
              type="button"
              aria-controls="grade-projetos"
              aria-expanded={expanded}
              aria-label={expanded ? "Mostrar menos projetos" : "Mostrar mais projetos"}
              className="mt-1 grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 [&>svg]:size-7 [&>svg]:rounded-full [&>svg]:border [&>svg]:border-primary/40 [&>svg]:p-1 hover:[&>svg]:bg-primary/10"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
