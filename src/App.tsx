import "@/App.css";
import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import ProjectPage from "@/pages/ProjectPage";
import { PROJECT_ROUTE } from "@/routes";
import HashNavigator from "@/components/HashNavigator";

function App() {
  return (
    <>
      <HashNavigator />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path={PROJECT_ROUTE} element={<ProjectPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
