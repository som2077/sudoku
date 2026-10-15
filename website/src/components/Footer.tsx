import WarpText from "@/components/WarpText";
import Link from "next/link";
import Image from "next/image";

const CONTACT_MAILTO = `mailto:somgautam2077@gmail.com?subject=${encodeURIComponent(
  "Sudoku King - Support & Inquiry",
)}&body=${encodeURIComponent(
  "Hi Som,\n\nI am contacting you regarding Sudoku King:\n\n- Name: \n- Topic: [Support / Bug Report / Feature Idea / Other]\n- Message: \n\nThank you!",
)}`;

const footerLinks = {
  App: [
    { label: "Features", href: "/#features" },
    { label: "Screenshots", href: "/#highlights" },
    { label: "Download App", href: "/#download" },
    { label: "Play on Web ↗", href: "https://playsudoku.imperialtech.me" },
  ],
  Learn: [
    { label: "Rules & Guides", href: "/rules" },
    { label: "Strategy", href: "/rules#techniques" },
    { label: "Beginner", href: "/rules?filter=Beginner#techniques" },
    { label: "Intermediate", href: "/rules?filter=Intermediate#techniques" },
    { label: "Advanced", href: "/rules?filter=Advanced#techniques" },
  ],
  Support: [
    { label: "Contact Us", href: "/contact" },
    { label: "FAQ", href: "/#faq" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
};

export function Footer() {
  return (
    <footer
      className="w-full overflow-hidden  border-[#2d2934]/10 text-[#1d1d1f]"
      style={{
        background:
          "linear-gradient(to bottom, #f9fbfc 0%, #fff7ec 44%, #f8e4e6 76%, #d8c9f0 100%)",
      }}
    >
      <section className="px-6 pb-8   sm:px-8 sm:pt-14">
        <div className="mx-auto flex max-w-[1024px] flex-col gap-12 lg:flex-row lg:gap-16">
          <div className="flex flex-col items-start gap-3 lg:w-1/3">
            <Link href="/" aria-label="Sudoku King home">
              <Image
                src="/sudukoLogo.svg"
                alt="Sudoku King"
                width={151}
                height={52}
                className="h-11 w-auto"
              />
            </Link>
            <p className="text-sm leading-6 text-[#666] w-full max-w-full text-left">
              A calm place to practice logic, build streaks, and solve one more
              board.
            </p>
            <p
              suppressHydrationWarning
              className="text-sm text-[#666] text-left"
            >
              Copyright © {new Date().getFullYear()} Sudoku King.
            </p>
            <div className="flex items-center gap-2 mt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Sudoku King on X"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/70 px-3 text-[12px] font-semibold text-[#1d1d1f] shadow-xs transition-colors hover:bg-white hover:text-[#8a5a18]"
              >
                <Image
                  src="/twitter.png"
                  alt=""
                  width={14}
                  height={14}
                  className="h-3.5 w-3.5 object-contain"
                />
                <span>X</span>
              </a>
              <a
                href="https://www.reddit.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join Sudoku King on Reddit"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/70 px-3 text-[12px] font-semibold text-[#1d1d1f] shadow-xs transition-colors hover:bg-white hover:text-[#8a5a18]"
              >
                <Image
                  src="/reddit.png"
                  alt=""
                  width={14}
                  height={14}
                  className="h-3.5 w-3.5 object-contain"
                />
                <span>Reddit</span>
              </a>
            </div>
          </div>

          <div className="grid w-full flex-1 grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category} className="flex flex-col items-start gap-3">
                <h3 className="text-[15px] sm:text-[15px] font-semibold text-[#1d1d1f] text-left">
                  {category}
                </h3>
                <ul className="flex flex-col items-start gap-2.5 text-left">
                  {links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("http") ||
                      link.href.startsWith("mailto:") ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[16px] text-[#666] transition-colors hover:text-[#8a5a18]"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-[14px] text-[#666] transition-colors hover:text-[#8a5a18]"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex w-full mt-10 justify-center px-6 pt-2 sm:px-8 -mb-[3.1rem] sm:-mb-[5rem] md:-mb-[6.5rem] lg:-mb-[7rem]">
        <WarpText
          text="mind game"
          className="h-[6rem] sm:h-[10rem] md:h-[13rem] lg:h-[16rem] select-none whitespace-nowrap text-center text-[clamp(3rem,15vw,12rem)] font-extrabold leading-none tracking-[-0.09em] text-[#1d1d1f]"
        />
      </div>
    </footer>
  );
}
