"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X, Download, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    let lastScrollY = typeof window !== "undefined" ? Math.round(window.scrollY) : 0;
    let ticking = false;
    const SCROLL_THRESHOLD = 20; // Ignore subpixel jitters, trackpad bounce & Lenis oscillations
    const TOP_SAFE_ZONE = 90; // Never hide navbar near top of page

    const updateScroll = () => {
      const currentScrollY = Math.round(window.scrollY);
      const diff = currentScrollY - lastScrollY;

      // Always show when near top or if mobile menu is open
      if (currentScrollY <= TOP_SAFE_ZONE || menuOpen) {
        setIsHidden(false);
        lastScrollY = currentScrollY;
        ticking = false;
        return;
      }

      // If scroll distance is below threshold, ignore jitter entirely
      if (Math.abs(diff) < SCROLL_THRESHOLD) {
        ticking = false;
        return;
      }

      // Only hide if deliberately scrolling downwards past top zone
      if (diff > 0 && currentScrollY > TOP_SAFE_ZONE) {
        setIsHidden(true);
      } else if (diff < 0) {
        // Deliberately scrolling upwards
        setIsHidden(false);
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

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
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-1/2 -translate-x-1/2 z-50 rounded-b-[2rem] bg-black shadow-2xl pl-4 sm:pl-6 pr-2 sm:pr-3 py-2.5 pb-3.5 flex items-center justify-between gap-3 sm:gap-6 md:gap-8 w-max max-w-[95vw] transition-all duration-300 ${
          isHidden
            ? "-translate-y-[150%] opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100"
        }`}
      >
        {/* Left Inverted Curve */}
        <svg
          className="absolute top-0 -left-5 w-5 h-5 text-black pointer-events-none"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M 0 0 L 20 0 L 20 20 Q 20 0 0 0 Z" />
        </svg>
        {/* Right Inverted Curve */}
        <svg
          className="absolute top-0 -right-5 w-5 h-5 text-black pointer-events-none"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M 0 0 L 20 0 Q 0 0 0 20 L 0 0 Z" />
        </svg>

        {/* Brand Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center"
          aria-label="Sudoku King Home"
        >
          <Image
            src="/sudukoLogo.svg"
            alt="Sudoku King"
            width={120}
            height={40}
            priority
            className="h-5 sm:h-7 w-auto object-contain brightness-0 invert"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center justify-center lg:flex"
        >
          <div className="flex items-center gap-6 lg:gap-8 whitespace-nowrap text-[13px] font-normal text-gray-300 tracking-wide">
            <a
              href="/#features"
              className="transition-colors hover:text-white"
            >
              Features
            </a>
            <a
              href="/#faq"
              className="transition-colors hover:text-white"
            >
              FAQ
            </a>
            <Link
              href="/blog"
              className="transition-colors hover:text-white"
            >
              Blog
            </Link>
          </div>
        </nav>

        {/* Desktop Right Side: Play Online CTA */}
        <div className="hidden shrink-0 items-center lg:flex">
          <a
            href="https://playsudoku.imperialtech.me"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-transform active:scale-95 shadow-sm"
          >
            <span>Play Online</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile Right Side: Play Online Button + Hamburger */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <a
            href="https://playsudoku.imperialtech.me"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Play Sudoku Online"
            className="flex h-8 px-3 items-center justify-center rounded-full bg-white text-black text-xs font-semibold"
          >
            <span>Play Online</span>
          </a>
          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-colors active:scale-95 bg-white/10 text-white hover:bg-white/20"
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
          <nav className="grid gap-1.5 rounded-3xl border border-white/15 bg-black/95 text-white backdrop-blur-2xl p-3 shadow-2xl">
            <a
              href="/#features"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/90 hover:text-white hover:bg-white/10 transition-colors text-base font-medium"
            >
              Features
            </a>
            <a
              href="/#faq"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/90 hover:text-white hover:bg-white/10 transition-colors text-base font-medium"
            >
              FAQ
            </a>
            <Link
              href="/blog"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/90 hover:text-white hover:bg-white/10 transition-colors text-base font-medium"
            >
              Blog
            </Link>
            <a
              href="https://playsudoku.imperialtech.me"
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 font-semibold text-sky-400 bg-sky-500/10 border border-sky-400/20 flex items-center justify-between transition-colors hover:bg-sky-500/20 text-base"
            >
              <span className="flex items-center gap-2">
                <span>🎮</span>
                <span>Play Online on Web</span>
              </span>
              <ExternalLink className="w-4 h-4 text-sky-400" />
            </a>
            <Link
              href="/contact"
              onClick={closeMenu}
              className="rounded-2xl px-4 py-3.5 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm"
            >
              Contact Support
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
