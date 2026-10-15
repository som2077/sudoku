import SpotlightCard from "@/components/SpotlightCard";
import {
  Brain,
  WifiOff,
  CalendarCheck,
  Edit3,
  Moon,
  BarChart3,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Smart Hints That Teach You",
    description:
      "Unlike basic apps that just reveal numbers, our hint engine explains the exact logical technique step-by-step so you actually become a better solver.",
    tag: "Learn & Grow",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    icon: WifiOff,
    title: "100% Offline Support",
    description:
      "No internet? No problem. Play anytime on commutes, flights, or off-grid without loading screens, battery drain, or network errors.",
    tag: "Anywhere",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    icon: CalendarCheck,
    title: "Daily Challenges & Streaks",
    description:
      "A unique hand-crafted puzzle every morning. Keep your daily streak alive, collect monthly trophies, and test your consistency.",
    tag: "Daily Motivation",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    icon: Edit3,
    title: "Smart Auto-Updating Notes",
    description:
      "Jot down candidates just like with pencil and paper. Option to auto-remove eliminated notes across the row, column, and 3x3 block.",
    tag: "Effortless Note-taking",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    icon: Moon,
    title: "Eye-Friendly Dark & Sepia Themes",
    description:
      "Designed for late-night solving without eye strain. Choose from Classic Light, Midnight Dark, or Warm Paper aesthetic.",
    tag: "Designed for Eyes",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    icon: BarChart3,
    title: "In-Depth Stats & Insights",
    description:
      "Track your best solve times, win rate, total boards completed, and historical streak across Easy, Medium, Hard, and Expert levels.",
    tag: "Performance",
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
  },
];

export function AppFeatures() {
  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-28 bg-[#f9fbfc]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Built For Sudoku Lovers</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Designed for pure focus and effortless solving
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Everything you need for a satisfying puzzle session, without intrusive ads, messy UI, or annoying interruptions.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard
                key={item.title}
                className="rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-8 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                spotlightColor="rgba(59, 130, 246, 0.08)"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-800">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${item.badgeColor}`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
