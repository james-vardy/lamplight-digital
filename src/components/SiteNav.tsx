import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

export function SiteNav() {
  const nav = useRef<HTMLElement>(null);

  // Anchor links should land just below the sticky nav, so match the
  // scroll offset to its real rendered height.
  useEffect(() => {
    const setScrollPadding = () => {
      const height = nav.current?.offsetHeight ?? 0;
      document.documentElement.style.scrollPaddingTop = `${height + 12}px`;
    };
    setScrollPadding();
    window.addEventListener("resize", setScrollPadding);
    return () => window.removeEventListener("resize", setScrollPadding);
  }, []);

  return (
    <nav className="site-nav" ref={nav}>
      <Link className="brand" to="/" hash="top" aria-label="Lamplight Digital">
        <img src="/lamp-pixel-art.svg" alt="" className="brand-mark lamp-light" />
        <img
          src="/lamp-pixel-art-dark.svg"
          alt=""
          className="brand-mark lamp-dark"
        />
        <span className="brand-name">Lamplight Digital</span>
      </Link>
      <div className="nav-links">
        <Link to="/" hash="work">Work</Link>
        <Link to="/" hash="services" className="nav-extra">Services</Link>
        <Link to="/site-check">Site check</Link>
        <Link to="/" hash="about" className="nav-extra">About</Link>
        <Link to="/" hash="contact">Contact</Link>
        <ThemeToggle />
      </div>
    </nav>
  );
}

function ThemeToggle() {
  // Follow the system preference until the user picks a theme themselves.
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem("theme")) {
        document.documentElement.dataset.theme = e.matches ? "dark" : "light";
      }
    };
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Toggle light and dark mode"
      onClick={toggle}
    >
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg
        className="icon-moon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    </button>
  );
}
