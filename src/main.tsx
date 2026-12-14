import "@/theme";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/index.css";
import App from "@/App.tsx";
import Navbar from "@/components/organism/Navbar.tsx";
import ThemeProvider from "@/contexts/ThemeProvider";
import Footer from "@/components/organism/Footer.tsx";
import { BrowserRouter } from "react-router-dom";

// The first response contains route metadata for clients without JavaScript.
// React takes ownership after boot, so routed navigation never leaves duplicates.
document.querySelectorAll("[data-static-seo]").forEach((node) => node.remove());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <Navbar />
        <App />
        <Footer />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
