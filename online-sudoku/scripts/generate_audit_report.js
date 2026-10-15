const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  Header,
  Footer,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  WidthType,
  ShadingType,
  VerticalAlign,
  PageNumber
} = require('docx');

// Design system constants
const COLOR_NAVY = '1B2A4A';
const COLOR_ACCENT_BLUE = '2563EB';
const COLOR_LIGHT_BLUE = 'EFF6FF';
const COLOR_LIGHT_BLUE_TEXT = '93C5FD';
const COLOR_GREEN = '16A34A';
const COLOR_AMBER = 'D97706';
const COLOR_ORANGE = 'EA580C';
const COLOR_RED = 'DC2626';
const COLOR_LIGHT_ROW = 'F8F9FA';
const COLOR_WHITE = 'FFFFFF';
const COLOR_BORDER = 'E2E8F0';
const COLOR_DARK_TEXT = '1E293B';
const COLOR_MUTED_TEXT = '64748B';
const COLOR_GREEN_BG = 'F0FDF4';

const CONTENT_WIDTH = 9360; // DXA (6.5 inches)

const noBorder = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF'
};

const thinBorder = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLOR_BORDER
};

const cellBorders = {
  top: thinBorder,
  bottom: thinBorder,
  left: thinBorder,
  right: thinBorder
};

function createCoverSection() {
  return {
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 }
      }
    },
    children: [
      // Top Spacer Table to simulate full navy block
      new Paragraph({
        spacing: { before: 1800 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: 'sudokuking.imperialtech.me',
            bold: true,
            size: 72, // 36pt
            font: 'Arial',
            color: COLOR_NAVY
          })
        ]
      }),
      new Paragraph({
        spacing: { before: 200, after: 150 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: 'SEO / GEO / AEO Audit Report',
            bold: true,
            size: 36, // 18pt
            font: 'Arial',
            color: COLOR_ACCENT_BLUE
          })
        ]
      }),
      new Paragraph({
        spacing: { before: 100, after: 800 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: 'FULL AUDIT  •  COMPREHENSIVE WEBSITE & SEARCH INTELLIGENCE',
            bold: true,
            size: 20, // 10pt
            font: 'Arial',
            color: COLOR_MUTED_TEXT
          })
        ]
      }),

      // Score 3-column table
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        borders: {
          top: noBorder,
          bottom: noBorder,
          left: noBorder,
          right: noBorder,
          insideHorizontal: noBorder,
          insideVertical: noBorder
        },
        rows: [
          new TableRow({
            children: [
              // SEO Cell (Score 7.5 -> Amber)
              new TableCell({
                width: { size: 3000, type: WidthType.DXA },
                shading: { fill: COLOR_AMBER, type: ShadingType.CLEAR },
                margins: { top: 400, bottom: 400, left: 200, right: 200 },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: 'SEO', bold: true, size: 22, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 100, after: 100 },
                    children: [
                      new TextRun({ text: '7.5', bold: true, size: 72, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: 'On Track', italics: true, size: 20, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  })
                ]
              }),
              // Spacer cell
              new TableCell({
                width: { size: 180, type: WidthType.DXA },
                children: [new Paragraph({})]
              }),
              // GEO Cell (Score 6.0 -> Amber)
              new TableCell({
                width: { size: 3000, type: WidthType.DXA },
                shading: { fill: COLOR_AMBER, type: ShadingType.CLEAR },
                margins: { top: 400, bottom: 400, left: 200, right: 200 },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: 'GEO', bold: true, size: 22, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 100, after: 100 },
                    children: [
                      new TextRun({ text: '6.0', bold: true, size: 72, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: 'Needs Work', italics: true, size: 20, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  })
                ]
              }),
              // Spacer cell
              new TableCell({
                width: { size: 180, type: WidthType.DXA },
                children: [new Paragraph({})]
              }),
              // AEO Cell (Score 6.5 -> Amber)
              new TableCell({
                width: { size: 3000, type: WidthType.DXA },
                shading: { fill: COLOR_AMBER, type: ShadingType.CLEAR },
                margins: { top: 400, bottom: 400, left: 200, right: 200 },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: 'AEO', bold: true, size: 22, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 100, after: 100 },
                    children: [
                      new TextRun({ text: '6.5', bold: true, size: 72, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: 'Needs Work', italics: true, size: 20, color: COLOR_WHITE, font: 'Arial' })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      }),

      // Bottom Spacer & Attribution
      new Paragraph({
        spacing: { before: 2400 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: 'Audit Date: October 2, 2026',
            size: 20,
            color: COLOR_MUTED_TEXT,
            font: 'Arial'
          })
        ]
      }),
      new Paragraph({
        spacing: { before: 100 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: 'Claude Skill and Plugin by Alex Labat',
            size: 18,
            color: COLOR_MUTED_TEXT,
            font: 'Arial'
          })
        ]
      })
    ]
  };
}

function createMainSection() {
  const header = new Header({
    children: [
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        borders: {
          top: noBorder,
          bottom: { style: BorderStyle.SINGLE, size: 8, color: COLOR_NAVY },
          left: noBorder,
          right: noBorder,
          insideHorizontal: noBorder,
          insideVertical: noBorder
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 4680, type: WidthType.DXA },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: 'sudokuking.imperialtech.me',
                        bold: true,
                        size: 18,
                        font: 'Arial',
                        color: COLOR_NAVY
                      })
                    ]
                  })
                ]
              }),
              new TableCell({
                width: { size: 4680, type: WidthType.DXA },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new TextRun({
                        text: 'SEO / GEO / AEO Audit Report',
                        bold: true,
                        size: 18,
                        font: 'Arial',
                        color: COLOR_ACCENT_BLUE
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    ]
  });

  const footer = new Footer({
    children: [
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 6, color: COLOR_BORDER },
          bottom: noBorder,
          left: noBorder,
          right: noBorder,
          insideHorizontal: noBorder,
          insideVertical: noBorder
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 6000, type: WidthType.DXA },
                children: [
                  new Paragraph({
                    spacing: { before: 100 },
                    children: [
                      new TextRun({
                        text: 'Claude Skill and Plugin by Alex Labat',
                        size: 18,
                        font: 'Arial',
                        color: COLOR_MUTED_TEXT
                      })
                    ]
                  })
                ]
              }),
              new TableCell({
                width: { size: 3360, type: WidthType.DXA },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    spacing: { before: 100 },
                    children: [
                      new TextRun({
                        text: 'Page ',
                        size: 18,
                        font: 'Arial',
                        color: COLOR_MUTED_TEXT
                      }),
                      new TextRun({
                        children: [PageNumber.CURRENT],
                        size: 18,
                        font: 'Arial',
                        color: COLOR_MUTED_TEXT
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    ]
  });

  const children = [];

  // Helper formatting functions
  function addH1(text) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 160 },
        children: [
          new TextRun({
            text,
            bold: true,
            size: 44, // 22pt
            font: 'Arial',
            color: COLOR_NAVY
          })
        ]
      })
    );
  }

  function addH2(text) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 120 },
        children: [
          new TextRun({
            text,
            bold: true,
            size: 32, // 16pt
            font: 'Arial',
            color: COLOR_ACCENT_BLUE
          })
        ]
      })
    );
  }

  function addP(text, isMuted = false) {
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        children: [
          new TextRun({
            text,
            size: 22, // 11pt
            font: 'Arial',
            color: isMuted ? COLOR_MUTED_TEXT : COLOR_DARK_TEXT
          })
        ]
      })
    );
  }

  function createStatusCell(status) {
    let fill = COLOR_AMBER;
    let label = status;
    if (status === 'Good' || status === 'Strong') fill = COLOR_GREEN;
    else if (status === 'Missing' || status === 'Critical') fill = COLOR_RED;
    else if (status === 'High') fill = COLOR_ORANGE;
    else if (status === 'Quick Win') fill = COLOR_GREEN;

    return new TableCell({
      shading: { fill, type: ShadingType.CLEAR },
      margins: { top: 100, bottom: 100, left: 140, right: 140 },
      verticalAlign: VerticalAlign.CENTER,
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: label,
              bold: true,
              size: 18,
              color: COLOR_WHITE,
              font: 'Arial'
            })
          ]
        })
      ]
    });
  }

  // 1. EXECUTIVE SUMMARY
  addH1('Executive Summary');

  // Light-blue box
  children.push(
    new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: COLOR_ACCENT_BLUE },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR_ACCENT_BLUE },
        left: { style: BorderStyle.SINGLE, size: 12, color: COLOR_ACCENT_BLUE },
        right: { style: BorderStyle.SINGLE, size: 6, color: COLOR_ACCENT_BLUE },
        insideHorizontal: noBorder,
        insideVertical: noBorder
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: COLOR_LIGHT_BLUE, type: ShadingType.CLEAR },
              margins: { top: 240, bottom: 240, left: 240, right: 240 },
              children: [
                new Paragraph({
                  spacing: { after: 120 },
                  children: [
                    new TextRun({
                      text: 'Sudoku King (sudokuking.imperialtech.me) exhibits an exceptionally fast, cleanly architected Next.js foundation paired with exhaustive, mathematically rigorous deduction strategy guides. While technical crawlability, XML sitemaps, and core TTFB performance are strong (SEO: 7.5/10), the domain is currently held back by critical low-hanging technical flaws including duplicate brand suffix title tags and a Cyrillic character encoding glitch on high-intent technique pages. From a Generative (GEO: 6.0/10) and Answer Engine (AEO: 6.5/10) perspective, the platform produces world-class instructional content that AI models want to cite, but currently lacks foundational E-E-A-T credentials, master author attribution, and structured FAQPage/HowTo schema to lock in top search real estate.',
                      size: 22,
                      font: 'Arial',
                      color: COLOR_DARK_TEXT
                    })
                  ]
                })
              ]
            })
          ]
        })
      ]
    })
  );

  children.push(new Paragraph({ spacing: { before: 200 } }));

  // Executive Scores Table
  children.push(
    new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      borders: cellBorders,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 1800, type: WidthType.DXA },
              shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
              margins: { top: 140, bottom: 140, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'Dimension', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              width: { size: 1400, type: WidthType.DXA },
              shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
              margins: { top: 140, bottom: 140, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Score', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              width: { size: 1800, type: WidthType.DXA },
              shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
              margins: { top: 140, bottom: 140, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Status', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              width: { size: 4360, type: WidthType.DXA },
              shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
              margins: { top: 140, bottom: 140, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'Key Takeaway', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            })
          ]
        }),
        // SEO Row
        new TableRow({
          children: [
            new TableCell({
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'SEO', bold: true, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              shading: { fill: COLOR_AMBER, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '7.5 / 10', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            }),
            createStatusCell('On Track'),
            new TableCell({
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'High-speed Next.js SSR & static build; held back by title template doubling & Cyrillic letter bug.', font: 'Arial', size: 20 })] })]
            })
          ]
        }),
        // GEO Row
        new TableRow({
          children: [
            new TableCell({
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'GEO', bold: true, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              shading: { fill: COLOR_AMBER, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '6.0 / 10', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            }),
            createStatusCell('Needs Work'),
            new TableCell({
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'High factual density primed for AI citation, but completely lacking author bios, team page, and entity links.', font: 'Arial', size: 20 })] })]
            })
          ]
        }),
        // AEO Row
        new TableRow({
          children: [
            new TableCell({
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'AEO', bold: true, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              shading: { fill: COLOR_AMBER, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '6.5 / 10', bold: true, color: COLOR_WHITE, font: 'Arial', size: 20 })] })]
            }),
            createStatusCell('Needs Work'),
            new TableCell({
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'Natural question headings and 40-60 word answer paragraphs; missing FAQPage & HowTo schemas.', font: 'Arial', size: 20 })] })]
            })
          ]
        }),
        // Combined Row
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'Combined', bold: true, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              shading: { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '20.0 / 30', bold: true, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              shading: { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Decent Foundation', bold: true, font: 'Arial', size: 20 })] })]
            }),
            new TableCell({
              shading: { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR },
              margins: { top: 120, bottom: 120, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: 'Substantial organic growth upside unlocked with targeted technical & schema enrichment.', font: 'Arial', size: 20 })] })]
            })
          ]
        })
      ]
    })
  );

  // 2. PAGES AUDITED
  addH1('Pages Audited');
  addP('The audit crawled and evaluated 7 core application and content URLs, in addition to crawl directives and XML index files:');

  const pagesData = [
    { url: 'https://sudokuking.imperialtech.me/', type: 'Homepage / Interactive App', notes: 'Instant TTFB; interactive canvas; missing above-the-fold <h1> tag.' },
    { url: 'https://sudokuking.imperialtech.me/rules', type: 'Strategy Hub / Technique Index', notes: 'Catalogs 15 master deduction methods; strong internal linking structure.' },
    { url: 'https://sudokuking.imperialtech.me/rules/x-wing', type: 'Deduction Guide', notes: 'Step-by-step logic diagrams; critical Cyrillic "Х" (U+0425) in title and headings.' },
    { url: 'https://sudokuking.imperialtech.me/blogs', type: 'Blog Index / Resource Hub', notes: '8 articles listed; duplicate title suffix bug; thin 19-char meta description.' },
    { url: 'https://sudokuking.imperialtech.me/blogs/master-expert-sudoku-without-guessing', type: 'Long-Form Article', notes: '1,600+ words on Snyder notation; lacks named author bio and credentials.' },
    { url: 'https://sudokuking.imperialtech.me/versus', type: '1v1 Multiplayer Arena', notes: 'Real-time WebSocket matchmaking mode; interactive duel lobby.' },
    { url: 'https://sudokuking.imperialtech.me/contact', type: 'Support & FAQ Hub', notes: 'Direct email support, contact form, and 3 FAQs; missing FAQPage schema.' },
    { url: 'https://sudokuking.imperialtech.me/robots.txt', type: 'Crawler Directives', notes: 'Disallows /api/ and /admin/; correctly points to XML sitemap index.' },
    { url: 'https://sudokuking.imperialtech.me/sitemap.xml', type: 'XML Sitemap', notes: '20+ indexable routes with proper Google Image sitemap namespace tags.' }
  ];

  const pageRows = [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3600, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ children: [new TextRun({ text: 'Page URL', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 2400, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ children: [new TextRun({ text: 'Page Type', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 3360, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ children: [new TextRun({ text: 'Audit Notes & Observations', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        })
      ]
    })
  ];

  pagesData.forEach((p, idx) => {
    pageRows.push(
      new TableRow({
        children: [
          new TableCell({
            shading: idx % 2 === 1 ? { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR } : undefined,
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: p.url, font: 'Arial', size: 16 })] })]
          }),
          new TableCell({
            shading: idx % 2 === 1 ? { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR } : undefined,
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: p.type, font: 'Arial', size: 16, bold: true })] })]
          }),
          new TableCell({
            shading: idx % 2 === 1 ? { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR } : undefined,
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: p.notes, font: 'Arial', size: 16 })] })]
          })
        ]
      })
    );
  });

  children.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: cellBorders, rows: pageRows }));

  // Helper for 3-column signal tables
  function createSignalTable(signals) {
    const rows = [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 2400, type: WidthType.DXA },
            shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: 'Signal', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
          }),
          new TableCell({
            width: { size: 5560, type: WidthType.DXA },
            shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: 'Finding & Evidence', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
          }),
          new TableCell({
            width: { size: 1400, type: WidthType.DXA },
            shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 140, right: 140 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Status', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
          })
        ]
      })
    ];

    signals.forEach((s, idx) => {
      rows.push(
        new TableRow({
          children: [
            new TableCell({
              shading: idx % 2 === 1 ? { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR } : undefined,
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: s.signal, bold: true, font: 'Arial', size: 18 })] })]
            }),
            new TableCell({
              shading: idx % 2 === 1 ? { fill: COLOR_LIGHT_ROW, type: ShadingType.CLEAR } : undefined,
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: s.finding, font: 'Arial', size: 18 })] })]
            }),
            createStatusCell(s.status)
          ]
        })
      );
    });

    return new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: cellBorders, rows });
  }

  // 3. SEO ANALYSIS
  addH1('SEO Analysis (Score: 7.5 / 10 — On Track)');
  addP('Sudoku King exhibits a robust Next.js technical infrastructure with pre-rendered pages, blazing time-to-first-byte (TTFB), and responsive layout execution. However, critical template bugs and character encoding defects impair organic indexing.');

  addH2('Technical On-Page Signals');
  children.push(createSignalTable([
    {
      signal: 'Title Tag Formatting',
      finding: 'The homepage title is well-crafted (57 chars). However, /blogs, /contact, and blog articles suffer from a template duplication bug resulting in double suffixes (e.g., "Our Blog | Sudoku King | Sudoku King").',
      status: 'Needs Attention'
    },
    {
      signal: 'Cyrillic Character Defect',
      finding: 'On /rules/x-wing, the letter "X" in "Х-Wing" is the Cyrillic glyph U+0425 rather than the Latin "X" (U+0058). This breaks exact-match keyword matching for search queries and hurts authority.',
      status: 'Needs Attention'
    },
    {
      signal: 'Heading Hierarchy',
      finding: 'Inner guides use clean H1 and H2 tags. However, the homepage lacks a prominent above-the-fold H1 tag because the Sudoku canvas grid takes immediate priority.',
      status: 'Needs Attention'
    },
    {
      signal: 'URL Structure',
      finding: 'Clean, descriptive, search-engine-friendly URLs throughout (/rules/[slug], /blogs/[slug]). No superfluous parameters or session IDs.',
      status: 'Good'
    },
    {
      signal: 'Canonical Tags',
      finding: 'Proper self-referencing <link rel="canonical"> tags are implemented consistently across all inspected routes.',
      status: 'Good'
    },
    {
      signal: 'Crawl Directives',
      finding: 'Robots.txt is syntactically valid, cleanly disallowing /api/ and /admin/ endpoints while pointing directly to the XML sitemap.',
      status: 'Good'
    },
    {
      signal: 'XML Sitemap & Images',
      finding: 'Sitemap.xml contains full index coverage for all 20+ routes and incorporates rich Google Image sitemap tags (<image:loc>) for technique diagrams.',
      status: 'Good'
    }
  ]));

  addH2('Content Quality Signals');
  children.push(createSignalTable([
    {
      signal: 'Word Count & Depth',
      finding: 'Strategy guides and tactical articles easily surpass 1,500+ words of actionable deduction methodology, far exceeding standard casual gaming sites.',
      status: 'Good'
    },
    {
      signal: 'Meta Descriptions',
      finding: 'Homepage meta description is strong (156 chars with compelling gameplay CTA). In contrast, /blogs has an extremely thin 19-character description: "follow for updates".',
      status: 'Needs Attention'
    },
    {
      signal: 'Readability & Layout',
      finding: 'High scannability with numbered deduction steps, visual board grids, bolded key notation, and bulleted candidate breakdowns.',
      status: 'Good'
    },
    {
      signal: 'Freshness Signals',
      finding: 'Blog posts display published dates (e.g. March 12, 2026), but lack "Updated" date markers for ongoing algorithm revisions.',
      status: 'Needs Attention'
    }
  ]));

  addH2('Structured Data Signals');
  children.push(createSignalTable([
    {
      signal: 'Schema Types Present',
      finding: 'Valid JSON-LD WebSite and SoftwareApplication schemas are active on the application shell.',
      status: 'Good'
    },
    {
      signal: 'Breadcrumb Schema',
      finding: 'Hierarchical BreadcrumbList schema is present on inner guides, assisting Google in rendering clean search result trails.',
      status: 'Good'
    },
    {
      signal: 'Open Graph / Social',
      finding: 'og:title, og:description, and og:image tags are implemented across core marketing and guide routes.',
      status: 'Good'
    }
  ]));

  // 4. GEO ANALYSIS
  addH1('GEO Analysis (Score: 6.0 / 10 — Needs Work)');
  addP('Generative Engine Optimization (GEO) evaluates how effectively AI engines (Perplexity, ChatGPT Search, Gemini, Claude) synthesize, quote, and cite domain content. Sudoku King excels in factual logical density, but lacks verified author and brand entity authority.');

  addH2('E-E-A-T Assessment');
  children.push(createSignalTable([
    {
      signal: 'Author Identity & Bios',
      finding: 'All guides and blog articles are credited generically to "Sudoku King". There are no named authors, Grandmaster credentials, or biographical profiles.',
      status: 'Missing'
    },
    {
      signal: 'About & Team Page',
      finding: 'There is no dedicated /about or /team page explaining who developed the puzzle generator, solver algorithms, or rating engine.',
      status: 'Missing'
    },
    {
      signal: 'Social Proof & Verification',
      finding: 'The site lacks visible competitive puzzle certifications, player testimonials, or tournament player validations.',
      status: 'Needs Attention'
    },
    {
      signal: 'Contact Transparency',
      finding: 'Contact page clearly discloses a direct support email (support@imperialtech.me) alongside an interactive contact form.',
      status: 'Good'
    }
  ]));

  addH2('Content for AI Synthesis');
  children.push(createSignalTable([
    {
      signal: 'Factual Density',
      finding: 'Superb mathematical and logical density. AI search engines synthesize deductions like Snyder notation and X-Wing candidate eliminations effortlessly from these guides.',
      status: 'Good'
    },
    {
      signal: 'Clarity of Claims',
      finding: 'Technique rules and solving principles are stated immediately at the beginning of each guide, offering prime material for AI extraction.',
      status: 'Good'
    },
    {
      signal: 'Authoritative Citations',
      finding: 'Content relies solely on internal explanations without citing historical Sudoku journals, Nikoli publications, or mathematical papers.',
      status: 'Needs Attention'
    },
    {
      signal: 'Entity Clarity',
      finding: 'The brand name "Sudoku King" is reinforced consistently across headings and branding.',
      status: 'Good'
    }
  ]));

  addH2('Technical GEO Signals');
  children.push(createSignalTable([
    {
      signal: 'Entity Graph & sameAs',
      finding: 'Organization schema does not include a "sameAs" array pointing to verified external knowledge graph entities or company directories.',
      status: 'Needs Attention'
    },
    {
      signal: 'Social Profile Links',
      finding: 'Footer social icons point to root domains (https://x.com, https://www.reddit.com) rather than dedicated brand profiles (e.g. x.com/SudokuKingApp).',
      status: 'Needs Attention'
    },
    {
      signal: 'AI Bot Accessibility',
      finding: 'Robots.txt contains no blocking directives for AI crawlers (GPTBot, PerplexityBot, ClaudeBot, Google-Extended), ensuring frictionless retrieval.',
      status: 'Good'
    }
  ]));

  // 5. AEO ANALYSIS
  addH1('AEO Analysis (Score: 6.5 / 10 — Needs Work)');
  addP('Answer Engine Optimization (AEO) assesses the site\'s capability to trigger Google Featured Snippets, People Also Ask accordions, and voice assistant responses.');

  addH2('Featured Snippet Eligibility');
  children.push(createSignalTable([
    {
      signal: 'Question-Phrased Headings',
      finding: 'Extensive use of natural search queries in H2 headings (e.g., "What is the X-Wing technique?", "How do you master expert Sudoku without guessing?").',
      status: 'Good'
    },
    {
      signal: 'Direct Answer Paragraphs',
      finding: 'Guides feature 40-60 word concise summary definitions immediately beneath question headings, perfectly matching snippet requirements.',
      status: 'Good'
    },
    {
      signal: 'Step-by-Step Lists',
      finding: 'Numbered deduction sequences and elimination steps are formatted as structured HTML lists, primed for list snippet capture.',
      status: 'Good'
    },
    {
      signal: 'Comparison Tables',
      finding: 'The site lacks a comparison table (e.g., Technique Difficulty vs. Candidates vs. Frequency), missing a prime opportunity for table snippets.',
      status: 'Needs Attention'
    }
  ]));

  addH2('Structured Answer Formats');
  children.push(createSignalTable([
    {
      signal: 'FAQ Schema Markup',
      finding: 'The /contact page contains 3 interactive FAQ items in HTML, but completely lacks FAQPage JSON-LD schema markup.',
      status: 'Missing'
    },
    {
      signal: 'HowTo Schema Markup',
      finding: 'All 15 strategy guides provide step-by-step instructions with visual board states, but none have HowTo JSON-LD schema.',
      status: 'Missing'
    },
    {
      signal: 'Speakable Schema',
      finding: 'No SpeakableSpecification schema is present to guide voice assistants (Google Assistant, Alexa) to preferred audio excerpts.',
      status: 'Missing'
    }
  ]));

  addH2('Voice Search Readiness');
  children.push(createSignalTable([
    {
      signal: 'Conversational Phrasing',
      finding: 'Explanations avoid dense academic jargon where possible, reading fluidly when verbalized by voice engines.',
      status: 'Good'
    },
    {
      signal: 'Long-Tail Q&A Coverage',
      finding: 'Strong coverage of "how" and "what" queries; lacks coverage of common "why" queries (e.g., "Why is guessing bad in Sudoku?").',
      status: 'Needs Attention'
    }
  ]));

  // 6. PRIORITY RECOMMENDATIONS MATRIX
  addH1('Priority Recommendations Matrix');
  addP('Actionable roadmap prioritized by search impact and technical implementation effort:');

  const recData = [
    {
      priority: 'Critical',
      issue: 'Fix Cyrillic "Х" Character Bug in /rules/x-wing: Replace Cyrillic U+0425 with Latin "X" (U+0058) in metadata, headings, and URLs to ensure search ranking eligibility.',
      dimension: 'SEO',
      effort: 'Low (10 mins)',
      impact: 'High'
    },
    {
      priority: 'Critical',
      issue: 'Fix Duplicate Brand Title Suffix: Update Next.js title template in layout.tsx so pages do not output "... | Sudoku King | Sudoku King".',
      dimension: 'SEO',
      effort: 'Low (15 mins)',
      impact: 'High'
    },
    {
      priority: 'High',
      issue: 'Implement FAQPage & HowTo Schema: Add JSON-LD FAQPage markup to /contact and HowTo schema with image step sequences to all 15 strategy guides.',
      dimension: 'AEO',
      effort: 'Medium (2-3 hrs)',
      impact: 'High'
    },
    {
      priority: 'High',
      issue: 'Establish E-E-A-T Credibility & Author Bios: Publish an /about page detailing algorithmic puzzle generation and assign named master author personas to guides.',
      dimension: 'GEO',
      effort: 'Medium (3-4 hrs)',
      impact: 'High'
    },
    {
      priority: 'Medium',
      issue: 'Add sameAs Entity References & Fix Social Links: Connect footer social icons to active brand channels and link them in Organization schema.',
      dimension: 'GEO / SEO',
      effort: 'Low (30 mins)',
      impact: 'Medium'
    },
    {
      priority: 'Medium',
      issue: 'Expand /blogs Meta Description: Replace thin 19-character description with a 155-character overview highlighting expert deduction tutorials.',
      dimension: 'SEO',
      effort: 'Low (5 mins)',
      impact: 'Medium'
    },
    {
      priority: 'Medium',
      issue: 'Add Semantic Above-the-Fold H1 on Homepage: Incorporate a clean, accessible <h1> tag (e.g., "Free Online Sudoku Puzzles & Real-Time Multiplayer").',
      dimension: 'SEO',
      effort: 'Low (20 mins)',
      impact: 'Medium'
    },
    {
      priority: 'Quick Win',
      issue: 'Deploy Strategy Technique Comparison Table: Create a responsive HTML comparison table on /rules to capture Google table snippets.',
      dimension: 'AEO / GEO',
      effort: 'Low (1 hr)',
      impact: 'Medium'
    }
  ];

  const recRows = [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 1600, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Priority', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 4160, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ children: [new TextRun({ text: 'Issue & Recommended Action', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 1200, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Dimension', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 1200, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Effort', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 1200, type: WidthType.DXA },
          shading: { fill: COLOR_NAVY, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Impact', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        })
      ]
    })
  ];

  recData.forEach(r => {
    recRows.push(
      new TableRow({
        children: [
          createStatusCell(r.priority),
          new TableCell({
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: r.issue, font: 'Arial', size: 17 })] })]
          }),
          new TableCell({
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: r.dimension, bold: true, font: 'Arial', size: 17 })] })]
          }),
          new TableCell({
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: r.effort, font: 'Arial', size: 17 })] })]
          }),
          new TableCell({
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: r.impact, bold: true, font: 'Arial', size: 17, color: r.impact === 'High' ? COLOR_GREEN : COLOR_AMBER })] })]
          })
        ]
      })
    );
  });

  children.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: cellBorders, rows: recRows }));

  // 7. WHAT'S WORKING WELL
  addH1("What's Working Well");
  addP('Areas where Sudoku King is executing at a high standard:');

  const strengths = [
    {
      strength: 'High Technical Performance & Low TTFB',
      evidence: 'Built on Next.js with static page generation and edge routing. Core Web Vitals and TTFB metrics provide an optimal foundation for mobile crawl budget.'
    },
    {
      strength: 'Exceptional Content Depth & Mathematical Rigor',
      evidence: '15 fully cataloged deduction techniques spanning beginner single-candidate logic to expert XY-Wings and forcing chains. Word count per guide is deep and informative.'
    },
    {
      strength: 'Snippet-Optimized Headings & Direct Answers',
      evidence: 'Consistent use of natural conversational question headings accompanied by crisp 40-60 word summaries tailored for snippet algorithms.'
    },
    {
      strength: 'Image Sitemap Implementation',
      evidence: 'Unlike standard sitemaps, sitemap.xml includes explicit <image:image> namespace tags, indexing custom Sudoku board diagram graphics in Google Images.'
    },
    {
      strength: 'Frictionless AI Bot Access',
      evidence: 'Robots.txt imposes no defensive blocks against AI crawlers (GPTBot, PerplexityBot, ClaudeBot), allowing full content ingestion into generative knowledge bases.'
    }
  ];

  const strengthRows = [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 3200, type: WidthType.DXA },
          shading: { fill: COLOR_GREEN, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ children: [new TextRun({ text: 'Strength Area', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        }),
        new TableCell({
          width: { size: 6160, type: WidthType.DXA },
          shading: { fill: COLOR_GREEN, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ children: [new TextRun({ text: 'Evidence & Search Advantage', bold: true, color: COLOR_WHITE, font: 'Arial', size: 18 })] })]
        })
      ]
    })
  ];

  strengths.forEach((st, idx) => {
    strengthRows.push(
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: COLOR_GREEN_BG, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: st.strength, bold: true, font: 'Arial', size: 17, color: COLOR_DARK_TEXT })] })]
          }),
          new TableCell({
            shading: { fill: COLOR_GREEN_BG, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: st.evidence, font: 'Arial', size: 17, color: COLOR_DARK_TEXT })] })]
          })
        ]
      })
    );
  });

  children.push(new Table({ width: { size: CONTENT_WIDTH, type: WidthType.DXA }, borders: cellBorders, rows: strengthRows }));

  // 8. GLOSSARY
  addH1('Glossary & Evaluation Methodology');
  addP('Understanding the three interconnected pillars of modern search visibility:');

  const glossaryItems = [
    {
      term: 'Search Engine Optimization (SEO)',
      def: 'The discipline of optimizing website architecture, on-page content, metadata, mobile performance, and backlink authority to maximize organic search rankings on traditional search engines such as Google and Bing.'
    },
    {
      term: 'Generative Engine Optimization (GEO)',
      def: 'The strategy of structuring factual, high-density, authoritative content so AI-powered synthesis search engines (such as Perplexity AI, ChatGPT Search, Gemini, and Claude) cite, summarize, and attribute your domain in direct AI responses.'
    },
    {
      term: 'Answer Engine Optimization (AEO)',
      def: 'The practice of formatting content and structured JSON-LD schemas (such as FAQPage, HowTo, and Speakable) so search engines and voice assistants (Google Assistant, Siri, Alexa) can parse and present immediate answers in Featured Snippets and People Also Ask modules.'
    }
  ];

  glossaryItems.forEach(g => {
    children.push(
      new Paragraph({
        spacing: { before: 180, after: 60 },
        children: [
          new TextRun({ text: g.term + ': ', bold: true, size: 22, font: 'Arial', color: COLOR_NAVY }),
          new TextRun({ text: g.def, size: 22, font: 'Arial', color: COLOR_DARK_TEXT })
        ]
      })
    );
  });

  return {
    headers: { default: header },
    footers: { default: footer },
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 }
      }
    },
    children
  };
}

async function main() {
  const doc = new Document({
    sections: [
      createCoverSection(),
      createMainSection()
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const docxFilename = 'seo-audit-sudokuking-imperialtech-me-2026-10-02.docx';
  const outPath = path.resolve(__dirname, '..', docxFilename);
  fs.writeFileSync(outPath, buffer);
  console.log(`Successfully generated DOCX report at: ${outPath}`);

  // Also copy to artifact directory if available
  const artifactDir = '/home/som2077/.gemini/antigravity-cli/brain/8df23409-6992-4cf1-99c1-b45f34dcd91d';
  if (fs.existsSync(artifactDir)) {
    fs.writeFileSync(path.join(artifactDir, docxFilename), buffer);
    console.log(`Copied DOCX report to artifact dir: ${artifactDir}`);
  }
}

main().catch(err => {
  console.error('Error generating audit report:', err);
  process.exit(1);
});
