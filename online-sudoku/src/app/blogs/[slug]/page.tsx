import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { client, sanityConfigured } from "@/sanity/lib/client";
import { postBySlugQuery, relatedPostsQuery } from "@/sanity/lib/queries";
import { absoluteUrl } from "@/lib/site";

type Post = {
  _id?: string;
  title: string;
  excerpt?: string;
  category?: string;
  publishedAt: string;
  readingTime?: number;
  body?: PortableTextBlock[];
  coverImageUrl?: string;
  coverImageAlt?: string;
};

type RelatedPost = {
  _id?: string;
  title: string;
  slug: string;
};

type StarterSection = {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
};

type StarterArticle = {
  title: string;
  publishedAt: string;
  coverImageUrl: string;
  coverImageAlt: string;
  content?: string[];
  sections?: StarterSection[];
};

const starterArticlesMap: Record<string, StarterArticle> = {
  "master-expert-sudoku-without-guessing": {
    title: "How to Solve Expert Sudoku Without Guessing: A Grandmaster's Step-by-Step Playbook",
    publishedAt: "2026-10-02T10:30:00.000Z",
    coverImageUrl: "/images/blog/expert-sudoku-guide.jpg",
    coverImageAlt: "Grandmaster Sudoku solving setup with notebook, wooden number tiles and morning coffee",
    sections: [
      {
        heading: "The Myth of Guessing in Hard Sudoku",
        paragraphs: [
          "Every authentic Sudoku puzzle in existence has a single, strictly unique solution that can be unlocked using pure deduction alone. Yet, when confronted with an 'Expert' or 'Master' difficulty grid, many players reach a perceived roadblock and surrender to 'bifurcation'—guessing a candidate and hoping it doesn’t blow up twenty moves later.",
          "Guessing not only ruins the cerebral satisfaction of solving the puzzle, but it also creates catastrophic error states that take minutes to untangle. Professional speed-solvers and tournament champions never guess. Instead, they rely on a battle-tested mental playbook that strips away candidates systematically. Here is the exact step-by-step methodology to solve any expert puzzle without a single guess.",
        ],
        callout: "Sudoku is fundamentally a game of candidate elimination, not number placement. If you shift your mental goal from 'finding where a number goes' to 'proving where a number cannot go', expert puzzles become instantly approachable.",
      },
      {
        heading: "Phase 1: Dual-Mode Pencil Marking (Snyder vs. Full Candidate)",
        paragraphs: [
          "The greatest mistake intermediate players make when transitioning to expert puzzles is candidate clutter. Writing down every possible number in every cell immediately blinds you to larger structural patterns.",
          "Start your solve with pure Snyder Notation: only pencil-mark a candidate if it can fit in exactly two cells within a 3x3 box. This keeps the board pristine and reveals instant naked and hidden pairs.",
          "Only transition to full candidate notation once all Snyder deductions, pointing pairs, and box-line reductions have been completely exhausted.",
        ],
        bullets: [
          "Run disciplined sweeps from digit 1 to digit 9, checking how each digit interacts with all 9 boxes.",
          "Limit early pencil marks to strict 2-cell candidate pairs inside boxes.",
          "Switch to comprehensive candidate mapping only when the board reaches a complete standstill.",
        ],
      },
      {
        heading: "Phase 2: Spotting Hidden Subsets (Pairs, Triples & Quads)",
        paragraphs: [
          "Naked pairs are easy to spot because both cells contain only two candidates (e.g., [3,7] and [3,7]). Hidden pairs, however, are where 90% of players stall.",
          "A Hidden Pair occurs when two specific digits are confined to the exact same two cells in a unit (row, column, or box), even if those cells are cluttered with other candidate numbers. Because those two digits must occupy those two cells, every other candidate in those two cells can be safely erased.",
        ],
        bullets: [
          "Scan houses (rows, columns, boxes) that already have 4 to 6 numbers filled in.",
          "Track twin digits that appear nowhere else within the given house.",
          "Eliminate the camouflage candidates from those two cells to expose new naked singles.",
        ],
      },
      {
        heading: "Phase 3: Intersection Reductions (Pointing Pairs & Box-Line Reductions)",
        paragraphs: [
          "Intersection reduction is the bridge between intermediate and advanced solving. It exploits the geometric overlap between a 3x3 box and the rows and columns running through it.",
          "Pointing Pairs: If a candidate within a 3x3 box only appears in a single row or column, that candidate is locked into that box. Therefore, you can eliminate that digit from the rest of that entire row or column outside the box.",
          "Box-Line Reduction: Conversely, if a candidate in an entire row or column can only appear within one specific 3x3 box, you can safely eliminate that candidate from all other empty cells in that box.",
        ],
        callout: "Whenever you place or eliminate a pencil mark, immediately check whether it created a new pointing line into neighboring boxes. This triggers explosive cascading breakthroughs.",
      },
      {
        heading: "Phase 4: Advanced Wings (X-Wing & XY-Wing Mastery)",
        paragraphs: [
          "When simple eliminations run out, the grid demands structural geometric techniques.",
          "The X-Wing is formed when a single digit has exactly two candidate cells in two different parallel rows, and these candidate cells share the exact same two columns. Because the digit must occupy either the top-left and bottom-right corners or the top-right and bottom-left corners, no other cell in either column can contain that digit.",
          "The XY-Wing (Bent Triple) uses three interconnected bi-value cells (cells with only two possible digits, like AB, BC, and AC) sharing houses. A central 'pivot' cell sees two 'pincer' cells. Regardless of which digit the pivot assumes, one of the pincers will inevitably take digit C, allowing you to eliminate digit C from any cell seen by both pincers simultaneously.",
        ],
        bullets: [
          "Search for digits with exactly two candidates in multiple rows or columns to test for an X-Wing.",
          "Color-code or highlight bi-value cells to quickly spot XY-Wing pivots and pincers.",
          "Verify line-of-sight before making eliminations to ensure you don't delete valid candidates.",
        ],
      },
      {
        heading: "Phase 5: The Daily Mastery Habit",
        paragraphs: [
          "Advanced Sudoku mastery is not about photographic memory; it is about cultivating disciplined mental habits. By approaching every board with a consistent, structured checklist—Snyder sweep, intersection reduction, subset identification, and geometric wings—you will solve puzzles that once felt impossible.",
          "Put these strategies to work immediately by tackling today's Daily Challenge, or challenge players worldwide in our real-time 1 vs 1 duel mode.",
        ],
        bullets: [
          "Commit to one daily puzzle solved slowly and deliberately without hints.",
          "Take 30 seconds after completing a puzzle to review the critical breakthrough move.",
          "Track your streak on Sudoku King to watch your average solve time plummet over time.",
        ],
      },
    ],
  },
  "find-hidden-singles-with-confidence": {
    title: "Find hidden singles with confidence",
    publishedAt: "2025-04-27T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Sudoku puzzle solver focused",
    content: [
      "Finding hidden singles is one of the most reliable techniques for making steady progress on any Sudoku puzzle. Unlike naked singles, where a cell has only one possible candidate remaining, hidden singles occur when a number can only fit in one particular cell within an entire row, column, or 3x3 box.",
      "Many players get stuck because they scan cells one by one looking at what numbers are missing. Instead, reverse your scan: choose a single digit (from 1 to 9) and track every appearance of that digit across the grid to see where it is missing in adjacent boxes.",
      "By practicing this structured routine daily, you will spot hidden singles in seconds, saving valuable time during daily challenges and competitive duels.",
    ],
  },
  "build-a-daily-sudoku-streak": {
    title: "Build a daily Sudoku streak",
    publishedAt: "2025-04-26T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Calendar and daily progress notes",
    content: [
      "Consistency is the single biggest factor separating casual solvers from master players. Setting aside just 10 minutes each morning builds cognitive pattern recognition that compound over weeks and months.",
      "To protect your streak on busy days, tackle the daily challenge at the same hour every day. Keep a steady pace, avoid reckless guessing, and take a quick 30-second review after completing the grid to reinforce the key deductions that unlocked the puzzle.",
    ],
  },
  "win-more-1-vs-1-sudoku-duels": {
    title: "Win more 1 vs 1 Sudoku duels",
    publishedAt: "2025-04-17T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Competitive match and tournament game",
    content: [
      "In a 1 vs 1 Sudoku duel, speed is crucial, but accuracy is decisive. A single mistake incurs penalties and disrupts your focus, giving your opponent an immediate opening.",
      "Top duelists focus on high-yield cells first: rows and columns that already have 6 or 7 numbers filled. Clearing these early opens cascade reactions across the board, applying continuous pressure on your opponent.",
    ],
  },
  "spotting-naked-pairs-and-triples": {
    title: "Spotting naked pairs and triples early",
    publishedAt: "2025-04-16T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Abstract geometric patterns representing Sudoku logic",
    content: [
      "A naked pair consists of two cells in the same row, column, or 3x3 block that contain the exact same two candidates and nothing else. Recognizing them early allows you to immediately eliminate those two candidates from every other cell in that house.",
      "Naked triples take this one step further: three cells in a unit that together contain a pool of only three numbers (such as [2,4], [4,7], and [2,7]). Even if no individual cell contains all three numbers, the trio collectively locks those digits down.",
      "Mastering naked pairs and triples removes dozens of redundant possibilities and frequently turns an intimidating hard puzzle into an easily solvable medium grid.",
    ],
  },
  "x-wing-technique-guide": {
    title: "In-depth X-Wing technique guide for hard puzzles",
    publishedAt: "2025-04-15T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Mathematical patterns and geometric perspective",
    content: [
      "The X-Wing is the crown jewel of intermediate-to-advanced Sudoku solving. It is named after the rectangular criss-cross shape formed by four cells across two rows and two columns.",
      "To spot an X-Wing, search for a digit that appears as a candidate in only two cells in Row A, and in the exact same two columns in Row B. Because the digit must appear in opposite diagonal corners of the rectangle, it is impossible for any other cell in either column to contain that digit.",
      "This powerful elimination frequently breaks open fiendish puzzles where no single-cell deductions remain.",
    ],
  },
  "swordfish-vs-jellyfish-comparison": {
    title: "A head-to-head Swordfish vs Jellyfish comparison",
    publishedAt: "2025-04-14T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Complex digital network and data visualization",
    content: [
      "Once you master the 2x2 grid of the X-Wing, higher-order fish techniques become intuitive extensions of the same logical principle.",
      "A Swordfish is a 3x3 extension: three rows where a specific digit can only appear in three shared columns. Conversely, a Jellyfish extends the logic to a 4x4 matrix across four rows and four columns.",
      "While a Jellyfish is rare in casual play, spotting a Swordfish is often the prerequisite breakthrough for unlocking master-level competition boards.",
    ],
  },
  "habits-that-cut-solve-time": {
    title: "5 simple habits that cut your solve time in half",
    publishedAt: "2025-04-12T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1495364141860-b0d03eccd065?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Stopwatch and timer on clean modern desk",
    content: [
      "1. Scan in structured numerical sweeps (1 through 9) rather than scanning row by row randomly.",
      "2. Restrict early pencil marks strictly to Snyder notation to avoid visual fatigue.",
      "3. Keep your non-dominant hand on number key shortcuts when playing on desktop.",
      "4. Immediately follow up on newly placed numbers by checking their intersecting lines and boxes.",
      "5. Never hesitate when a deduction is solid—hesitation is the biggest source of lost seconds in timed play.",
    ],
  },
  "mistakes-intermediate-players-make": {
    title: "Common mistakes intermediate players make",
    publishedAt: "2025-04-11T10:00:00.000Z",
    coverImageUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1400&q=80",
    coverImageAlt: "Books, study materials and notes on wooden desk",
    content: [
      "The most common bottleneck holding intermediate players back is over-relying on pencil marks too early in the solve. When dozens of candidates clutter the cells, players lose sight of obvious naked singles and lines of sight.",
      "Another frequent mistake is guessing when the board appears blocked. In competitive Sudoku, guessing is a gamble with disastrous odds; disciplined players step back and run a systematic scan of intersections and pairs instead.",
      "Finally, ignoring the clock during practice creates lazy habits. Timed challenges force you to streamline your scanning patterns and develop true speed.",
    ],
  },
};

const defaultRelatedArticles: RelatedPost[] = [
  { slug: "master-expert-sudoku-without-guessing", title: "How to Solve Expert Sudoku Without Guessing: A Grandmaster's Step-by-Step Playbook" },
  { slug: "find-hidden-singles-with-confidence", title: "Find hidden singles with confidence" },
  { slug: "build-a-daily-sudoku-streak", title: "Build a daily Sudoku streak" },
  { slug: "win-more-1-vs-1-sudoku-duels", title: "Win more 1 vs 1 Sudoku duels" },
  { slug: "spotting-naked-pairs-and-triples", title: "Spotting naked pairs and triples early" },
  { slug: "x-wing-technique-guide", title: "In-depth X-Wing technique guide for hard puzzles" },
  { slug: "swordfish-vs-jellyfish-comparison", title: "A head-to-head Swordfish vs Jellyfish comparison" },
  { slug: "habits-that-cut-solve-time", title: "5 simple habits that cut your solve time in half" },
  { slug: "mistakes-intermediate-players-make", title: "Common mistakes intermediate players make" },
];

function formatLongDate(dateString: string) {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-base sm:text-lg leading-relaxed text-neutral-800 mb-6 font-normal">
        {children}
      </p>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 mt-10 mb-4 tracking-tight">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl sm:text-2xl font-bold text-neutral-950 mt-8 mb-3 tracking-tight">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-3 border-neutral-300 pl-4 my-6 italic text-neutral-700 text-base sm:text-lg">
        {children}
      </blockquote>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const href = value?.href || "#";
      const isExternal = !href.startsWith("/");
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-semibold text-neutral-950 underline underline-offset-2 hover:text-indigo-600 transition-colors"
        >
          {children}
        </a>
      );
    },
    strong: ({ children }) => (
      <strong className="font-bold text-neutral-950">{children}</strong>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-2 mb-6 text-neutral-800 text-base sm:text-lg">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-2 mb-6 text-neutral-800 text-base sm:text-lg">
        {children}
      </ol>
    ),
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (sanityConfigured) {
    try {
      const post = await client.fetch<Post | null>(
        postBySlugQuery,
        { slug },
        { next: { revalidate: 60 } },
      );
      if (post?.title) {
        return {
          title: post.title,
          description: post.excerpt || post.title,
        };
      }
    } catch {
      // fallback to starter
    }
  }

  const starter = starterArticlesMap[slug];
  if (starter) {
    return {
      title: starter.title,
      description: starter.title,
    };
  }

  return { title: "Blog Article" };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let post: Post | null = null;
  let relatedPosts: RelatedPost[] = [];

  if (sanityConfigured) {
    try {
      post = await client.fetch<Post | null>(
        postBySlugQuery,
        { slug },
        { next: { revalidate: 60 } },
      );

      relatedPosts = await client.fetch<RelatedPost[]>(
        relatedPostsQuery,
        { slug },
        { next: { revalidate: 60 } },
      );
    } catch {
      post = null;
    }
  }

  const starter = starterArticlesMap[slug];

  if (!post && !starter) {
    notFound();
  }

  const title = post?.title || starter?.title || "";
  const publishedAt = post?.publishedAt || starter?.publishedAt || new Date().toISOString();
  const coverImageUrl = post?.coverImageUrl || starter?.coverImageUrl;
  const coverImageAlt = post?.coverImageAlt || starter?.coverImageAlt || title;

  const displayRelated = relatedPosts.length
    ? relatedPosts
    : defaultRelatedArticles.filter((item) => item.slug !== slug);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: post?.excerpt || starter?.title || title,
    image: coverImageUrl ? absoluteUrl(coverImageUrl) : undefined,
    datePublished: publishedAt,
    dateModified: publishedAt,
    author: {
      "@type": "Person",
      name: "Som Gautam",
      jobTitle: "Lead Algorithm Engineer & Solver Architect",
      url: absoluteUrl("/contact"),
    },
    publisher: {
      "@type": "Organization",
      name: "Sudoku King",
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/app.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/blogs/${slug}`),
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-950 font-sans">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-32 sm:pt-36 pb-20">
        {/* Header with Title and E-E-A-T Author Credentials */}
        <header className="mb-6">
          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-extrabold text-neutral-950 tracking-tight leading-[1.2]">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-500 font-normal mt-3">
            <span className="font-semibold text-neutral-900">By Som Gautam</span>
            <span className="text-neutral-300">•</span>
            <span>Lead Algorithm Engineer</span>
            <span className="text-neutral-300">•</span>
            <time dateTime={publishedAt}>{formatLongDate(publishedAt)}</time>
          </div>
        </header>

        {/* Cover image rounded card */}
        {coverImageUrl && (
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden mt-6 mb-8 bg-neutral-100 shadow-xs">
            <Image
              src={coverImageUrl}
              alt={coverImageAlt}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
        )}

        {/* Body content */}
        <article className="mt-8">
          {post?.body && post.body.length > 0 ? (
            <PortableText value={post.body} components={portableTextComponents} />
          ) : starter?.sections ? (
            <div className="space-y-10">
              {starter.sections.map((section, sIdx) => (
                <section key={sIdx} className="space-y-4">
                  {section.heading && (
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 mt-10 mb-4 tracking-tight">
                      {section.heading}
                    </h2>
                  )}
                  {section.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-base sm:text-lg leading-relaxed text-neutral-800 font-normal"
                    >
                      {p}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc list-inside space-y-2.5 my-4 text-neutral-800 text-base sm:text-lg pl-2">
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="leading-relaxed">
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.callout && (
                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-5 my-6 text-amber-950 shadow-xs">
                      <p className="text-sm sm:text-base font-medium leading-relaxed">
                        💡 <span className="font-semibold">Grandmaster Tip:</span>{" "}
                        {section.callout}
                      </p>
                    </div>
                  )}
                </section>
              ))}
            </div>
          ) : starter?.content ? (
            starter.content.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-base sm:text-lg leading-relaxed text-neutral-800 mb-6 font-normal"
              >
                {paragraph}
              </p>
            ))
          ) : null}
        </article>

        {/* Related Reading matching screenshot 3 */}
        {displayRelated.length > 0 && (
          <section className="mt-16 pt-8 border-t border-neutral-100">
            <h2 className="text-xl font-bold text-neutral-950 mb-4">
              Related Reading
            </h2>
            <ul className="space-y-2.5 list-disc list-inside text-neutral-800 text-sm sm:text-base">
              {displayRelated.map((item) => (
                <li key={item.slug} className="leading-snug">
                  <Link
                    href={`/blogs/${item.slug}`}
                    className="hover:underline text-neutral-800 hover:text-black transition-colors"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Back to Blog button matching screenshot 3 */}
        <div className="flex justify-center mt-12 mb-4">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-sm font-medium text-neutral-800 transition-colors shadow-xs"
          >
            ← Back to Blog
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
