// docx helpers for your-resume-cl-creator
// Encodes the format rules structurally so callers only need to supply content.
// Needs the `docx` npm package; see "Using the script" in SKILL.md if it isn't installed.
//
// This module is fully anonymous/generic: it has NO hardcoded name, contact info,
// or personal defaults for ANY user. Every identity field (name, phone, email,
// linkedin, website, github) is a REQUIRED argument -- the caller must supply the
// real person's details every time. This is intentional: it stops the skill from
// silently reusing a previous user's identity in someone else's resume/cover letter.

const {
  Document, Packer, Paragraph, TextRun, ExternalHyperlink,
  AlignmentType, BorderStyle,
} = require("docx");

const NAME_SIZE = 32;
const HEAD_SIZE = 20;
const SUB_SIZE = 18;
const BODY_SIZE = 18;
const CL_SIZE = 21;

// One default font for both documents, so layout does not depend on the viewer's app default.
const DOC_STYLES = { default: { document: { run: { font: "Times New Roman" } } } };

// STRICT RESUME FORMAT (2026-12-07, locked -- see SKILL.md's "STRICT RESUME FORMAT"
// section for the full story): resumes built by this skill use inline entry lines,
// not a right-aligned tab-stop date/location column. The page width/margin constants
// below are kept only because buildResume()'s page setup still needs them.
const RESUME_PAGE_WIDTH = 12240; // Letter width, twips (8.5in)
const RESUME_MARGIN = 620;       // matches the page.margin values in buildResume() below

// FORMAT FIX (2026-09-30, user request): cover letter dates must render as
// "DD Month YYYY" (e.g. "05 October 2026"), day zero-padded to 2 digits --
// never "YYYY-MM-DD" or "Month DD, YYYY". Callers pass whatever date
// representation they have (a JS Date, or a string in most common forms) and
// this normalizes it structurally, so the date format is never a call-site
// mistake. If the input can't be parsed as a date at all, it's returned
// unchanged rather than thrown away -- better to show the caller's original
// text than silently produce "Invalid Date".
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatDateDDMonthYYYY(input) {
  let year, month, day;
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    // Parse "YYYY-MM-DD" manually rather than via `new Date(str)`: that constructor
    // treats a bare ISO date as UTC midnight, and .getDate()/.getMonth() below read
    // it back in the LOCAL timezone -- in any timezone behind UTC that silently
    // shifts the displayed day backward by one. Manual parsing sidesteps the bug.
    const [y, m, dNum] = input.trim().split("-").map(Number);
    year = y; month = m - 1; day = dNum;
  } else {
    const d = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(d.getTime())) return input; // unparseable -- pass through as-is
    year = d.getFullYear(); month = d.getMonth(); day = d.getDate();
  }
  return `${String(day).padStart(2, "0")} ${MONTH_NAMES[month]} ${year}`;
}

function hyperlink(text, url, size = BODY_SIZE) {
  return new ExternalHyperlink({
    link: url,
    children: [new TextRun({ text, style: "Hyperlink", color: "1155CC", underline: {}, size })],
  });
}

// STRICT RESUME FORMAT: section headings are bold PLAIN BLACK text with a plain
// black/gray rule beneath -- never a color. A real user rejected a colored-heading
// rebuild outright ("DO NOT color the headings, STRICTLY NO") even though the color
// was a reasonable-seeming match to their reference sample; the lesson generalizes --
// never add an embellishment (color, in this case) that a locked reference doesn't
// show. Don't reintroduce a `color` on the heading TextRun or a non-black border.
function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
    children: [new TextRun({ text, bold: true, size: HEAD_SIZE })],
  });
}

// A plain thin rule under the header's contact line, per STRICT RESUME FORMAT --
// gray/black only, never an accent color.
function topRule() {
  return new Paragraph({
    spacing: { after: 160 },
    border: { bottom: { color: "999999", space: 1, style: BorderStyle.SINGLE, size: 4 } },
  });
}

// STRICT RESUME FORMAT: entry lines are inline text -- "<left> | <right>" on one
// line -- never a right-aligned tab-stop column. This replaced an earlier
// right-tab-stop implementation (jobHeader/subHeader) when a user supplied a
// locked reference resume that used inline dates; keep passing (left, right) in
// whichever order a given section already uses (e.g. "Title, Dates" for
// Experience) -- only the rendering mechanism changed, not field order.
function entryTitle(left, right) {
  return entryTitleSingle(`${left} | ${right}`);
}

// Same bold inline-entry line as entryTitle(), but for a single already-assembled
// string (e.g. Projects' "name | stack | dates", built by the caller since the
// stack/dates segments are each optional).
function entryTitleSingle(text) {
  return new Paragraph({
    spacing: { before: 120, after: 20 },
    children: [new TextRun({ text, bold: true, size: SUB_SIZE })],
  });
}

function entryOrg(left, right) {
  return new Paragraph({
    spacing: { after: 40 },
    children: [new TextRun({ text: `${left} | ${right}`, italics: true, size: BODY_SIZE })],
  });
}

// FORMAT FIX (2026-09-30, user request): bullet points must sit flush against
// the left margin, with no indent on the bullet itself and no hanging indent
// on wrapped lines. docx's built-in `bullet: { level: 0 }` list numbering
// looks like a tab -- it pulls in Word's default list-style indent (and a
// genuine tab character between the bullet glyph and the text) that doesn't
// track this resume's tight custom margins the way jobHeader()/subHeader()'s
// explicit RESUME_RIGHT_TAB does. Building the bullet as a literal "•" plus a
// plain space inside one TextRun, with indent explicitly zeroed, sidesteps
// Word's list-numbering indent entirely -- the glyph and every wrapped line
// land at the same left position as every other paragraph in the document.
function bullet(text) {
  return new Paragraph({
    spacing: { after: 40 },
    indent: { left: 0, hanging: 0 },
    children: [new TextRun({ text: `• ${text}`, size: BODY_SIZE })],
  });
}

function skillLine(label, value) {
  return new Paragraph({
    spacing: { after: 30 },
    children: [
      new TextRun({ text: `${label}: `, bold: true, size: BODY_SIZE }),
      new TextRun({ text: value, size: BODY_SIZE }),
    ],
  });
}

// STRICT RESUME FORMAT: publications are plain bulleted text -- no bolded author
// name. An earlier version of this skill bolded the applicant's own name within
// each citation (a common academic-CV convention), but the locked reference
// format this skill now follows doesn't visually distinguish the applicant
// inside a citation at all -- every citation renders at the same plain weight.
// Citations are still expected to be pre-ordered by the caller (own thesis/
// solo/lead-author work first, large team bylines last -- see SKILL.md); this
// just renders each one as a plain bullet. If a citation string still carries
// "**...**" markdown-bold markers from an older source, strip them rather than
// rendering the literal asterisks.
function stripBoldMarkup(text) {
  return text.replace(/\*\*(.+?)\*\*/g, "$1");
}

function publicationBullet(text) {
  return bullet(stripBoldMarkup(text));
}

function requireField(obj, field, fnName) {
  if (!obj[field] || (typeof obj[field] === "string" && !obj[field].trim())) {
    throw new Error(
      `${fnName}: \`${field}\` is required. This module never defaults to a previous user's identity -- ` +
      `supply this specific applicant's real ${field} (use a bracketed placeholder like "[Your ${field}]" only if the real value is genuinely unknown yet; link fields -- linkedin/github/website -- must always be real https:// URLs).`
    );
  }
}

// Header links must be full URLs -- a bare "linkedin.com/in/x" becomes a broken
// relative link in Word, so fail before the file is written.
function requireUrls(obj, fields, fnName) {
  for (const field of fields) {
    if (!/^https?:\/\/\S+$/i.test(String(obj[field]).trim())) {
      throw new Error(
        `${fnName}: \`${field}\` must be a full URL starting with http:// or https:// (got ${JSON.stringify(obj[field])}).`
      );
    }
  }
}

/**
 * buildResume({
 *   filename,
 *   name, phone, email, linkedin, github, website,   // ALL REQUIRED -- this applicant's real identity/contact info
 *   summary,                              // REQUIRED: 2-3 sentence string, tailored per role
 *   education: [{ school, location, line, dates }],
 *   experience: [{ title, dates, org, location, bullets: [] }],
 *   experienceSectionTitle,               // optional override, e.g. "Relevant Experience — <domain>"
 *   projects: { sectionTitle, items: [{ name, stack, dates, bullets: [] }] },
 *                                          // `stack` and `dates` are optional -- each item renders
 *                                          // as one inline bold "name | stack | dates" line (STRICT
 *                                          // RESUME FORMAT), followed by its bullets.
 *   skills: [{ label, value }],
 *   publications: [],                     // optional -- omit or [] if not used. Plain citation
 *                                          // strings, rendered as plain bulleted text (no bolding --
 *                                          // STRICT RESUME FORMAT). Order them with the applicant's
 *                                          // own thesis/dissertation and solo/lead-author work first,
 *                                          // large multi-author team publications last -- see SKILL.md.
 *   extraSections: [{ title, items: [] }] // optional -- any other optional section
 * })
 */
function buildResume({
  filename, name, phone, email, linkedin, github, website,
  summary, education, experience, experienceSectionTitle,
  projects, skills, publications = [], extraSections = [],
}) {
  const identity = { name, phone, email, linkedin, github, website };
  for (const field of Object.keys(identity)) requireField(identity, field, "buildResume");
  requireUrls(identity, ["linkedin", "github", "website"], "buildResume");
  requireField({ summary }, "summary", "buildResume");

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [new TextRun({ text: name, bold: true, size: NAME_SIZE })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({ text: `${phone} | ${email} | `, size: BODY_SIZE }),
        hyperlink("LinkedIn", linkedin),
        new TextRun({ text: " | ", size: BODY_SIZE }),
        hyperlink("GitHub", github),
        new TextRun({ text: " | ", size: BODY_SIZE }),
        hyperlink("Personal Website", website),
      ],
    }),
    topRule(),
    new Paragraph({
      spacing: { after: 160 },
      children: [new TextRun({ text: summary, size: BODY_SIZE, italics: true })],
    }),
    sectionHeading("Education"),
  ];

  for (const e of education) {
    children.push(entryTitle(e.school, e.location));
    children.push(entryOrg(e.line, e.dates));
  }

  children.push(sectionHeading(experienceSectionTitle || "Experience"));
  for (const job of experience) {
    children.push(entryTitle(job.title, job.dates));
    children.push(entryOrg(job.org, job.location));
    for (const b of job.bullets) children.push(bullet(b));
  }

  children.push(sectionHeading(projects.sectionTitle || "Projects"));
  for (const p of projects.items) {
    const head = p.stack ? `${p.name} | ${p.stack}` : p.name;
    children.push(entryTitleSingle(p.dates ? `${head} | ${p.dates}` : head));
    for (const b of p.bullets || []) children.push(bullet(b));
  }

  children.push(sectionHeading("Technical Skills"));
  for (const s of skills) children.push(skillLine(s.label, s.value));

  if (publications.length) {
    children.push(sectionHeading("Selected Publications"));
    // Lead with the applicant's own thesis/dissertation (if listed) and solo or
    // lead-author work, and put large multi-author team publications last -- see
    // the "Ordering" note on publications in SKILL.md for why. Callers are expected
    // to already pass `publications` in this order; this just renders each one as
    // a plain bullet (no bolding -- STRICT RESUME FORMAT).
    for (const p of publications) children.push(publicationBullet(p));
  }

  for (const section of extraSections) {
    children.push(sectionHeading(section.title));
    for (const item of section.items) children.push(bullet(item));
  }

  const doc = new Document({
    styles: DOC_STYLES,
    sections: [
      {
        properties: {
          page: {
            size: { width: RESUME_PAGE_WIDTH, height: 15840 },
            margin: { top: RESUME_MARGIN, bottom: RESUME_MARGIN, left: RESUME_MARGIN, right: RESUME_MARGIN },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc).then((buf) => {
    require("fs").writeFileSync(filename, buf);
    console.log("written:", filename);
  });
}

// FORMAT FIX (2026-09-30, user request): the cover letter's body paragraphs
// (the 4 intro/expertise/application/closing paragraphs) must be fully
// justified -- flush on both the left and right margins, matching a
// traditionally typeset formal letter -- not left-aligned with a ragged
// right edge. `alignment` here is a Paragraph-level property (docx requires
// it on the Paragraph itself, not the TextRun), separate from `runOpts`
// which still flows into the TextRun for things like bold/italic.
function clPara(text, { alignment, ...runOpts } = {}) {
  return new Paragraph({
    spacing: { after: 200, line: 300 },
    ...(alignment ? { alignment } : {}),
    children: [new TextRun({ text, size: CL_SIZE, ...runOpts })],
  });
}

/**
 * buildCoverLetter({
 *   filename,
 *   name, phone, email, linkedin, github, website,   // ALL REQUIRED -- this applicant's real identity/contact info
 *   // CHANGED 2026-09-20 (user request): GitHub is now included in the cover letter header,
 *   // matching the resume's header. Previously GitHub was resume-only "by design" -- that
 *   // exclusion is retired; every identity link that appears on the resume now also appears
 *   // on the cover letter. Do not silently drop GitHub from the header again.
 *   date,
 *   companyLines: ["Hiring Team", "Company Name", "Street", "City, State ZIP, Country"],
 *   positionTitle,                 // e.g. "Control Engineer for Actuators and Sensors" -- Re: line is built from this
 *   paragraphs: [intro, expertise, application, closing]   // REQUIRED: exactly 4 strings
 * })
 */
function buildCoverLetter({
  filename, name, phone, email, linkedin, github, website,
  date, companyLines, positionTitle, paragraphs,
}) {
  const identity = { name, phone, email, linkedin, github, website };
  for (const field of Object.keys(identity)) requireField(identity, field, "buildCoverLetter");
  requireUrls(identity, ["linkedin", "github", "website"], "buildCoverLetter");
  if (!Array.isArray(paragraphs) || paragraphs.length !== 4) {
    throw new Error("buildCoverLetter: `paragraphs` must be an array of exactly 4 strings (intro, expertise, application, closing).");
  }
  if (!positionTitle) {
    throw new Error("buildCoverLetter: `positionTitle` is required to build the bold Re: line.");
  }
  if (!Array.isArray(companyLines) || companyLines.length < 2) {
    throw new Error("buildCoverLetter: `companyLines` is required -- at least [\"Hiring Team\", \"Company Name\"], ideally with the full mailing address on subsequent lines.");
  }
  if (!date) {
    throw new Error("buildCoverLetter: `date` is required (use today's date).");
  }

  const children = [
    new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: name, bold: true, size: CL_SIZE })] }),
    new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: `${phone} | ${email}`, size: CL_SIZE })] }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        hyperlink("LinkedIn", linkedin, CL_SIZE),
        new TextRun({ text: " | ", size: CL_SIZE }),
        hyperlink("GitHub", github, CL_SIZE),
        new TextRun({ text: " | ", size: CL_SIZE }),
        hyperlink("Personal Website", website, CL_SIZE),
      ],
    }),
    new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: formatDateDDMonthYYYY(date), size: CL_SIZE })] }),
    new Paragraph({ spacing: { after: 240 } }),
  ];

  companyLines.forEach((line, i) => {
    children.push(new Paragraph({
      spacing: { after: i === companyLines.length - 1 ? 240 : 0 },
      children: [new TextRun({ text: line, size: CL_SIZE, bold: i === 0 })],
    }));
  });

  children.push(new Paragraph({
    spacing: { after: 240 },
    children: [new TextRun({ text: `Re: Application for ${positionTitle}`, size: CL_SIZE, bold: true })],
  }));
  children.push(clPara("Dear Hiring Team,"));
  // Only the 4 substantive body paragraphs get justified -- the salutation above
  // and "Sincerely," below stay left-aligned, matching standard letter convention.
  for (const p of paragraphs) children.push(clPara(p, { alignment: AlignmentType.JUSTIFIED }));
  children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: "Sincerely,", size: CL_SIZE })] }));
  children.push(new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: name, size: CL_SIZE, bold: true })] }));

  const doc = new Document({
    styles: DOC_STYLES,
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 900, bottom: 900, left: 1080, right: 1080 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc).then((buf) => {
    require("fs").writeFileSync(filename, buf);
    console.log("written:", filename);
  });
}

module.exports = { buildResume, buildCoverLetter, formatDateDDMonthYYYY };
