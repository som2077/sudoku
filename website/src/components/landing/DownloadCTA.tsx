import Image from "next/image";

export function DownloadCTA() {
  return (
    <section className="py-20 sm:py-28 bg-white border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        {/* App Icon */}
        <div className="mx-auto mb-6 w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden shadow-2xl border border-slate-100 p-0.5 bg-white">
          <Image
            src="/sudoku-icon.png"
            alt="Sudoku King App Icon"
            width={96}
            height={96}
            className="w-full h-full object-cover rounded-[1.4rem]"
          />
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
          Ready to sharpen your mind?
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl mx-auto">
          Join over 50,000 players enjoying clean, peaceful, and challenging Sudoku puzzles every day.
        </p>

        {/* Store Badges */}
        <div className="mt-8 flex flex-wrap justify-center items-center gap-4">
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
              className="h-11 sm:h-12 w-auto object-contain drop-shadow-md hover:drop-shadow-lg transition-all"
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
              className="h-11 sm:h-12 w-auto object-contain drop-shadow-md hover:drop-shadow-lg transition-all"
            />
          </a>
        </div>

        <p className="mt-6 text-xs text-slate-400">
          Available for iPhone, iPad, and Android phones & tablets. Free with optional pro upgrade.
        </p>
      </div>
    </section>
  );
}
