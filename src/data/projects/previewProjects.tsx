import { projects } from "./projects";
import type { ProjectItem } from "./projects";

const showDrafts = import.meta.env.DEV || import.meta.env.VITE_SHOW_PORTFOLIO_DRAFTS === "true";

const draftEntries = () => [
  { id: "5", title: "Cardápio TFI", color: "#dbad23" },
  { id: "6", title: "Convite Duda", color: "#963d78" },
  { id: "7", title: "Time Move Slow", color: "#305384" },
].map(({ id, title, color }): ProjectItem => ({
  id,
  title,
  alt: `Arte provisória: ${title}`,
  description: "Prévia de desenvolvimento. A descrição, a arte final e os mockups aguardam confirmação editorial.",
  draft: true,
  src: (
    <div className="grid size-full content-center gap-2 bg-foreground-tint p-3 text-center text-primary" style={{ borderBlockStart: `6px solid ${color}` }}>
      <span className="font-title text-xl break-words">{title}</span>
      <span className="text-sm">Arte provisória</span>
    </div>
  ),
  content: { mockups: [{ title: "Mockup provisório" }] },
}));

export const portfolioProjects = showDrafts ? [...projects, ...draftEntries()] : projects;
