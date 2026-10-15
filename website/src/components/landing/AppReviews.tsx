import Image from "next/image";

const row1 = [
  {
    name: "pree.palmer",
    avatar: "/images/avatars/user-1.jpg",
    quote:
      '"im ngl I\'ve solved over 100 boards with it doesn\'t have annoying popups it\'s pretty decent"',
  },
  {
    name: "Ordinary Tony",
    avatar: "/images/avatars/user-2.jpg",
    quote: '"IVE BEEN PLAYING FOR A YEAR STRAIGHT W APP FR 👑🧩"',
  },
  {
    name: "2025sudokulove...",
    avatar: "/images/avatars/user-3.jpg",
    quote:
      '"I love your app it helps me unwind before sleep without overthinking everything and gives me clean dark mode plus it\'s so aesthetic 💕"',
  },
];

const row2 = [
  {
    name: "Mathias",
    avatar: "/images/avatars/user-4.jpg",
    quote: '"I started to use it yesterday and im already giving it 5★"',
  },
  {
    name: "Ms Nsofor",
    initial: "D",
    quote:
      '"For people that want smart hints that actually teach logic @sudokuking is the app for you 🔥🙌"',
  },
];

export function AppReviews() {
  return (
    <section className="py-20 sm:py-28 bg-[#faf8f5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Title */}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 text-center mb-12 sm:mb-16">
          Thousands of users talk about us
        </h2>

        {/* Row 1: 3 cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {row1.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-start"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
                  <Image
                    src={item.avatar}
                    alt={item.name}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-bold text-slate-900 text-base">
                  {item.name}
                </span>
              </div>
              <p className="mt-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.quote}
              </p>
            </div>
          ))}
        </div>

        {/* Row 2: 2 cards centered */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-[700px] mx-auto mt-5">
          {row2.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-start"
            >
              <div className="flex items-center gap-3">
                {item.avatar ? (
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
                    <Image
                      src={item.avatar}
                      alt={item.name}
                      width={40}
                      height={40}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm shrink-0">
                    {item.initial}
                  </div>
                )}
                <span className="font-bold text-slate-900 text-base">
                  {item.name}
                </span>
              </div>
              <p className="mt-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.quote}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
