---
name: "your-resume-cl-creator"
description: Builds ATS-tailored resumes and one-page cover letters for a specific job application in a fixed, consistent format (mandatory Summary section, four-paragraph cover letter, exact header and salutation rules, confident flowing tone). Works for any applicant in any field; every identity detail is supplied fresh per use and nothing is ever fabricated. Use whenever someone asks to build, write, update or tailor a resume, CV or cover letter for a job, company or role, even if they don't name this skill. Outputs .docx, with a formatted-text fallback.
---

# Resume & Cover Letter Creator

This skill packages a fixed resume and cover letter format so every application looks consistent, no matter which job or which applicant it's for. **Nothing in this skill is tied to a specific person.** Every name, phone number, email, address, school, employer, job title, and achievement referenced anywhere in this skill's files is a bracketed placeholder or a generic pattern description — never real personal data. When you use this skill, you supply one specific applicant's real details fresh, every time; never carry over a name, contact detail, or achievement from a previous use of this skill into a new one.

## Requirements & caveats (read before first use)

- **.docx output needs Node.js and the `docx` npm package, which is not preinstalled on most machines.** Install it with `npm install --prefix <folder> docx`, then run with `NODE_PATH=<folder>/node_modules`. Running from that folder without `NODE_PATH` fails, because Node resolves `docx` relative to the helper script. See "Using the script".
- **With no network access** (e.g. a sandbox without internet), `docx` can't be installed. Output falls back to a docx skill if one is available, otherwise formatted Markdown in the same structure.
- **The one-page check needs LibreOffice (`soffice`).** If it's missing or fails to start, the check is reported as skipped, not passed; open the file and check it yourself.
- **Link fields must be full URLs** (`https://...`) for LinkedIn, GitHub and website, or the helpers stop with an error. All six identity fields are required on both documents.
- **Finding the company address needs web search.** Without it, the skill asks you.
- **Layout is US Letter** with fixed margins. A4 or other sizes need `RESUME_PAGE_WIDTH` / `RESUME_MARGIN` changed together in `scripts/docx_helpers.js`.

## Before you start

You need three things before building anything:
1. **The job description** — title, company, location, and ideally the exact responsibility/skill keywords from the posting (for ATS keyword matching).
2. **This applicant's real source material** — their actual resume/CV content, or whatever background they've given you (work history, projects, education, skills), to draw truthful bullets from. Never invent experience, metrics, schools, or skills that aren't in their real source material — tailoring means re-emphasizing and rephrasing what's true for *this* applicant, not fabricating a better fit, and never means reusing another applicant's background.
3. **The company's mailing address** and, where findable, a recruiter/hiring-manager contact — the cover letter needs a real address, not a placeholder. Look it up with web search if it's available; otherwise ask the user. Never make one up — if it truly can't be found, leave a clearly bracketed `[Company address]` and tell the user.

The job description and source material can arrive as uploaded files, project files, files in the working directory, links, or pasted text. If anything above is missing, ask for all of it in **one** question.

If the resume needs docx output, use `scripts/docx_helpers.js` (Node, requires the `docx` package) rather than hand-rolling formatting — it already implements every rule below correctly, and it will refuse to run if you forget to supply the applicant's real name/contact details (see "Using the script" below), so it can't silently produce a document with missing or wrong identity info.

## Resume format

Exactly these sections, **in this order**:

1. **Header** — full name, phone, email, and LinkedIn | GitHub | Personal Website as hyperlinks (not plain text URLs).
2. **Summary** — 2–3 sentences immediately after the header, before Education. Rewrite this per application — it should reflect the specific role's keywords and angle, not be a generic one-liner reused everywhere.
3. **Education**
4. **Experience**
5. **Projects**
6. **Technical Skills**

Everything else — publications, certifications, awards, leadership — is optional. Include it only when it strengthens this specific application; a resume is complete without it.

**Publications**, when included, follow two conventions that make the section easier to scan:

1. **Bold the applicant's own name within each citation.** On a multi-author paper the applicant often isn't first author, and a reader skimming the author list shouldn't have to hunt for which name is the candidate's — this is standard practice on academic CVs. `scripts/docx_helpers.js`'s `buildResume()` does this automatically for every string passed in `publications` (it matches the applicant's surname against the common citation abbreviations — "J. Smith", "Smith, J.", "Smith et al." — and bolds just that span), so pass plain citation strings and let the script handle it; if you're hand-rolling without the script, bold it yourself.
2. **Order citations with the applicant's own highest-ownership work first, large team publications last.** A thesis or dissertation (if it has been published/archived — e.g. with a university handle link) and solo- or lead-author papers belong at the top; papers where the applicant is a mid-list co-author on a large team byline (common on conference-testbed or lab-wide publications) belong at the bottom. This mirrors how a reader weighs the citations — ownership first.

A published thesis/dissertation, when it strengthens the application, is cited like: `<Name>, "<Title>," <University>, <Year>. Available: <link>.` — cite it even though the underlying project likely already appears in Experience or Projects; a thesis is also a publication and belongs in both places.

**Bullet points sit flush against the left margin** — no indent on the bullet glyph itself, no hanging indent on wrapped lines, and no tab character between the bullet and the text. This is deliberately different from Word's default bulleted-list behavior, which indents the whole list in from the margin; every bullet should start at the same left position as a section heading. `scripts/docx_helpers.js`'s `bullet()` builds this correctly (a literal "•" plus a single space, indent zeroed) — if you're hand-rolling without the script, don't reach for a native "bullet list" style; construct each bullet the same way.

**Hyphenation**: if an ATS/line-end lint flags hyphenated terms that wrap mid-word at the end of a line (so a parser doesn't read "multi-" and "institution" as two broken tokens), fix only the instances that actually wrap — reword or reflow those — rather than stripping every hyphen from the document. A correctly hyphenated compound like "multi-institution" or "state-of-the-art" is normal English when it doesn't sit at a line break.

Reference format/style (bullet density, date-right-aligned header rows, degree/company line formatting): see `references/example-resume-format.md` — a fully placeholder-based template, not any real person's resume. The Summary section is the one addition on top of a typical resume's structure — many applicants' existing resumes won't already have one, but every resume built through this skill must add it. If you're hand-rolling a resume without the script (rare — prefer the script), keep the date/location column genuinely flush against the page's right margin, not just roughly right-of-center; `scripts/docx_helpers.js` computes this correctly from the document's real margins, so lean on it rather than approximating.

## Cover letter format

**Exactly four body paragraphs**, in this order — no more, no fewer:

1. **Intro** — name the role and company, and why this specific opportunity is exciting (not generic enthusiasm — tie it to something real about the company/mission).
2. **Expertise** — the evidence paragraph: specific projects, quantified outcomes, tools, direct mapping to the JD's language.
3. **Application** — how that expertise translates into value for *this particular role*. Don't just repeat paragraph 2's achievements; connect them explicitly to the responsibilities in the posting.
4. **Closing** — brief, confident, inviting a conversation.

**Header block, top to bottom, in this exact order:**
1. Name (bold)
2. Phone | Email
3. LinkedIn | Github | Personal Website — as hyperlinks, placed here near the top (not at the bottom of the letter).
4. Date — **format as "DD Month YYYY"** (e.g. "05 October 2026"), day zero-padded to 2 digits, full month name spelled out. Never "YYYY-MM-DD", never "Month DD, YYYY". `scripts/docx_helpers.js`'s `buildCoverLetter()` normalizes whatever date you pass it (a JS `Date`, or a string like `"2026-09-30"`) into this format via `formatDateDDMonthYYYY()`, so just pass today's actual date.
5. "Hiring Team" + company name + full mailing address (always address it to "Hiring Team" — never guess an individual's name unless the user has explicitly supplied one)
6. **"Re: Application for `<Position Title>`" — always bold.**
7. "Dear Hiring Team," salutation

**The 4 body paragraphs are fully justified** — flush on both the left and right margins, like a traditionally typeset letter, not left-aligned with a ragged right edge. The salutation line and "Sincerely," stay left-aligned; only the intro/expertise/application/closing paragraphs get justified. `scripts/docx_helpers.js` applies this automatically.

Before generating the cover-letter file, when the user is in the conversation, show them the four paragraphs as plain text and get an OK (or edits) first — it's much cheaper to revise text than a finished document. Skip this only if they asked for no check-ins.

One page. Tone: motivated, confident, high-spirited — see the Tone section below for exactly what that means in practice, since "confident" is easy to overdo into generic hype.

## Tone & sentence structure

Generic AI cover letters read stiff because they chop everything into short declarative sentences and list achievements like a resume in prose form. Avoid that. The template in `references/example-cover-letter.md` (placeholder-based, not any real person's letter) shows the target register:

- **Chain clauses with commas into one confident sentence** rather than breaking into three short ones — connect "what the role involves" → "why that work matters" → "why it's exactly this applicant's path" as one flowing thought, not a checklist.
- **Lead the expertise paragraph with a distinguishing claim, then back it with evidence** — a "what sets me apart" contrast beat before the supporting facts, not just a list of things done.
- **Warm, direct sign-off** that invites a conversation without repeating earlier content.
- Write in prose, not bullet-like sentence fragments strung together with periods.

Read the full reference file before writing a cover letter if the tone isn't clicking — it's short and worth matching closely rather than approximating from memory. Fill in this applicant's real, specific achievements where the template has placeholders — the pattern is reusable across any field or industry, the content never is.

## Using the script

`scripts/docx_helpers.js` (in this skill's folder) exports two functions for Node + the `docx` npm package. Check what the environment has before using it, and take the first route that works:

1. `node -e "require('docx')"` succeeds → `require` the helpers and use them directly.
2. Node is available but `docx` isn't, and there is network access → install it somewhere writable, e.g. `npm install --prefix <scratch-folder> docx`, then run your build script with `NODE_PATH=<scratch-folder>/node_modules` set (Node resolves `docx` relative to the helper file, so running from the scratch folder alone is not enough).
3. No Node or no network (e.g. a sandbox without internet) → if a docx skill/tool is available, use it and follow every format rule below by hand; otherwise deliver the resume and cover letter as formatted Markdown that follows the exact same structure, and tell the user a .docx couldn't be produced here and why.

**Neither function has any default identity values — every identity field is required and must be this specific applicant's real information**; both throw a clear error if you omit one, so a resume or cover letter can never accidentally go out with placeholder or stale contact info still in it.

The helpers also reject any LinkedIn/GitHub/website value that isn't a full `http://` or `https://` URL, so a broken link can't slip into the header.

- `buildResume({ filename, name, phone, email, linkedin, github, website, summary, education, experience, experienceSectionTitle, projects, skills, publications, extraSections })` — `name`/`phone`/`email`/`linkedin`/`github`/`website` are this applicant's real details (all required); `summary` is a string (2-3 sentences, required); `education` is an array of `{ school, location, line, dates }`; `experienceSectionTitle` is an optional override for the Experience heading (e.g. "Relevant Experience — <domain>"); `experience` is an array of `{ title, dates, org, location, bullets }`; `projects` is `{ sectionTitle, items }`; `skills` is an array of `{ label, value }`; `publications` is an array of plain citation strings (optional, omit or pass `[]`; the applicant's name is auto-bolded, and the order you pass is the order printed); `extraSections` is an array of `{ title, items }` for any other optional section.
- `buildCoverLetter({ filename, name, phone, email, linkedin, github, website, date, companyLines, positionTitle, paragraphs })` — identity fields as above, now including `github` (all required — the cover letter header carries the same LinkedIn | GitHub | Personal Website links as the resume); `date` can be a JS `Date` or a string in most common forms (e.g. `"2026-09-30"`) and is normalized to "DD Month YYYY" automatically; `companyLines` is an array of address lines, e.g. `["Hiring Team", "Company Name", "Street", "City, State ZIP, Country"]` (first line rendered bold); `positionTitle` is the role title — the bold "Re: Application for `<positionTitle>`" line and the "Dear Hiring Team," salutation are both generated automatically, so don't pass them separately; `paragraphs` must be an array of exactly 4 strings, in intro/expertise/application/closing order, each rendered fully justified automatically.

Both write a `.docx` directly. After generating, convert to PDF and check it before delivering, to catch page overflow or broken hyperlinks: `soffice --headless --convert-to pdf <file>.docx` (LibreOffice; or a docx skill's own conversion helper), then confirm the cover letter is exactly one page (e.g. `pdfinfo`, or render with `pdftoppm` and look at it if you can view images). If no converter is available, say that the page-count check was skipped — never report it as passed.

## Checklist before delivering

- [ ] Every identity field (name, phone, email, LinkedIn, GitHub, website, address) belongs to THIS applicant — nothing left over from a placeholder or a different person
- [ ] Resume: Summary section present, right after the header, tailored to this role
- [ ] Resume: section order is Header → Summary → Education → Experience → Projects → Technical Skills (+ optional extras after)
- [ ] Resume: LinkedIn, GitHub, Website all hyperlinked in the header
- [ ] Cover letter: LinkedIn, GitHub, and Website all hyperlinked near the top of the header block (same three links as the resume)
- [ ] Cover letter: "Re: Application for..." line is bold
- [ ] Cover letter: addressed "Dear Hiring Team,"
- [ ] Cover letter: exactly 4 body paragraphs in the intro/expertise/application/closing order, each fully justified (flush both margins)
- [ ] Cover letter: date is formatted "DD Month YYYY" (e.g. "05 October 2026"), not "YYYY-MM-DD" or any other form
- [ ] Resume: every bullet point is flush against the left margin, no indent, no tab before the text
- [ ] Resume: if Publications is included, the applicant's own name is bolded within every citation, and citations are ordered own-thesis/solo/lead-author first, large multi-author team bylines last
- [ ] Cover letter: one page
- [ ] Tone matches `references/example-cover-letter.md` — flowing sentences, not staccato bullet-prose
- [ ] Nothing fabricated — every claim traces back to this applicant's real source material
