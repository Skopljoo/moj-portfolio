"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, Mail, Menu, X } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Always close mobile menu on route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape key and prevent body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleHashNavigation = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    setIsOpen(false);
    if (pathname === "/") {
      const target = document.getElementById(sectionId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setIsOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-[#090a0d]/95 backdrop-blur-md border-b border-zinc-800/80 transition-all">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="font-mono text-sm font-bold tracking-wider text-white hover:text-[#d3e3c6] transition-colors flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-[#526643] inline-block" />
            SKOPLJAK.DEV
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden sm:flex items-center gap-6 md:gap-7 text-sm font-medium">
            <Link
              href="/"
              onClick={handleHomeClick}
              className={`transition-colors ${
                pathname === "/"
                  ? "text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Početna
            </Link>
            <Link
              href="/#projekti"
              onClick={(e) => handleHashNavigation(e, "projekti")}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              Projekti
            </Link>
            <Link
              href="/about"
              className={`transition-colors ${
                pathname === "/about"
                  ? "text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              O meni
            </Link>
            <Link
              href="/#kontakt"
              onClick={(e) => handleHashNavigation(e, "kontakt")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-[#526643]/70 hover:bg-[#3a492f]/20 transition-all"
            >
              <Mail size={13} className="text-[#8ea47c]" />
              <span>Kontakt</span>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className={`sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors touch-manipulation ${
              isOpen
                ? "bg-zinc-800 border-zinc-700 text-white"
                : "bg-transparent border-transparent text-zinc-300 hover:text-white hover:bg-zinc-900"
            }`}
            aria-label={isOpen ? "Zatvori meni" : "Otvori meni"}
            aria-expanded={isOpen}
            aria-controls="mobile-nav-menu"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isOpen && (
          <div
            id="mobile-nav-menu"
            className="sm:hidden px-6 py-4 bg-zinc-950/98 border-b border-zinc-800 space-y-1 font-medium text-sm shadow-2xl shadow-black/70"
          >
            <Link
              href="/"
              onClick={handleHomeClick}
              className="flex items-center gap-2.5 text-zinc-200 hover:text-white hover:bg-zinc-900/80 px-3 py-2.5 rounded-lg transition-colors"
            >
              <Home size={15} className="text-[#8ea47c]" />
              <span>Početna</span>
            </Link>
            <Link
              href="/#projekti"
              onClick={(e) => handleHashNavigation(e, "projekti")}
              className="block text-zinc-300 hover:text-white hover:bg-zinc-900/80 px-3 py-2.5 rounded-lg transition-colors"
            >
              Projekti
            </Link>
            <Link
              href="/about"
              onClick={() => setIsOpen(false)}
              className="block text-zinc-300 hover:text-white hover:bg-zinc-900/80 px-3 py-2.5 rounded-lg transition-colors"
            >
              O meni
            </Link>
            <div className="pt-2 flex items-center justify-between gap-3">
              <Link
                href="/#kontakt"
                onClick={(e) => handleHashNavigation(e, "kontakt")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-[#3a492f] hover:bg-[#4a5c3d] text-white transition-colors"
              >
                <Mail size={13} />
                <span>Kontakt</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white transition-colors"
              >
                <X size={13} />
                <span>Zatvori meni</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Click-outside backdrop so tapping anywhere on the page closes the mobile menu */}
      {isOpen && (
        <button
          type="button"
          aria-label="Zatvori navigaciju"
          onClick={() => setIsOpen(false)}
          className="sm:hidden fixed inset-0 top-16 z-40 bg-black/60 backdrop-blur-[2px] cursor-default"
        />
      )}
    </>
  );
}
