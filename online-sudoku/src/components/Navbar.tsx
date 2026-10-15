"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { LivePresenceBadge } from "@/components/live/LivePresenceBadge";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 50) {
        setIsHidden(false);
      } else if (currentScrollY > lastScrollY) {
        // Scrolling down
        setIsHidden(true);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling up
        setIsHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // initial check

    const handleResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-1/2 -translate-x-1/2 z-50 rounded-b-[1.5rem] bg-black  pl-5 sm:pl-5 pr-1.5 sm:pr-2 py-2 pb-2 flex items-center justify-between gap-2 sm:gap-6 md:gap-10 w-max max-w-[95vw] transition-all duration-300 ${
          isHidden
            ? "-translate-y-[150%] opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100"
        }`}
      >
        {/* Left Inverted Curve */}
        <svg
          className="absolute top-0 -left-5 w-[22px] h-5 text-black pointer-events-none"
          fill="currentColor"
          viewBox="0 0 22 20"
        >
          <path d="M 0 0 L 22 0 L 22 20 L 20 20 Q 20 0 0 0 Z" />
        </svg>
        {/* Right Inverted Curve */}
        <svg
          className="absolute top-0 -right-5 w-[22px] h-5 text-black pointer-events-none"
          fill="currentColor"
          viewBox="0 0 22 20"
        >
          <path d="M 0 0 L 22 0 Q 2 0 2 20 L 0 20 Z" />
        </svg>

        {/* Brand Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center apple-press-subtle"
          aria-label="Sudoku King Home"
        >
          <Image
            src="/sudukoLogo.svg"
            alt="Sudoku King"
            width={120}
            height={40}
            priority
            className="h-6 sm:h-7 w-auto object-contain brightness-0 invert"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center justify-center lg:flex"
        >
          <div className="flex items-center gap-6 lg:gap-8 whitespace-nowrap text-[14px] font-medium text-gray-400/90 tracking-wide">
            <Link
              href="/versus"
              className="transition-colors text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1.5"
            >
              <span>⚔️</span>
              <span>1 vs 1 Duel</span>
            </Link>
            <Link
              href="/challenges"
              className="transition-colors hover:text-white"
            >
              Daily Challenges
            </Link>

            <Link href="/blogs" className="transition-colors hover:text-white">
              Blogs
            </Link>
          </div>
        </nav>

        {/* Desktop Right Side: Online Badge */}
        <div className="hidden shrink-0 items-center lg:flex">
          <LivePresenceBadge />
        </div>

        {/* Mobile Right Side: Online Badge + Hamburger */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <LivePresenceBadge />
          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-colors active:scale-95 bg-white/10 text-white hover:bg-white/20"
          >
            {menuOpen ? (
              <X className="h-4 w-4 text-white" />
            ) : (
              <Menu className="h-4 w-4 text-white" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <div
        id="mobile-menu"
        className={`${menuOpen ? "block" : "hidden"} fixed inset-0 z-40 lg:hidden`}
      >
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
          onClick={closeMenu}
          aria-hidden="true"
        />
        <div className="absolute top-20 sm:top-24 left-4 right-4 max-w-md mx-auto">
          <nav className="grid gap-1.5 rounded-3xl border border-white/15 bg-black/95 text-white backdrop-blur-2xl p-3 ">
            <Link
              href="/challenges"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/90 hover:text-white hover:bg-white/10 transition-colors text-base font-medium"
            >
              Daily Challenges
            </Link>

            <Link
              href="/versus"
              onClick={closeMenu}
              className="rounded-full px-4 py-3.5 font-bold text-black bg-white border border-indigo-400/30 flex items-center justify-between transition-colors hover:bg-white text-base"
            >
              <span className="flex items-center gap-2">
                <span>⚔️</span>
                <span>1 vs 1 Duel</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 bg-black text-white rounded-full font-bold uppercase tracking-wider">
                NEW
              </span>
            </Link>
            <Link
              href="/rules"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/90 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-between text-base font-medium"
            >
              <span>Rules & Guides</span>
            </Link>
            <Link
              href="/blogs"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/90 hover:text-white hover:bg-white/10 transition-colors text-base font-medium"
            >
              Blogs
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
