import "@/App.css";
import { Routes, Route, Link } from "react-router-dom";
import Home from "@/pages/Home";
import ProjectPage from "@/pages/ProjectPage";
import { PROJECT_ROUTE } from "@/routes";
import SEO from "@/components/molecule/Seo";
import HashNavigator from "@/components/HashNavigator";

function App() {
  return (
    <>
      <HashNavigator />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path={PROJECT_ROUTE} element={<ProjectPage />} />
          <Route path="*" element={
            <section className="portfolio-page-offset max-w-4xl mx-auto p-6">
              <SEO title="Página não encontrada" noindex />
              <h1 className="text-2xl font-semibold mb-4">Página não encontrada</h1>
              <Link className="text-primary underline" to="/#projetos">Voltar para projetos</Link>
            </section>
          } />
        </Routes>
      </main>
    </>
  );
}

export default App;
