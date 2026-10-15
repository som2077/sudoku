"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import SplitText from "@/components/SplitText";

const heroSlides = [
  {
    src: "/rightSides/1.png",
    alt: "Sudoku King app feature 1",
    width: 277,
    height: 641,
  },
  {
    src: "/rightSides/2.png",
    alt: "Sudoku King app feature 2",
    width: 277,
    height: 641,
  },
  {
    src: "/rightSides/3.png",
    alt: "Sudoku King app feature 3",
    width: 277,
    height: 641,
  },
];

export function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const pointerStartX = useRef<number | null>(null);

  const goToSlide = useCallback((slideIndex: number) => {
    setActiveSlide(Math.max(0, Math.min(slideIndex, heroSlides.length - 1)));
  }, []);

  const goToNextSlide = useCallback(() => {
    setActiveSlide((currentSlide) => (currentSlide + 1) % heroSlides.length);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const swipeDistance = event.clientX - pointerStartX.current;
    if (swipeDistance >= 45) goToNextSlide();
    pointerStartX.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const handlePointerCancel = () => {
    pointerStartX.current = null;
  };

  return (
    <section
      id="download"
      className="relative w-full overflow-hidden flex flex-col scroll-mt-10"
      style={{
        background:
          "radial-gradient(67% 45% at 50% -5%, #4facfe 0%, #6ec2f6 45%, #a8dcf0 75%, #f9fbfc 100%) white no-repeat",
      }}
    >
      {/* Centered content */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 pt-24 sm:pt-28 lg:pt-32">
        {/* Social Proof Badge */}
        <div className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-white/30 bg-white/20 backdrop-blur-sm px-3 py-1.5 text-[11px] sm:text-sm font-medium text-white shadow-sm">
          <span className="flex -space-x-1.5 shrink-0" aria-hidden="true">
            <Image
              src="/images/avatars/user-1.jpg"
              alt="Player"
              width={24}
              height={24}
              className="h-5 w-5 sm:h-6 sm:w-6 rounded-full border-2 border-white object-cover"
            />
            <Image
              src="/images/avatars/user-2.jpg"
              alt="Player"
              width={24}
              height={24}
              className="h-5 w-5 sm:h-6 sm:w-6 rounded-full border-2 border-white object-cover"
            />
            <Image
              src="/images/avatars/user-3.jpg"
              alt="Player"
              width={24}
              height={24}
              className="h-5 w-5 sm:h-6 sm:w-6 rounded-full border-2 border-white object-cover"
            />
          </span>
          <span className="min-w-0 flex-1 leading-tight text-white/90">
            Loved by 50k users with{" "}
            <span className="text-[#FFE066] text-sm sm:text-base leading-none mx-0.5">
              ★
            </span>{" "}
            4.9 rating worldwide
          </span>
        </div>

        {/* Heading */}
        <h1 className="w-full max-w-[1100px] text-balance text-[clamp(1.5rem,7vw,2.5rem)] sm:text-4xl lg:text-5xl xl:text-[4rem] font-bold leading-[1.05] tracking-tight text-white drop-shadow-sm px-1 sm:px-4">
          <SplitText
            text="Classic Sudoku Reimagined"
            className="block whitespace-normal sm:whitespace-nowrap"
            delay={40}
            tag="span"
          />
          <SplitText
            text="For iOS & Android"
            className="block whitespace-normal sm:whitespace-nowrap mt-1 sm:mt-2 text-white/80"
            delay={40}
            tag="span"
          />
        </h1>

        {/* Subtitle */}
        <p className="mt-4 sm:mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-white/75 font-normal">
          Sudoku that feels as good as it plays. Train your brain with daily
          challenges, smart hints, dark mode, and complete offline play.
        </p>

        {/* CTAs */}
        {/* App Store Badges */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4">
          <a
            href="#"
            className="transition-transform duration-200 hover:scale-105 active:scale-95"
            aria-label="Download on the App Store"
          >
            <Image
              src="/apple.png"
              alt="Download on the App Store"
              width={160}
              height={53}
              className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.3)] transition-all duration-300 hover:drop-shadow-[0_12px_24px_rgba(0,0,0,0.4)]"
            />
          </a>
          <a
            href="#"
            className="transition-transform duration-200 hover:scale-105 active:scale-95"
            aria-label="Get it on Google Play"
          >
            <Image
              src="/googleplay.png"
              alt="Get it on Google Play"
              width={160}
              height={53}
              className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.3)] transition-all duration-300 hover:drop-shadow-[0_12px_24px_rgba(0,0,0,0.4)]"
            />
          </a>
        </div>

        {/* Phone Mockup — centered at bottom, cropped at section edge */}
        <div
          className="relative mt-10 sm:mt-12 w-full max-w-[450px] sm:max-w-[570px] lg:max-w-[660px] mx-auto touch-pan-y select-none"
          aria-label="Sudoku King app showcase"
          aria-roledescription="carousel"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              goToNextSlide();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          role="region"
          tabIndex={0}
        >
          {/* Slides */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-300 ease-out"
              style={{
                transform: `translate3d(-${activeSlide * (100 / heroSlides.length)}%, 0, 0)`,
                width: `${heroSlides.length * 100}%`,
              }}
              aria-live="polite"
            >
              {heroSlides.map((slide, index) => (
                <div
                  className="flex min-w-0 flex-1 items-end justify-center h-[520px] sm:h-[825px] lg:h-[960px]"
                  key={slide.src}
                  aria-hidden={index !== activeSlide}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    width={slide.width}
                    height={slide.height}
                    priority={index === 0}
                    sizes="(max-width: 640px) 450px, (max-width: 1024px) 570px, 660px"
                    className="h-full w-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Dot navigation */}
          <div className="mt-4 pb-6 flex items-center justify-center gap-1.5">
            {heroSlides.map((slide, index) => (
              <button
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === activeSlide ? "true" : undefined}
                className="-mx-1 flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                key={slide.src}
                onClick={() => goToSlide(index)}
                type="button"
              >
                <span
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    index === activeSlide
                      ? "w-5 bg-white"
                      : "w-1.5 bg-white/40 hover:bg-white/70"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
