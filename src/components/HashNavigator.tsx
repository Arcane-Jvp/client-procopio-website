import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ADJUSTMENT_WINDOW_MS = 1600;
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", "Tab", " "]);

export default function HashNavigator() {
  const { hash, key, pathname } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    let id: string;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;
    const fixedNav = document.querySelector("[data-fixed-navbar]");
    const top = () => {
      const offset = fixedNav?.getBoundingClientRect().height ?? 0;
      const documentTop = target.getBoundingClientRect().top + window.scrollY;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(max, Math.max(0, documentTop - offset));
    };

    const originalTabIndex = target.getAttribute("tabindex");
    if (originalTabIndex === null) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    window.scrollTo({ top: top(), behavior: "instant" });

    let frame = 0;
    let stopped = false;
    const correct = () => {
      if (stopped) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const expected = top();
        if (Math.abs(window.scrollY - expected) > 1) {
          window.scrollTo({ top: expected, behavior: "instant" });
        }
      });
    };

    const observer = new ResizeObserver(correct);
    observer.observe(document.body);
    if (fixedNav) observer.observe(fixedNav);
    const stop = () => {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stopOnScrollKey);
    };
    const stopOnScrollKey = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) stop();
    };
    const timeout = window.setTimeout(stop, ADJUSTMENT_WINDOW_MS);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("pointerdown", stop, { passive: true });
    window.addEventListener("keydown", stopOnScrollKey);

    return () => {
      stop();
      if (originalTabIndex === null) target.removeAttribute("tabindex");
    };
  }, [hash, key, pathname]);

  return null;
}
