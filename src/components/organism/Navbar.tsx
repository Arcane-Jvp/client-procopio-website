import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "@/contexts/useTheme";
import Logo from "@/components/atom/Logo";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const NAV_LINKS = [
  { id: "contato", label: "Contato", href: "/#contato" },
  { id: "projetos", label: "Projetos", href: "/#projetos" },
  { id: "sobre", label: "Sobre", href: "/#sobre" },
] as const;

const SELECTOR_FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function ThemeToggle({ onClose }: { onClose?: () => void }) {
  const { effective, toggle } = useTheme();
  const Icon = effective === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => { onClose?.(); toggle(); }}
      aria-label="Alternar tema"
      title={onClose ? undefined : "Alternar tema"}
      aria-pressed={effective === "dark"}
      className={onClose
        ? "w-full text-left flex items-center gap-3 px-4 py-3 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        : "p-1 px-3 py-3 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"}
    >
      <Icon className="w-6 h-6" aria-hidden="true" />
      {onClose && <span>Alternar tema</span>}
    </button>
  );
}

function MobileMenu({ onClose }: { onClose: (restoreFocus?: boolean) => void }) {
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    firstLinkRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab") {
        const container = menuRef.current;
        if (!container) return;
        const focusable =
          container.querySelectorAll<HTMLElement>(SELECTOR_FOCUSABLE);
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const isShifted = e.shiftKey;

        if (
          (isShifted && document.activeElement === first) ||
          (!isShifted && document.activeElement === last)
        ) {
          e.preventDefault();
          (isShifted ? last : first).focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <>
      <div
        className="portfolio-motion-scrim fixed inset-0 top-[var(--portfolio-nav-height)] bg-black/40 md:hidden z-30"
        onClick={() => onClose()}
        aria-hidden="true"
      />
      <div className="fixed left-4 right-4 top-[calc(var(--portfolio-nav-height)+0.5rem)] md:hidden z-40">
        <div
          id="mobile-menu"
          ref={menuRef}
          className="portfolio-motion-menu bg-accent rounded-lg max-h-[calc(100dvh-var(--portfolio-nav-height)-1rem)] overflow-y-auto overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Menu móvel"
        >
          <ul className="flex flex-col gap-0 p-2 font-title text-base text-on-accent">
            {NAV_LINKS.map((link, index) => (
              <li key={link.id}>
                <Link
                  ref={index === 0 ? firstLinkRef : null}
                  to={link.href}
                  className="portfolio-motion-nav block w-full px-4 py-3 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  onClick={() => onClose(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li><ThemeToggle onClose={onClose} /></li>
          </ul>
        </div>
      </div>
    </>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const closeMobile = useCallback((restoreFocus = true) => {
    setMobileOpen(false);
    if (restoreFocus) mobileToggleRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => { if (desktop.matches) closeMobile(false); };
    desktop.addEventListener("change", closeOnDesktop);
    closeOnDesktop();
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      body.style.overflow = previousOverflow;
    };
  }, [mobileOpen, closeMobile]);

  return (
    <>
      <div data-fixed-navbar className="fixed top-0 left-0 right-0 h-[var(--portfolio-nav-height)] z-50 bg-accent">
        <div className="w-full px-[clamp(1.25rem,10.75vw,2.625rem)] md:px-8 h-full flex items-center justify-between text-on-accent">
          <Link
            to="/"
            onClick={() => window.scrollTo(0, 0)}
            className="flex min-h-11 w-[clamp(2.75rem,15.4vw,3.75rem)] items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 md:w-15"
            aria-label="Voltar ao topo"
          >
            <Logo className="w-full" ariaLabel="Logo" />
          </Link>

          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex gap-6 lg:gap-20 xl:gap-30 font-title text-lg">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <Link to={link.href} className="portfolio-motion-nav px-4 py-2 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              ref={mobileToggleRef}
              className="portfolio-motion-control md:hidden min-h-11 min-w-11 p-2 rounded focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              onClick={() => setMobileOpen((open) => !open)}
              aria-controls={mobileOpen ? "mobile-menu" : undefined}
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            >
              {mobileOpen ? (
                <X className="size-7" aria-hidden="true" />
              ) : (
                <Menu className="size-7" aria-hidden="true" />
              )}
            </button>

            <div className="w-15 hidden md:flex items-end justify-end">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      {mobileOpen && <MobileMenu onClose={closeMobile} />}
    </>
  );
}
