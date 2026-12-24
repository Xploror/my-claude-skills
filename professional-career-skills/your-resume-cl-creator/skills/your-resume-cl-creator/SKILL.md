---
name: "your-resume-cl-creator"
description: "Builds ATS-tailored resumes and one-page cover letters for a specific job application, in the user's saved reference format or, if they choose it, a strict built-in one. Works for any applicant in any field; identity details are supplied fresh per use, never reused from another applicant. Always use this skill whenever the user asks to build, generate, update, or tailor a resume, CV, or cover letter, including from a description of themselves, as part of a \"crack it\" workflow, a bare \"cover letter\" request, or \"force crack it\", even if they don't name the skill. Also use it when the user wants to set, change, or remove their resume or cover letter reference format. If no resume reference is set, it asks for one and waits before building. Do not fall back to ad-hoc formatting."
---

# Resume & Cover Letter Creator

This skill packages a fixed resume and cover letter format so every application looks consistent, no matter which job or which applicant it's for. A user can replace the built-in layout with their own reference format, so check for one first (see **Reference format check** below). **Nothing in this skill is tied to a specific person.** Every name, phone number, email, address, school, employer, job title, and achievement referenced anywhere in this skill's files is a bracketed placeholder or a generic pattern description — never real personal data. When you use this skill, you supply one specific applicant's real details fresh, every time; never carry over a name, contact detail, or achievement from a previous use of this skill into a new one.

## Requirements & caveats (read before first use)

- **.docx output needs Node.js and the `docx` npm package, which is not preinstalled on most machines.** Install it with `npm install --prefix <folder> docx`, then run with `NODE_PATH=<folder>/node_modules`. Running from that folder without `NODE_PATH` fails, because Node resolves `docx` relative to the helper script. See "Using the script".
- **With no network access** (e.g. a sandbox without internet), `docx` can't be installed. Output falls back to a docx skill if one is available, otherwise formatted Markdown in the same structure.
- **The one-page check needs LibreOffice (`soffice`).** If it's missing or fails to start, the check is reported as skipped, not passed; open the file and check it yourself.
- **Link fields must be full URLs** (`https://...`) for LinkedIn, GitHub and website, or the helpers stop with an error. All six identity fields are required on both documents.
- **Finding the company address needs web search.** Without it, the skill asks you.
- **The built-in layout is US Letter** with fixed margins. For A4 or other sizes without a user reference, change the page size and margins in `scripts/docx_helpers.js`.

## Reference format check (do this first, every time)

Installed on its own in an account, this skill has no real resume or cover letter to look at. The files in `references/` are placeholder templates, so they do not count as the user's reference. People care a lot about how their resume looks, so find out which format they want before building rather than after.

### 1. Look for a reference that is already set

Check these in order and use the first match, separately for the resume and the cover letter:

1. A file or format the user has told you, in this conversation, to use as the reference.
2. The **Saved reference format** section at the end of this file.
3. Project instructions or project docs that define a resume or cover letter format, if this conversation is in a project.
4. A reference format the user saved in memory, if memory is available.

A resume that is merely attached or sitting in a project is source material until the user confirms it as a format reference. If you find one, name it when you ask.

### 2. Act on what you found

- **The user describes themselves and asks for a resume and/or cover letter:** do not block on the reference. Build normally, using any reference that is set and the built-in format otherwise. If no reference was set for a document you built, deliver it and ask whether to save its format as the reference for future use.
- **Resume reference set:** go ahead. If a cover letter is requested and only its reference is missing, mention that once, use the built-in cover letter format, and carry on.
- **No resume reference set, any other request:** tell the user, ask, and stop. This includes requests for a cover letter alone. For example:

  > I don't have a reference format to work from yet. Do you want to use an existing resume and/or cover letter as the reference? If so, attach it or tell me which file to use. If not, tell me to use the built-in format.

  Then wait. Do not draft or build either document until the user answers. Silence, a change of subject, or an answer to some other question is not confirmation.

### 3. Keep asking while the resume reference is missing

Until a resume reference is set, repeat the question in one short line in each reply about the resume or cover letter, and ask again each time this skill is used. If the user provides only a cover letter reference, keep asking about the resume.

If the user explicitly chooses the built-in format, that answers the question for the current request, so build it. It does not set a reference, so remind them in one line on delivery and ask again next time, unless they ask to save the built-in format as their reference.

In a scheduled or unattended run with nobody to answer, do not build. Report that a resume reference is needed and finish any other work.

### 4. Using a reference

Read the file and render it to an image, so you see the layout as well as the text. The reference decides the look: section order and headings, header, entry lines, date style, bullets, fonts, sizes, margins, rules, and color. It overrides the built-in layout rules and matching checklist items below. These still apply whatever the reference looks like:

- Truthfulness, and this applicant's own identity details. Take the format from the reference; take facts from it only if it is this applicant's own document.
- Tailoring to the job description, and the sentence and punctuation rules.
- A tailored Summary. If the reference has none, add one in the reference's style and tell the user.

`scripts/docx_helpers.js` produces only the built-in layout. If the reference differs, work from an adapted copy of the script or edit a copy of the reference file, then compare the rendered result with the reference side by side.

### 5. Saving a reference

Save only after the user says yes. Write a format specification precise enough to rebuild the layout without the original file, covering everything listed in step 4, with placeholders such as `[Job Title]` in place of names, contact details, employers, and achievements.

Save it in the first place available:

1. **This skill:** propose an update that replaces the matching "Not set." entry (or the earlier saved entry) under **Saved reference format**, using whatever skill-saving tool the session has. This carries over to every future conversation.
2. **The current project:** a project doc named `resume-cl-reference-format.md`. Say that it applies only in that project.
3. **Memory**, if the user agrees to that.

If none is available, give the user the specification as a file and ask them to attach it next time. Never edit the installed skill file directly and assume it was kept. Say a reference is saved only when you know it is; if the user must approve a card, say it takes effect once they do. In the current conversation, use a confirmed reference straight away.

## Before you start

You need three things before building anything:
1. **The job description** — title, company, location, and ideally the exact responsibility/skill keywords from the posting (for ATS keyword matching).
2. **This applicant's real source material** — their actual resume/CV content, or whatever background they've given you (work history, projects, education, skills), to draw truthful bullets from. Never invent experience, metrics, schools, or skills that aren't in their real source material — tailoring means re-emphasizing and rephrasing what's true for *this* applicant, not fabricating a better fit, and never means reusing another applicant's background.
3. **The company's mailing address** and, where findable, a recruiter/hiring-manager contact — the cover letter needs a real address, not a placeholder. Look it up with web search if it's available; otherwise ask the user. Never make one up — if it truly can't be found, leave a clearly bracketed `[Company address]` and tell the user.

The job description and source material can arrive as uploaded files, project files, files in the working directory, links, or pasted text. If anything above is missing, ask for all of it in **one** question (together with the reference format question, if that is still open).

If the resume needs docx output, use `scripts/docx_helpers.js` (Node, requires the `docx` package) rather than hand-rolling formatting — it already implements every rule below correctly, and it will refuse to run if you forget to supply the applicant's real name/contact details (see "Using the script" below), so it can't silently produce a document with missing or wrong identity info.

## Format precedence (built-in layout)

The example formats in `references/` (`example-resume-format.md` and `example-cover-letter.md`) **always supersede** the format instructions in this file. This covers section headings, section order, entry line layout and header lines. Where they disagree, follow the example. Use the instructions here only for what the examples don't show (for example font, sizes, colors, rules, justification and date format).

- **Headings are taken from the example format, word for word:** "Education", "Experience" (or the role-tailored "Relevant Experience — [domain]"), "Projects", "Technical Skills" and "Selected Publications". For a section the example has no heading for, use the name given in this file.
- **A user reference format still comes first.** When one is set (see above), it wins over the examples too.
- **Font:** Times New Roman for both documents.

## Resume format

Exactly these sections, **in this order**:

1. **Header** — full name, phone, email, and LinkedIn | GitHub | Personal Website as hyperlinks (not plain text URLs).
2. **Summary** — 2–3 sentences immediately after the header, before Education. Rewrite this per application — it should reflect the specific role's keywords and angle, not be a generic one-liner reused everywhere.
3. **Education**
4. **Experience**
5. **Projects**
6. **Technical Skills**

Everything else — publications, certifications, awards, leadership — is optional. Include it only when it strengthens this specific application; a resume is complete without it.

**Selected Publications**, when included, are bulleted plain-text citations — see STRICT RESUME FORMAT below for why no part of the citation is bolded — ordered with one convention that makes the section easier for a reader to scan:

1. **Order citations with the applicant's own highest-ownership work first, large team publications last.** A thesis or dissertation (if it has been published/archived — e.g. with a university handle link) and solo- or lead-author papers belong at the top; papers where the applicant is a mid-list co-author on a large team byline (common on conference-testbed or lab-wide publications) belong at the bottom. This mirrors how a reader weighs the citations — ownership first.

A published thesis/dissertation, when it strengthens the application, is cited like: `<Name>, "<Title>," <University>, <Year>. Available: <link>.` — cite it even though the underlying project likely already appears in Experience or Projects; a thesis is also a publication and belongs in both places.

**Bullet points sit flush against the left margin** — no indent on the bullet glyph itself and no hanging indent on wrapped lines, and no tab character anywhere between the bullet and the text. This is deliberately different from Word's default bulleted-list behavior, which indents the whole list in from the margin; every bullet in this resume format should start at the same left position as a section heading. `scripts/docx_helpers.js`'s `bullet()` builds this correctly (a literal "•" plus a single space, indent zeroed) — if you're hand-rolling without the script, don't reach for a native "bullet list" style; construct each bullet the same way.

Reference format/style (bullet density, degree/company line formatting): see `references/example-resume-format.md` — a fully placeholder-based template, not any real person's resume. The Summary section is the one addition on top of a typical resume's structure — many applicants' existing resumes won't already have one, but every resume built through this skill must add it. The template governs headings and entry lines; **STRICT RESUME FORMAT** below fills in the visual details the template can't show, such as centering, sizes, rules and color.

**Hyphenation**: if an ATS/line-end lint is telling you to avoid hyphenated terms that wrap mid-word at the end of a line (so a parser doesn't read "multi-" and "institution" as two broken tokens), fix only the instances that actually wrap — reword or reflow those — rather than stripping every hyphen from the document. A correctly hyphenated compound modifier like "multi-institution" or "state-of-the-art" is normal, grammatical English when it doesn't sit at a line break; de-hyphenating it everywhere "to be safe" produces ungrammatical phrasing for no ATS benefit, since the lint only cares about the line-end case.

## STRICT RESUME FORMAT

This section locks the resume's *visual* presentation — the section-order and content rules above still apply; this is specifically about what the page looks like. It exists because of a real episode worth understanding, not just obeying: a user handed over an actual previously-delivered resume as a reference and said it was "an absolute format that you cannot override on your own." The first rebuild matched the layout but added colored section headings as a reasonable-seeming stylistic touch — and the user immediately rejected that too: "DO NOT color the headings, STRICTLY NO." The lesson isn't "headings must be black" in isolation — it's that **once someone hands you a locked visual reference, match exactly what's there and add nothing that isn't, no matter how tasteful it seems.** An accent color, a decorative rule, a bolded name — anything you add that the reference didn't have is a deviation, even if it would look nice on its own.

With that in mind, this is the locked layout, to use for every resume this skill builds when no user reference format is set. If one is set, *that* reference wins, the same way this one did:

- **Header**: full name centered, large and bold. The contact line (phone | email | LinkedIn | GitHub | Personal Website, every link a real hyperlink) centered directly beneath it. A plain thin rule beneath the contact line — gray or black, never an accent color.
- **Summary**: no "Summary" heading label at all. The summary text sits directly beneath that rule, in italics, with nothing above it naming the section.
- **Section headings** (Education, Experience, Projects, Technical Skills, Selected Publications, and any optional extra section): bold, **plain black text — never colored** — each immediately followed by a plain black or neutral-gray rule spanning the content width. No accent color on the text or the rule, however subtle.
- **Entries are inline, never a right-aligned date/location column.** Follow the example format. **Education:** bold `"<School> | <City, State, Country>"`, then italic `"<Degree> | <Mon YYYY> – <Mon YYYY>"`. **Experience:** bold `"<Job Title> | <Mon YYYY> – <Mon YYYY>"` (or `"– Present"`), then italic `"<Organization> | <City, State, Country>"`.
- **Projects** collapse onto one bold inline line: `"<Name> | <stack/tools> | <dates>"` (drop the trailing `| <dates>` if the project has none), followed by its bullets.
- **Selected Publications** are bulleted plain-text citations — no bold author name, despite the general academic-CV convention of calling out the candidate's name in a multi-author byline. This locked format doesn't visually distinguish the applicant inside a citation at all; keep the ownership-first ordering from the section above, just render every citation the same plain weight.

If you're ever unsure whether some visual flourish belongs — a color, a bold span, a different rule style — the answer is almost always no. Reproduce what's in the reference; don't improve on it unasked.

### Technical build notes (for whoever ends up rendering the PDF)

These came out of actually testing output against ATS-style text extraction, not just eyeballing the render — worth knowing if you ever build the PDF a different way than this skill's default docx → `soffice --convert-to pdf` route:

- **A bare `&` can corrupt in an XML-based PDF renderer.** Something like "Sense & Avoid" or "C&PNT" fed into an XML-markup Paragraph API (e.g. reportlab) can have its `&` misread as the start of an entity reference, silently producing a stray semicolon in the extracted text. Escape `&`, `<`, and `>` in any plain text handed to that kind of renderer. `soffice`'s docx→PDF conversion doesn't have this problem — it only bites a hand-built reportlab/XML pipeline.
- **A bullet glyph can extract as a broken character even when it displays fine.** If a PDF is built on a base-14 standard font (e.g. plain Helvetica) rather than an embedded TrueType font, the "•" can come back as an unmapped CID artifact under some text-extraction libraries (pdfplumber, pypdf, pdfminer) while looking perfectly normal on screen and even extracting fine under `pdftotext` alone — so it's invisible unless you specifically test extraction with more than one tool. Embedding a real font (e.g. Carlito, a metric-compatible open-source stand-in for Calibri) fixes it by giving every parser a genuine embedded ToUnicode map. Again, `soffice`-converted docx output isn't affected; this is a reportlab/direct-PDF concern.
- **Verify extraction, not just appearance, before delivering.** Pull the text back out with more than one tool — for a PDF, at least two of pdftotext / pdfplumber / pypdf / pdfminer; for a .docx, its own paragraph text — and confirm every heading and bullet survives intact. A page that looks right can still hide an ATS-breaking extraction bug.
- **Hyphen-wrap check**: scan the rendered text for a hyphenated word that happens to break at the exact end of a line (e.g. "multi-" / "institution" split across lines) — an ATS parser can misread that as two tokens. Fix only the specific instance that wraps; don't strip hyphens from correctly-hyphenated compounds elsewhere in the document.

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
4. Date — **format as "DD Month YYYY"** (e.g. "05 October 2026"), day zero-padded to 2 digits, full month name spelled out. Never "YYYY-MM-DD", never "Month DD, YYYY". `scripts/docx_helpers.js`'s `buildCoverLetter()` normalizes whatever date you pass it (a JS `Date`, or a string like `"2026-09-30"`) into this format automatically via `formatDateDDMonthYYYY()` — you don't need to pre-format it yourself, just pass today's actual date.
5. "Hiring Team" + company name + full mailing address (always address it to "Hiring Team" — never guess an individual's name unless the user has explicitly supplied one)
6. **"Re: Application for `<Position Title>`" — always bold.** Add the req/posting ID in parentheses after the title if there is one.
7. "Dear Hiring Team," salutation

**The 4 body paragraphs are fully justified** — flush on both the left and right margins, like a traditionally typeset letter, not left-aligned with a ragged right edge. The salutation line and "Sincerely," stay left-aligned as normal; only the substantive intro/expertise/application/closing paragraphs get justified. `scripts/docx_helpers.js` applies this automatically.

One page. Tone: motivated, confident, high-spirited — see the Tone section below for exactly what that means in practice, since "confident" is easy to overdo into generic hype.

## Tone & sentence structure

Generic AI cover letters read stiff because they chop everything into short declarative sentences and list achievements like a resume in prose form. Avoid that. The template in `references/example-cover-letter.md` (placeholder-based, not any real person's letter) shows the target register:

- **Chain clauses with commas and linking words into one confident sentence** rather than breaking into three short ones, within the length limit below. Connect "what the role involves" → "why that work matters" → "why it's exactly this applicant's path" as one flowing thought, not a checklist.
- **Lead the expertise paragraph with a distinguishing claim, then back it with evidence** — a "what sets me apart" contrast beat before the supporting facts, not just a list of things done.
- **Warm, direct sign-off** that invites a conversation without repeating earlier content.
- Write in prose, not bullet-like sentence fragments strung together with periods.

Read the full reference file before writing a cover letter if the tone isn't clicking — it's short and worth matching closely rather than approximating from memory. Fill in this applicant's real, specific achievements where the template has placeholders — the pattern is reusable across any field or industry, the content never is.

## Sentence framing and punctuation (applies to resumes and cover letters)

Readers skim these documents, and a sentence that sprawls or breaks off midway makes them lose the thread. Apply these rules to every sentence you generate, in every document this skill produces.

- **Avoid em dashes (—) entirely** in sentences you write (a heading copied from the example format is exempt). An em dash splits a sentence into pieces and reads as a broken thought. Rejoin the pieces with a comma, a linking word ("which", "because", "so", "while"), a colon, or a full stop. En dashes inside date ranges ("Jan 2024 – Present") are fine, and so are hyphens in compound words.
- **No broken or fragmentary sentences.** Every sentence needs a subject and a verb and must finish the idea it starts. Do not trail a clause after a full stop, and do not string fragments together with periods or dashes.
- **One continuous thought per sentence.** A sentence carries a single line of reasoning from start to end (what the applicant did, why it mattered, what it proves). If the thought changes direction, start a new sentence.
- **Keep sentences usually short.** Longer sentences are acceptable when the thought needs them, but no sentence may run past 3 consecutive rendered lines in the single-column layout (roughly 45 words at 10 to 11 pt on a letter page). If one does, split it at the natural joint into two complete sentences.
- **Resume bullets** follow the same rules: one complete, achievement-first sentence per bullet, no mid-bullet dash breaks.

After rendering, check this on the actual PDF, not just the source text. Count the lines each sentence occupies, search the extracted text for "—", and rewrite any offender before delivering.

## Using the script

`scripts/docx_helpers.js` (in this skill's folder) exports two functions for Node + the `docx` npm package. Check what the environment has before using it, and take the first route that works:

1. `node -e "require('docx')"` succeeds → `require` the helpers and use them directly.
2. Node is available but `docx` isn't, and there is network access → install it somewhere writable, e.g. `npm install --prefix <scratch-folder> docx`, then run your build script with `NODE_PATH=<scratch-folder>/node_modules` set (Node resolves `docx` relative to the helper file, so running from the scratch folder alone is not enough).
3. No Node or no network → if a docx skill/tool is available, use it and follow every format rule above by hand; otherwise deliver the resume and cover letter as formatted Markdown in the same structure, and tell the user a .docx couldn't be produced here and why.

The helpers also reject any LinkedIn/GitHub/website value that isn't a full `http://` or `https://` URL, so a broken link can't slip into the header.

**Neither function has any default identity values — every identity field is required and must be this specific applicant's real information**; both throw a clear error if you omit one, so a resume or cover letter can never accidentally go out with placeholder or stale contact info still in it.

- `buildResume({ filename, name, phone, email, linkedin, github, website, summary, education, experience, experienceSectionTitle, projects, skills, publications, extraSections })` — `name`/`phone`/`email`/`linkedin`/`github`/`website` are this applicant's real details (all required); `summary` is a string (2-3 sentences, required, rendered italic with no "Summary" heading label per STRICT RESUME FORMAT); `education` is an array of `{ school, location, line, dates }`; `experienceSectionTitle` is an optional override for the Experience heading (e.g. "Relevant Experience — <domain>"); `experience` is an array of `{ title, dates, org, location, bullets }`; `projects` is `{ sectionTitle, items }` where each item is `{ name, stack, dates, bullets }` (`stack`/`dates` optional — rendered as one inline bold "name | stack | dates" line per STRICT RESUME FORMAT, followed by its bullets); `skills` is an array of `{ label, value }`; `publications` is an array of plain citation strings (optional, omit or pass `[]` — rendered as plain bulleted text, no bolding); `extraSections` is an array of `{ title, items }` for any other optional section.
- `buildCoverLetter({ filename, name, phone, email, linkedin, github, website, date, companyLines, positionTitle, paragraphs })` — identity fields as above, now including `github` (all required — the cover letter header carries the same LinkedIn | GitHub | Personal Website links as the resume); `date` can be a JS `Date` or a string in most common forms (e.g. `"2026-09-30"`) — it's normalized to "DD Month YYYY" automatically, so just pass today's real date rather than pre-formatting it; `companyLines` is an array of address lines, e.g. `["Hiring Team", "Company Name", "Street", "City, State ZIP, Country"]` (first line rendered bold); `positionTitle` is the role title — the bold "Re: Application for `<positionTitle>`" line and the "Dear Hiring Team," salutation are both generated automatically, so don't pass them separately; `paragraphs` must be an array of exactly 4 strings, in intro/expertise/application/closing order — each one is rendered fully justified automatically.

Both write a `.docx` directly. After generating, convert to PDF and check it before delivering, to catch page overflow or broken hyperlinks: `soffice --headless --convert-to pdf <file>.docx` (LibreOffice; or a docx skill's own conversion helper), then confirm the cover letter is exactly one page (e.g. `pdfinfo`, or render with `pdftoppm` and look at it if you can view images). If no converter is available, say that the page-count and rendered-layout checks were skipped — never report them as passed.

## Checklist before delivering

Layout items describe the built-in format. Where a user reference is set, check against the reference instead.

- [ ] Reference format check done: a resume reference is set, the user chose the built-in format, or the user described themselves and asked for a build
- [ ] If no resume reference is set, the delivery message asks about setting or saving one

- [ ] Every identity field (name, phone, email, LinkedIn, GitHub, website, address) belongs to THIS applicant — nothing left over from a placeholder or a different person
- [ ] Resume: Summary section present, right after the header, tailored to this role
- [ ] Resume: section order is Header → Summary → Education → Experience → Projects → Technical Skills (+ optional extras after)
- [ ] Resume: LinkedIn, GitHub, Website all hyperlinked in the header
- [ ] Resume: every bullet point is flush against the left margin, no indent, no tab before the text
- [ ] Resume: header is centered (name + contact line); no "Summary" heading label, just the italic summary text
- [ ] Resume: section headings and their rules are plain black — no accent color anywhere
- [ ] Resume: Education is inline "School | Location" (bold) + "Degree | Dates" (italic), Experience is "Title | Dates" (bold) + "Org | Location" (italic) — not a right-aligned tab-stop column
- [ ] Resume: Projects entries are one inline bold "Name | stack | dates" line followed by bullets
- [ ] Resume: headings match the example format word for word; both documents use Times New Roman
- [ ] Resume: if Selected Publications is included, citations are plain bulleted text (no bolding) ordered own-thesis/solo/lead-author first, large multi-author team bylines last
- [ ] If rendering a PDF directly (not via docx→soffice): text extracted with 2+ tools (pdftotext/pdfplumber/pypdf/pdfminer) shows no corrupted "&" and no broken bullet glyphs
- [ ] Cover letter: LinkedIn, GitHub, and Website all hyperlinked near the top of the header block (same three links as the resume)
- [ ] Cover letter: date is formatted "DD Month YYYY" (e.g. "05 October 2026"), not "YYYY-MM-DD" or any other form
- [ ] Cover letter: "Re: Application for..." line is bold
- [ ] Cover letter: addressed "Dear Hiring Team,"
- [ ] Cover letter: exactly 4 body paragraphs in the intro/expertise/application/closing order, each fully justified (flush both margins)
- [ ] Cover letter: one page
- [ ] No em dashes in prose, no fragmentary sentences, every sentence one continuous thought, and no sentence longer than 3 rendered lines (checked on the rendered PDF)
- [ ] Tone matches `references/example-cover-letter.md` — flowing sentences, not staccato bullet-prose
- [ ] Nothing fabricated — every claim traces back to this applicant's real source material

## Saved reference format

The user's confirmed formats go here, as layout specifications with placeholders and no personal details. "Not set." means there is no saved reference in this file.

### Resume

Not set.

### Cover letter

Not set.