import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "@/contexts/useTheme";
import Logo from "@/components/atom/Logo";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const NAV_LINKS = [
  { id: "contato", label: "Contato", href: "/#contato" },
  { id: "projetos", label: "Projetos", href: "/#projetos" },
  { id: "sobre", label: "Sobre", href: "/#sobre" },
] as const;

const SELECTOR_FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function ThemeToggle({
  isThemeKeyDown,
}: {
  isThemeKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const { effective, toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      onKeyDown={isThemeKeyDown}
      aria-label="Alternar tema"
      title="Alternar tema"
      aria-pressed={effective === "dark"}
      className="p-1 px-3 py-3 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
    >
      {effective === "dark" ? (
        <Sun className="w-6 h-6" aria-hidden="true" />
      ) : (
        <Moon className="w-6 h-6" aria-hidden="true" />
      )}
    </button>
  );
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: (restoreFocus?: boolean) => void;
  effectiveTheme: string;
}

function MobileMenu({ isOpen, onClose, effectiveTheme }: MobileMenuProps) {
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { toggle: toggleTheme } = useTheme();

  useEffect(() => {
    if (isOpen) firstLinkRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 top-[var(--portfolio-nav-height)] bg-black/40 md:hidden z-30"
        onClick={() => onClose()}
        aria-hidden="true"
      />
      <div className="fixed left-4 right-4 top-[calc(var(--portfolio-nav-height)+0.5rem)] md:hidden z-40">
        <div
          id="mobile-menu"
          ref={menuRef}
          className="bg-accent rounded-lg max-h-[calc(100dvh-var(--portfolio-nav-height)-1rem)] overflow-y-auto overscroll-contain"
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
                  className="block w-full px-4 py-3 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  onClick={() => onClose(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  toggleTheme();
                }}
                aria-label="Alternar tema"
                aria-pressed={effectiveTheme === "dark"}
                className="w-full text-left flex items-center gap-3 px-4 py-3 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              >
                {effectiveTheme === "dark" ? (
                  <Sun className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <Moon className="w-6 h-6" aria-hidden="true" />
                )}
                <span>Alternar tema</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}

export default function Navbar() {
  const { effective, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const closeMobile = useCallback((restoreFocus = true) => {
    setMobileOpen(false);
    if (restoreFocus) mobileToggleRef.current?.focus();
  }, []);
  const prevBodyOverflowRef = useRef<string>("");

  const scrollToTop = useCallback(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleMobileToggle = useCallback((next?: boolean) => {
    setMobileOpen((prev) => (typeof next === "boolean" ? next : !prev));
  }, []);

  const handleThemeKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    },
    [toggle],
  );

  const handleMobileMenuKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleMobileToggle();
      }
    },
    [handleMobileToggle],
  );

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (mobileOpen) {
      prevBodyOverflowRef.current = document.body.style.overflow || "";
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = prevBodyOverflowRef.current;
    }

    return () => {
      document.body.style.overflow = prevBodyOverflowRef.current;
    };
  }, [mobileOpen]);

  return (
    <>
      <div data-fixed-navbar className="fixed top-0 left-0 right-0 h-[var(--portfolio-nav-height)] z-50 bg-accent">
        <div className="w-full px-3 md:px-8 h-full flex items-center justify-between text-on-accent">
          <Link
            to="/"
            onClick={scrollToTop}
            className="flex min-h-11 w-11 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 md:w-15"
            aria-label="Voltar ao topo"
          >
            <Logo className="w-full" ariaLabel="Logo" />
          </Link>

          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex gap-6 lg:gap-20 xl:gap-30 font-title text-lg">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <Link to={link.href} className="px-4 py-2 rounded hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2">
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
              className="md:hidden min-h-11 min-w-11 p-2 rounded focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              onClick={() => handleMobileToggle()}
              onKeyDown={handleMobileMenuKeyDown}
              aria-controls="mobile-menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            >
              {mobileOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>

            <div className="w-15 hidden md:flex items-end justify-end">
              <ThemeToggle isThemeKeyDown={handleThemeKeyDown} />
            </div>
          </div>
        </div>
      </div>

      <MobileMenu
        isOpen={mobileOpen}
        onClose={closeMobile}
        effectiveTheme={effective}
      />
    </>
  );
}
