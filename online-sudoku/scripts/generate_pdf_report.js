const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SEO / GEO / AEO Audit Report - sudokuking.imperialtech.me</title>
<style>
  @page {
    size: letter portrait;
    margin: 20mm 20mm 20mm 20mm;
  }
  @page cover {
    margin: 0;
  }
  body {
    font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #1E293B;
    line-height: 1.5;
    margin: 0;
    padding: 0;
    font-size: 11pt;
  }
  .page-break {
    page-break-before: always;
  }
  
  /* COVER PAGE */
  .cover {
    page: cover;
    background-color: #1B2A4A;
    color: #FFFFFF;
    height: 100vh;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    text-align: center;
    padding: 80px 40px;
  }
  .cover-top {
    margin-top: 40px;
  }
  .cover-domain {
    font-size: 32pt;
    font-weight: 800;
    letter-spacing: -0.5px;
    margin-bottom: 12px;
  }
  .cover-subtitle {
    font-size: 18pt;
    font-weight: 600;
    color: #93C5FD;
    margin-bottom: 16px;
  }
  .cover-badge {
    display: inline-block;
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.25);
    padding: 6px 18px;
    border-radius: 999px;
    font-size: 10pt;
    font-weight: bold;
    letter-spacing: 1px;
    color: #E2E8F0;
  }
  .cover-scores {
    display: flex;
    justify-content: center;
    gap: 24px;
    width: 100%;
    max-width: 650px;
    margin: 40px 0;
  }
  .cover-score-card {
    flex: 1;
    background-color: #D97706;
    border-radius: 12px;
    padding: 24px 16px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.3);
  }
  .cover-score-card.green { background-color: #16A34A; }
  .cover-score-card.amber { background-color: #D97706; }
  .cover-score-card.red { background-color: #DC2626; }
  .score-dim {
    font-size: 12pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .score-val {
    font-size: 38pt;
    font-weight: 900;
    margin: 8px 0;
    line-height: 1;
  }
  .score-status {
    font-size: 10pt;
    font-style: italic;
    opacity: 0.95;
  }
  .cover-footer {
    font-size: 9pt;
    color: #94A3B8;
    margin-bottom: 20px;
  }

  /* REPORT CONTENT */
  .report-body {
    padding: 10px 0;
  }
  .header-rule {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #1B2A4A;
    padding-bottom: 8px;
    margin-bottom: 24px;
    font-size: 9pt;
    font-weight: bold;
  }
  .header-domain { color: #1B2A4A; }
  .header-title { color: #2563EB; }

  h1 {
    font-size: 18pt;
    font-weight: 800;
    color: #1B2A4A;
    margin-top: 24px;
    margin-bottom: 12px;
    border-left: 4px solid #2563EB;
    padding-left: 10px;
  }
  h2 {
    font-size: 13pt;
    font-weight: 700;
    color: #2563EB;
    margin-top: 18px;
    margin-bottom: 8px;
  }
  p {
    margin-top: 0;
    margin-bottom: 12px;
    font-size: 10pt;
    color: #334155;
  }

  /* CALLOUT BOX */
  .callout-box {
    background-color: #EFF6FF;
    border-left: 4px solid #2563EB;
    border-radius: 6px;
    padding: 14px 18px;
    margin-bottom: 16px;
    font-size: 10pt;
    color: #1E293B;
  }

  /* TABLES */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 18px;
    font-size: 9pt;
  }
  th {
    background-color: #1B2A4A;
    color: #FFFFFF;
    font-weight: 700;
    text-align: left;
    padding: 8px 10px;
    border: 1px solid #CBD5E1;
  }
  th.center { text-align: center; }
  td {
    padding: 8px 10px;
    border: 1px solid #E2E8F0;
    vertical-align: middle;
  }
  td.center { text-align: center; }
  tr:nth-child(even) td {
    background-color: #F8F9FA;
  }

  /* STATUS BADGES */
  .badge {
    display: inline-block;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 8pt;
    font-weight: bold;
    color: #FFFFFF;
    text-align: center;
  }
  .badge-good { background-color: #16A34A; }
  .badge-warn { background-color: #D97706; }
  .badge-crit { background-color: #DC2626; }
  .badge-high { background-color: #EA580C; }
  .badge-quick { background-color: #16A34A; }

  /* WHAT'S WORKING TABLE */
  .table-working th {
    background-color: #16A34A;
  }
  .table-working td {
    background-color: #F0FDF4 !important;
  }

  .footer-rule {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #E2E8F0;
    padding-top: 8px;
    margin-top: 24px;
    font-size: 8pt;
    color: #64748B;
  }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover">
  <div class="cover-top">
    <div class="cover-domain">sudokuking.imperialtech.me</div>
    <div class="cover-subtitle">SEO / GEO / AEO Audit Report</div>
    <div class="cover-badge">FULL AUDIT &bull; COMPREHENSIVE SEARCH &amp; AI INTELLIGENCE</div>
  </div>

  <div class="cover-scores">
    <div class="cover-score-card amber">
      <div class="score-dim">SEO</div>
      <div class="score-val">7.5</div>
      <div class="score-status">On Track</div>
    </div>
    <div class="cover-score-card amber">
      <div class="score-dim">GEO</div>
      <div class="score-val">6.0</div>
      <div class="score-status">Needs Work</div>
    </div>
    <div class="cover-score-card amber">
      <div class="score-dim">AEO</div>
      <div class="score-val">6.5</div>
      <div class="score-status">Needs Work</div>
    </div>
  </div>

  <div class="cover-footer">
    <div>Audit Date: October 2, 2026</div>
    <div style="margin-top: 4px;">Claude Skill and Plugin by Alex Labat</div>
  </div>
</div>

<div class="page-break"></div>

<!-- REPORT CONTENT -->
<div class="report-body">
  <div class="header-rule">
    <span class="header-domain">sudokuking.imperialtech.me</span>
    <span class="header-title">SEO / GEO / AEO Audit Report</span>
  </div>

  <h1>Executive Summary</h1>
  <div class="callout-box">
    <strong>Overview:</strong> Sudoku King (sudokuking.imperialtech.me) exhibits an exceptionally fast, cleanly architected Next.js foundation paired with exhaustive, mathematically sound Sudoku strategy tutorials. While technical crawlability, XML sitemaps, and core TTFB performance are strong (SEO: 7.5/10), the domain is currently held back by critical low-hanging technical flaws including duplicate brand suffix title tags and a Cyrillic character encoding defect on high-intent technique pages. From a Generative (GEO: 6.0/10) and Answer Engine (AEO: 6.5/10) perspective, the platform produces world-class instructional content that AI models want to cite, but currently lacks foundational E-E-A-T credentials, master author attribution, and structured FAQPage/HowTo schema to cement knowledge graph dominance.
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 15%;">Dimension</th>
        <th style="width: 15%;" class="center">Score</th>
        <th style="width: 18%;" class="center">Status</th>
        <th>Key Takeaway</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>SEO</strong></td>
        <td class="center" style="background:#FFFBEB; font-weight:bold; color:#D97706;">7.5 / 10</td>
        <td class="center"><span class="badge badge-warn">On Track</span></td>
        <td>High-speed Next.js SSR &amp; static build; held back by title template doubling &amp; Cyrillic character bug.</td>
      </tr>
      <tr>
        <td><strong>GEO</strong></td>
        <td class="center" style="background:#FFFBEB; font-weight:bold; color:#D97706;">6.0 / 10</td>
        <td class="center"><span class="badge badge-warn">Needs Work</span></td>
        <td>High factual density primed for AI citation, but completely lacking author bios, team page, and entity links.</td>
      </tr>
      <tr>
        <td><strong>AEO</strong></td>
        <td class="center" style="background:#FFFBEB; font-weight:bold; color:#D97706;">6.5 / 10</td>
        <td class="center"><span class="badge badge-warn">Needs Work</span></td>
        <td>Natural question headings and 40-60 word answer paragraphs; missing FAQPage &amp; HowTo schemas.</td>
      </tr>
      <tr style="background:#F1F5F9; font-weight:bold;">
        <td>Combined</td>
        <td class="center">20.0 / 30</td>
        <td class="center">Decent Foundation</td>
        <td>Substantial organic growth upside unlocked with targeted technical &amp; schema enrichment.</td>
      </tr>
    </tbody>
  </table>

  <h1>Pages Audited</h1>
  <p>The audit crawled and evaluated 7 core application and content URLs, in addition to crawl directives and XML index files:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 40%;">Page URL</th>
        <th style="width: 25%;">Page Type</th>
        <th>Audit Notes &amp; Observations</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>https://sudokuking.imperialtech.me/</td>
        <td><strong>Homepage / App</strong></td>
        <td>Instant TTFB; interactive canvas; missing above-the-fold &lt;h1&gt; tag.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/rules</td>
        <td><strong>Strategy Hub</strong></td>
        <td>Catalogs 15 master deduction methods; strong internal linking structure.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/rules/x-wing</td>
        <td><strong>Deduction Guide</strong></td>
        <td>Step-by-step logic diagrams; critical Cyrillic "Х" (U+0425) in title and headings.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/blogs</td>
        <td><strong>Blog Index</strong></td>
        <td>8 articles listed; duplicate title suffix bug; thin 19-char meta description.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/blogs/master-expert-sudoku-without-guessing</td>
        <td><strong>Long-Form Article</strong></td>
        <td>1,600+ words on Snyder notation; lacks named author bio and credentials.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/versus</td>
        <td><strong>Multiplayer Arena</strong></td>
        <td>Real-time WebSocket matchmaking mode; interactive duel lobby.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/contact</td>
        <td><strong>Support &amp; FAQ Hub</strong></td>
        <td>Direct email support, contact form, and 3 FAQs; missing FAQPage schema.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/robots.txt</td>
        <td><strong>Crawler Directives</strong></td>
        <td>Disallows /api/ and /admin/; correctly points to XML sitemap index.</td>
      </tr>
      <tr>
        <td>https://sudokuking.imperialtech.me/sitemap.xml</td>
        <td><strong>XML Sitemap</strong></td>
        <td>20+ indexable routes with proper Google Image sitemap namespace tags.</td>
      </tr>
    </tbody>
  </table>

  <h1>SEO Analysis (Score: 7.5 / 10 — On Track)</h1>
  <p>Sudoku King exhibits a robust Next.js technical infrastructure with pre-rendered pages, blazing time-to-first-byte (TTFB), and responsive layout execution. However, critical template bugs and character encoding defects impair organic indexing.</p>

  <h2>Technical On-Page Signals</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Title Tag Formatting</strong></td>
        <td>Homepage title is well-crafted (57 chars). However, /blogs, /contact, and blog articles suffer from a template duplication bug resulting in double suffixes (e.g., "Our Blog | Sudoku King | Sudoku King").</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>Cyrillic Character Defect</strong></td>
        <td>On /rules/x-wing, the letter "X" in "Х-Wing" is the Cyrillic glyph U+0425 rather than Latin "X" (U+0058). This breaks exact-match keyword matching for search queries and hurts authority.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>Heading Hierarchy</strong></td>
        <td>Inner guides use clean H1 and H2 tags. However, homepage lacks a prominent above-the-fold H1 tag because the Sudoku canvas grid takes immediate priority.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>URL Structure</strong></td>
        <td>Clean, descriptive, search-engine-friendly URLs throughout (/rules/[slug], /blogs/[slug]). No superfluous parameters or session IDs.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Canonical Tags</strong></td>
        <td>Proper self-referencing canonical tags are implemented consistently across all inspected routes.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Crawl Directives</strong></td>
        <td>Robots.txt is syntactically valid, cleanly disallowing /api/ and /admin/ endpoints while pointing directly to the XML sitemap.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>XML Sitemap &amp; Images</strong></td>
        <td>Sitemap.xml contains full index coverage for all 20+ routes and incorporates rich Google Image sitemap tags (&lt;image:loc&gt;) for technique diagrams.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
    </tbody>
  </table>

  <h2>Content Quality Signals</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Word Count &amp; Depth</strong></td>
        <td>Strategy guides and tactical articles easily surpass 1,500+ words of actionable deduction methodology, far exceeding standard casual gaming sites.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Meta Descriptions</strong></td>
        <td>Homepage meta description is strong (156 chars with compelling gameplay CTA). In contrast, /blogs has an extremely thin 19-character description: "follow for updates".</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>Readability &amp; Layout</strong></td>
        <td>High scannability with numbered deduction steps, visual board grids, bolded key notation, and bulleted candidate breakdowns.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Freshness Signals</strong></td>
        <td>Blog posts display published dates (e.g. March 12, 2026), but lack "Updated" date markers for ongoing algorithm revisions.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
    </tbody>
  </table>

  <h2>Structured Data Signals</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Schema Types Present</strong></td>
        <td>Valid JSON-LD WebSite and SoftwareApplication schemas are active on the application shell.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Breadcrumb Schema</strong></td>
        <td>Hierarchical BreadcrumbList schema is present on inner guides, assisting Google in rendering clean search result trails.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Open Graph / Social</strong></td>
        <td>og:title, og:description, and og:image tags are implemented across core marketing and guide routes.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
    </tbody>
  </table>

  <h1>GEO Analysis (Score: 6.0 / 10 — Needs Work)</h1>
  <p>Generative Engine Optimization (GEO) evaluates how effectively AI engines (Perplexity, ChatGPT Search, Gemini, Claude) synthesize, quote, and cite domain content. Sudoku King excels in factual logical density, but lacks verified author and brand entity authority.</p>

  <h2>E-E-A-T Assessment</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Author Identity &amp; Bios</strong></td>
        <td>All guides and blog articles are credited generically to "Sudoku King". There are no named authors, Grandmaster credentials, or biographical profiles.</td>
        <td class="center"><span class="badge badge-crit">Missing</span></td>
      </tr>
      <tr>
        <td><strong>About &amp; Team Page</strong></td>
        <td>There is no dedicated /about or /team page explaining who developed the puzzle generator, solver algorithms, or rating engine.</td>
        <td class="center"><span class="badge badge-crit">Missing</span></td>
      </tr>
      <tr>
        <td><strong>Social Proof &amp; Trust</strong></td>
        <td>The site lacks visible competitive puzzle certifications, player testimonials, or tournament player validations.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>Contact Transparency</strong></td>
        <td>Contact page clearly discloses a direct support email (support@imperialtech.me) alongside an interactive contact form.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
    </tbody>
  </table>

  <h2>Content for AI Synthesis</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Factual Density</strong></td>
        <td>Superb mathematical and logical density. AI search engines synthesize deductions like Snyder notation and X-Wing candidate eliminations effortlessly from these guides.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Clarity of Claims</strong></td>
        <td>Technique rules and solving principles are stated immediately at the beginning of each guide, offering prime material for AI extraction.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Authoritative Citations</strong></td>
        <td>Content relies solely on internal explanations without citing historical Sudoku journals, Nikoli publications, or mathematical papers.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>Entity Clarity</strong></td>
        <td>The brand name "Sudoku King" is reinforced consistently across headings and branding.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
    </tbody>
  </table>

  <h2>Technical GEO Signals</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Entity Graph &amp; sameAs</strong></td>
        <td>Organization schema does not include a "sameAs" array pointing to verified external knowledge graph entities or company directories.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>Social Profile Links</strong></td>
        <td>Footer social icons point to root domains (https://x.com, https://www.reddit.com) rather than dedicated brand profiles (e.g. x.com/SudokuKingApp).</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
      <tr>
        <td><strong>AI Bot Accessibility</strong></td>
        <td>Robots.txt contains no blocking directives for AI crawlers (GPTBot, PerplexityBot, ClaudeBot, Google-Extended), ensuring frictionless retrieval.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
    </tbody>
  </table>

  <h1>AEO Analysis (Score: 6.5 / 10 — Needs Work)</h1>
  <p>Answer Engine Optimization (AEO) assesses the site's capability to trigger Google Featured Snippets, People Also Ask accordions, and voice assistant responses.</p>

  <h2>Featured Snippet Eligibility</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Question Headings</strong></td>
        <td>Extensive use of natural search queries in H2 headings (e.g., "What is the X-Wing technique?", "How do you master expert Sudoku without guessing?").</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Direct Answer Paragraphs</strong></td>
        <td>Guides feature 40-60 word concise summary definitions immediately beneath question headings, perfectly matching snippet requirements.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Step-by-Step Lists</strong></td>
        <td>Numbered deduction sequences and elimination steps are formatted as structured HTML lists, primed for list snippet capture.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Comparison Tables</strong></td>
        <td>The site lacks a comparison table (e.g., Technique Difficulty vs. Candidates vs. Frequency), missing a prime opportunity for table snippets.</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
    </tbody>
  </table>

  <h2>Structured Answer Formats</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>FAQ Schema Markup</strong></td>
        <td>The /contact page contains 3 interactive FAQ items in HTML, but completely lacks FAQPage JSON-LD schema markup.</td>
        <td class="center"><span class="badge badge-crit">Missing</span></td>
      </tr>
      <tr>
        <td><strong>HowTo Schema Markup</strong></td>
        <td>All 15 strategy guides provide step-by-step instructions with visual board states, but none have HowTo JSON-LD schema.</td>
        <td class="center"><span class="badge badge-crit">Missing</span></td>
      </tr>
      <tr>
        <td><strong>Speakable Schema</strong></td>
        <td>No SpeakableSpecification schema is present to guide voice assistants (Google Assistant, Alexa) to preferred audio excerpts.</td>
        <td class="center"><span class="badge badge-crit">Missing</span></td>
      </tr>
    </tbody>
  </table>

  <h2>Voice Search Readiness</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Signal</th>
        <th>Finding &amp; Evidence</th>
        <th style="width: 18%;" class="center">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Conversational Phrasing</strong></td>
        <td>Explanations avoid dense academic jargon where possible, reading fluidly when verbalized by voice engines.</td>
        <td class="center"><span class="badge badge-good">Good</span></td>
      </tr>
      <tr>
        <td><strong>Long-Tail Q&amp;A Coverage</strong></td>
        <td>Strong coverage of "how" and "what" queries; lacks coverage of common "why" queries (e.g., "Why is guessing bad in Sudoku?").</td>
        <td class="center"><span class="badge badge-warn">Needs Attention</span></td>
      </tr>
    </tbody>
  </table>

  <h1>Priority Recommendations Matrix</h1>
  <p>Actionable roadmap prioritized by search impact and technical implementation effort:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 14%;" class="center">Priority</th>
        <th>Issue &amp; Recommended Action</th>
        <th style="width: 12%;" class="center">Dimension</th>
        <th style="width: 14%;" class="center">Effort</th>
        <th style="width: 12%;" class="center">Impact</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="center"><span class="badge badge-crit">Critical</span></td>
        <td><strong>Fix Cyrillic "Х" Character Bug in /rules/x-wing:</strong> Replace Cyrillic U+0425 with Latin "X" (U+0058) in metadata, headings, and URLs to ensure search ranking eligibility.</td>
        <td class="center"><strong>SEO</strong></td>
        <td class="center">Low (10 mins)</td>
        <td class="center" style="font-weight:bold; color:#16A34A;">High</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-crit">Critical</span></td>
        <td><strong>Fix Duplicate Brand Title Suffix:</strong> Update Next.js title template in layout.tsx so pages do not output "... | Sudoku King | Sudoku King".</td>
        <td class="center"><strong>SEO</strong></td>
        <td class="center">Low (15 mins)</td>
        <td class="center" style="font-weight:bold; color:#16A34A;">High</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-high">High</span></td>
        <td><strong>Implement FAQPage &amp; HowTo Schema:</strong> Add JSON-LD FAQPage markup to /contact and HowTo schema with image step sequences to all 15 strategy guides.</td>
        <td class="center"><strong>AEO</strong></td>
        <td class="center">Medium (2-3 hrs)</td>
        <td class="center" style="font-weight:bold; color:#16A34A;">High</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-high">High</span></td>
        <td><strong>Establish E-E-A-T Credibility &amp; Author Bios:</strong> Publish an /about page detailing algorithmic puzzle generation and assign named master author personas to guides.</td>
        <td class="center"><strong>GEO</strong></td>
        <td class="center">Medium (3-4 hrs)</td>
        <td class="center" style="font-weight:bold; color:#16A34A;">High</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-warn">Medium</span></td>
        <td><strong>Add sameAs Entity References &amp; Fix Social Links:</strong> Connect footer social icons to active brand channels and link them in Organization schema.</td>
        <td class="center"><strong>GEO / SEO</strong></td>
        <td class="center">Low (30 mins)</td>
        <td class="center" style="font-weight:bold; color:#D97706;">Medium</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-warn">Medium</span></td>
        <td><strong>Expand /blogs Meta Description:</strong> Replace thin 19-character description with a 155-character overview highlighting expert deduction tutorials.</td>
        <td class="center"><strong>SEO</strong></td>
        <td class="center">Low (5 mins)</td>
        <td class="center" style="font-weight:bold; color:#D97706;">Medium</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-warn">Medium</span></td>
        <td><strong>Add Semantic Above-the-Fold H1 on Homepage:</strong> Incorporate a clean, accessible &lt;h1&gt; tag (e.g., "Free Online Sudoku Puzzles &amp; Real-Time Multiplayer").</td>
        <td class="center"><strong>SEO</strong></td>
        <td class="center">Low (20 mins)</td>
        <td class="center" style="font-weight:bold; color:#D97706;">Medium</td>
      </tr>
      <tr>
        <td class="center"><span class="badge badge-quick">Quick Win</span></td>
        <td><strong>Deploy Strategy Technique Comparison Table:</strong> Create a responsive HTML comparison table on /rules to capture Google table snippets.</td>
        <td class="center"><strong>AEO / GEO</strong></td>
        <td class="center">Low (1 hr)</td>
        <td class="center" style="font-weight:bold; color:#D97706;">Medium</td>
      </tr>
    </tbody>
  </table>

  <h1>What's Working Well</h1>
  <p>Areas where Sudoku King is executing at an exceptional standard:</p>

  <table class="table-working">
    <thead>
      <tr>
        <th style="width: 35%;">Strength Area</th>
        <th>Evidence &amp; Search Advantage</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>High Technical Performance &amp; Low TTFB</strong></td>
        <td>Built on Next.js with static page generation and edge routing. Core Web Vitals and TTFB metrics provide an optimal foundation for mobile crawl budget.</td>
      </tr>
      <tr>
        <td><strong>Exceptional Content Depth &amp; Mathematical Rigor</strong></td>
        <td>15 fully cataloged deduction techniques spanning beginner single-candidate logic to expert XY-Wings and forcing chains. Word count per guide is deep and informative.</td>
      </tr>
      <tr>
        <td><strong>Snippet-Optimized Headings &amp; Direct Answers</strong></td>
        <td>Consistent use of natural conversational question headings accompanied by crisp 40-60 word summaries tailored for snippet algorithms.</td>
      </tr>
      <tr>
        <td><strong>Image Sitemap Implementation</strong></td>
        <td>Unlike standard sitemaps, sitemap.xml includes explicit &lt;image:image&gt; namespace tags, indexing custom Sudoku board diagram graphics in Google Images.</td>
      </tr>
      <tr>
        <td><strong>Frictionless AI Bot Access</strong></td>
        <td>Robots.txt imposes no defensive blocks against AI crawlers (GPTBot, PerplexityBot, ClaudeBot), allowing full content ingestion into generative knowledge bases.</td>
      </tr>
    </tbody>
  </table>

  <h1>Glossary &amp; Evaluation Methodology</h1>
  <p>Understanding the three interconnected pillars of modern search visibility:</p>
  <p><strong>Search Engine Optimization (SEO):</strong> The discipline of optimizing website architecture, on-page content, metadata, mobile performance, and backlink authority to maximize organic search rankings on traditional search engines such as Google and Bing.</p>
  <p><strong>Generative Engine Optimization (GEO):</strong> The strategy of structuring factual, high-density, authoritative content so AI-powered synthesis search engines (such as Perplexity AI, ChatGPT Search, Gemini, and Claude) cite, summarize, and attribute your domain in direct AI responses.</p>
  <p><strong>Answer Engine Optimization (AEO):</strong> The practice of formatting content and structured JSON-LD schemas (such as FAQPage, HowTo, and Speakable) so search engines and voice assistants (Google Assistant, Siri, Alexa) can parse and present immediate answers in Featured Snippets and People Also Ask modules.</p>

  <div class="footer-rule">
    <span>sudokuking.imperialtech.me &bull; SEO / GEO / AEO Audit</span>
    <span>Claude Skill and Plugin by Alex Labat</span>
  </div>
</div>

</body>
</html>`;

const tempHtmlPath = path.resolve(__dirname, 'temp_report.html');
const pdfFilename = 'seo-audit-sudokuking-imperialtech-me-2026-10-02.pdf';
const outPdfPath = path.resolve(__dirname, '..', pdfFilename);
const artifactDir = '/home/som2077/.gemini/antigravity-cli/brain/8df23409-6992-4cf1-99c1-b45f34dcd91d';

fs.writeFileSync(tempHtmlPath, htmlContent);
console.log('Temporary HTML report written.');

try {
  const chromeCmd = `google-chrome --headless=new --disable-gpu --no-sandbox --print-to-pdf="${outPdfPath}" --print-to-pdf-no-header file://${tempHtmlPath}`;
  execSync(chromeCmd);
  console.log(`Successfully generated PDF report at: ${outPdfPath}`);

  if (fs.existsSync(artifactDir)) {
    fs.copyFileSync(outPdfPath, path.join(artifactDir, pdfFilename));
    console.log(`Copied PDF report to artifact dir: ${artifactDir}`);
  }
} catch (e) {
  console.error('Error generating PDF with headless chrome:', e.message);
} finally {
  if (fs.existsSync(tempHtmlPath)) {
    fs.unlinkSync(tempHtmlPath);
  }
}
