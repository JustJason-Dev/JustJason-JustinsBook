# v0.5.3 — responsive AI

AI model loading and inference run in a dedicated worker. CPU fallback requires confirmation; Stop AI terminates the worker and invokes regular generation. Idle timeout: 90 seconds; maximum per backend: five minutes. Large models can still cause system-wide memory pressure. Live inference not verified.

# v0.5.2 — cache refresh
Versioned AI scripts and visible release marker; service worker revalidates network assets. Existing fallback retained.

# v0.5.1 — automatic generation fallback

The AI button checks for a WebGPU adapter before trying GPU inference. If unavailable or initialization/generation fails, it attempts a smaller Qwen model via Transformers.js and single-threaded WebAssembly CPU inference. Both download model assets on first use; no paid API is required. CPU generation may be slow or fail on memory-limited devices. If local AI fails, the app uses the built-in curriculum or supplied source, or opens the online source chooser when enabled. If no source is available, paste a teaching passage. No IEP information is included in online search requests. Model/library downloads require internet access. Review all generated content and alignment. Live model inference has not been verified for this release; fallback dispatch is tested with mocks.

# v0.5.0 update
The AI button now uses WebLLM in the browser, with Qwen2.5-3B, downloaded on first use from external model hosting. Requires WebGPU and sufficient memory/storage. No paid API key is used by this button. The existing optional server is retained for compatibility but is not needed. AI outputs are drafts; review answers and alignment. Coin and fraction task visuals are included in print and Word exports when recognized. Other tasks retain text layouts. The model runtime and actual inference have not been tested in a live browser. Third-party runtime code is loaded from a pinned CDN version; use de-identified information only.

# Justin's Book v0.5.0 — Kindness.exe Project

A teacher resource studio created for the Kindness.exe Project by JustJason Designs. **Justin's Book** is the app name.

## Quick start
1. Extract this ZIP.
2. In the JustinsBook folder, open `index.html` for basic offline use. Browser storage under the file:// protocol varies; running a local server (below) is preferred.
3. Choose state, grade, subject, instructional level, topic, resource types and supports.
4. Select standards and goal templates (or enter your actual approved IEP goals without identifying student information).
5. Generate a resource bundle. Open each activity, edit its content and independently select its standards and goals. Provide a rationale and confirm review.
6. Click Print worksheet directly in the editor for a ready-to-print student sheet, or Download PowerPoint. Export teacher DOCX answer keys and alignment reports separately. For hands-on activities choose the Hands-on activities resource type.

### Publish the static PWA
Upload the entire app folder (excluding .catalog-cache, test-output and any private backups) to any static web host, including GitHub Pages. Keep the JS files, framework index, icon files and standards-packs folder together. Do not publish generated standards packs unless their redistribution is authorized. Use HTTPS. Open the hosted URL, then choose your browser's app installation option if available. The optional AI server will not run on GitHub Pages.

### Updating from the previous release
The app is now called Justin's Book. Its installed web app identity remains the same on the same URL, and the legacy browser workspace is automatically read if a new-brand workspace is not present. Existing local data is not removed. If moving the app to another domain or browser, export and restore a workspace backup. Some browsers may take time to refresh the installed name or icon; remove/reinstall the home-screen shortcut if needed after making a backup.

### Local server / optional AI generation
Use Node.js 20+:
```bash
node server.mjs
```
Visit http://127.0.0.1:8787. Offline generation works without an API key. To use arbitrary-topic AI generation, configure a supported OpenAI model that accepts the Responses API and strict structured outputs, with an API account that has access and billing configured:
```bash
# macOS/Linux
export OPENAI_API_KEY="your-api-key"
export OPENAI_MODEL="your-supported-model-id"
node server.mjs
```
```powershell
# Windows PowerShell
$env:OPENAI_API_KEY="your-api-key"
$env:OPENAI_MODEL="your-supported-model-id"
node server.mjs
```
The API key stays in the server environment, never in browser code or local storage. The local server binds to 127.0.0.1. The AI button asks for consent before transmitting the lesson topic, any selected instructional source, instructions, standards, and goal text. Do not include names, student IDs or confidential student records. API calls can incur charges. This server does not implement multi-user authentication, quotas per user, district security controls, encrypted record storage or production deployment protections. Do not expose it to the internet without a secure backend redesign.

## What's included
- Refreshed dimensional purple/orange visual design, saved light/dark modes, interactive lesson-setup checklist, animated selection feedback, reduced-motion support and responsive layouts.
- Detailed, authored lesson plans with measurable objectives, baseline checks, teacher scripts, worked examples, guided tasks, independent questions, expected responses, exit tickets, scoring and reteaching decisions.
- Student-ready slide presentations; formatted print/PDF and editable DOCX worksheets with actual questions and response space; teacher answer keys on separate pages; three hands-on task stations with scaffolds, materials and scoring; assessment items.
- 23 original offline topic packs, including functional math, literacy, communication, calendar, science, community roles, and self-advocacy. Practice count produces the requested 1–10 items with answers. Fixed offline packs are not a comprehensive grade-by-grade curriculum.
- Source-based generation creates actual reading-based materials for other topics from a de-identified instructional text. The app no longer creates empty “add a question” drafts for unsupported topics.
- Anonymous online source search against the public Wikipedia and Wikiversity MediaWiki APIs. For unknown topics, the app searches on Generate when the web lookup toggle is enabled. Teachers must review and select a source. Only the topic is sent, never IEP profiles, goals, accommodations, or learner data. You can turn search off, paste source material or use the configured AI server. Online extracts are attributed with title, URL, provider, CC BY-SA 4.0 (source-specific terms may apply) and indication of shortened text; retain credit when sharing. Wikipedia/Wikiversity are open reference sources, not verified grade-level curriculum. Inspect content and rights before using it in class. OER Commons is linked for browsing external openly licensed resources, not scraped or copied.
- Internet lookup and source-based generation work on GitHub Pages without an AI API key; arbitrary-topic generative AI still requires the configured server.
- Optional server-side AI for arbitrary-topic generation. AI responses are draft content needing educator review. Real external AI requests were not tested without credentials.
- Nationwide standards framework directory for all 50 states and Washington, DC; 4,339 framework listings, of which 3,474 were marked Published by the Achievement Standards Network on Dec. 17, 2026. Search framework titles/status, select documents, download original JSON, import source records, filter standards by grade/subject and track loaded coverage.
- **749,939 original source statements bundled** from 3,419 of 3,474 ASN-published framework documents (98.4%), covering all 50 states and Washington, DC. The full downloadable text is packaged as lossless state-specific JSON chunks, including 17,696 Ohio statements from all 42 listed Published Ohio frameworks. Select a state to load its chunks automatically into IndexedDB. 55 frameworks returned HTTP 404; their titles and IDs are listed in standards-packs/unavailable-frameworks.json. The published directory also includes district, course, historical and national/shared frameworks; a repository listing is not proof of official current adoption or complete legal coverage. The 865 non-Published listings remain directory-only.
- 305 customizable original measurable example goal templates across 31 categories, including reading foundations and comprehension, written expression, number sense, calculation, functional mathematics, science, social studies, AAC, receptive communication, social participation, emotional regulation, independent living, community safety, transition, self-advocacy, assistive technology, health and digital access. Shared templates work across all states; teachers may create additional state-scoped individualized goals. These are not an official list of IEP goals.
- My IEPs: anonymous learner profiles; state and grade, review date, baseline/present levels, common and custom accommodations and a de-identified plan-text field. Enter multiple exact approved annual goals with category, optional baseline, criterion and measurement method. Use a profile in studio to select its goals and accommodations, then edit individual activity links. Profiles and goals persist locally and in workspace backups. Existing generated projects retain goal snapshots.
- Independent activity-level standard and IEP links, rationale, teacher review, bulk draft assignment, and cross-resource alignment matrix.
- Separate student and teacher export files. Student copies omit goal text, alignment references and answers; teacher files include them and label unreviewed links as drafts.
- Local browser workspace storage, IndexedDB catalog storage for large standards banks, migration of existing imported records, JSON backup/restore and state catalog export. Browser quota and device limits still apply.

## Nationwide standards directory and downloads

Justin's Book now includes the entire public **framework listing index** retrieved from the Achievement Standards Network (ASN), covering every U.S. state and DC. Its 4,339 listings include 3,474 with repository status Published as well as deprecated and draft frameworks. The included state packs contain 749,939 unmodified source statements, 3,419 published framework documents across all 51 jurisdictions. 55 published source URLs returned HTTP 404. All other directory entries remain available for source lookup; the repository does not certify current adoption or completeness.

1. In Content Studio choose the state, then click **Browse / load state frameworks**, or go to State standards → Load frameworks.
2. Search by title, year or framework ID. Published is the default status. Select one or more matching frameworks. You can select all matching frameworks for a state, but large imports are slow.
3. For one-click retrieval run `node server.mjs` and open http://127.0.0.1:8787. No AI key or paid standards subscription is needed for these public downloads. The local server retrieves the selected public ASN JSON; the app transforms standards into individual linked items preserving original text, ID, grade range, document status, version, source and attribution. Cancel after the current document at any time; successful imports persist.
4. If using GitHub Pages without the optional server, click **Download full JSON** next to a framework, then import the downloaded file from the State standards page. You may also import CASE packages obtained from an authorized official provider such as the state agency or Satchel Rosetta Exchange.
5. **State coverage** distinguishes loaded individual standards from available framework listings. It does not claim verified completeness. Confirm the school year, official issuing agency and applicable general/alternate framework.

### Prepare automatic state packs for a hosted app
A free public download does not automatically mean unrestricted redistribution. Review the ASN terms and each framework's rights before generating or publishing packs. For use you are authorized to make, the included Node utility automatically downloads and normalizes public frameworks, with resumable per-document caching.

```bash
# One state's published frameworks:
node tools/download-frameworks.mjs --state OH --accept-source-terms
# All 51 jurisdictions' published framework listings (potentially hours; resume by rerunning):
node tools/download-frameworks.mjs --all --accept-source-terms
# Optional targeted test:
node tools/download-frameworks.mjs --state OH --match Mathematics --limit 1 --accept-source-terms
```

The original downloader writes `standards-packs/OH.json` (or the selected state code), updates `standards-packs/manifest.json` with actual record/framework counts, and stores per-framework progress under the ignored `.catalog-cache` directory. If source requests fail, retry the command; cached documents are reused and a failure report is written. Use `--include-archive` only if you intentionally want historical draft/deprecated frameworks. The directory reflects a snapshot, not a live official inventory. The distributed app already includes compact, numbered chunks for every state; the manifest references them. Select a state in the app to load them automatically. The included bulk fetch and packaging utilities can rebuild the compact chunks: after reviewing source rights, run `node tools/fetch-bulk.mjs --accept-source-terms` and then `node tools/package-bulk.mjs --accept-source-terms`. Both utilities use the local .catalog-cache; do not commit raw cache files. Do not place private workspace backups in the public app directory.

### Source and rights
- Achievement Standards Network public jurisdiction directory: https://asn.desire2learn.com/resources/ASNJurisdiction
- ASN full download information: https://asn.desire2learn.com/content/full-standards-download
- ASN terms: https://asn.desire2learn.com/legal/terms
- Alternative CASE provider: https://rosetta.commongoodlt.com
- CASE information: https://www.1edtech.org/standards/case

ASN public standards are usually supplied under CC BY 3.0 US, according to its general terms, but individual documents can have different licensing or source conditions. Retain attribution, rights, original source and version. Every bundled statement preserves its original source URI, document version, repository status, attribution and document-specific rights metadata. Before publicly redistributing source packs, review source and document terms. The app and included index are not a replacement for official standards.

## Standards import
Open **State standards → Import CSV / JSON / CASE / ASN**. ASN full RDF/JSON files and CASE framework packages are recognized automatically, and ordinary CSV/JSON files remain supported. The JSON format is an array of records:
```json
[
  {
    "state": "OH",
    "grade": "2",
    "subject": "Mathematics",
    "code": "2.MD.8",
    "description": "Solve problems using money and identify coin values.",
    "source": "https://education.ohio.gov/Topics/Learning-in-Ohio/OLS-Graphic-Sections/Learning-Standards",
    "version": "2017",
    "kind": "General",
    "keywords": "coins money"
  }
]
```
CSV uses the same column names. Required: state abbreviation, grade (Pre-K, K, 1–12), one subject from the app's subject list, official code, accurate description, official HTTP(S) source and version. Kind can be General, Extended, Alternate, or Other. Up to 300,000 records per import (file size cap 220 MB). IndexedDB is used for imported standards when supported; device quota and memory constraints may be smaller. Duplicate code/version/type records and invalid rows are skipped. Import only material you are authorized to use, confirm its source/version, and verify the records against current state documents. Resource projects preserve a copy of the linked records so later bank changes don't silently rewrite old drafts.

Sources:
- US Department of Education state agencies: https://www.ed.gov/about/contact-us/state-contacts
- Ohio standards: https://education.ohio.gov/Topics/Learning-in-Ohio/OLS-Graphic-Sections/Learning-Standards
- Ohio mathematics (2017): https://education.ohio.gov/getattachment/Topics/Learning-in-Ohio/Mathematics/Ohio-s-Learning-Standards-in-Mathematics/MATH-Standards-2017.pdf.aspx
- Ohio ELA versions: https://education.ohio.gov/Topics/Learning-in-Ohio/English-Language-Art/English-Language-Arts-Standards
- Ohio extended standards: https://education.ohio.gov/Topics/Special-Education/Students-With-Disabilities-1
- IDEA IEP definition: https://sites.ed.gov/idea/regs/b/d/300.320

Ohio's ELA revisions were adopted in 2026, with a 2026–27 transition year and 2027–28 implementation. Verify the version your school uses. The catalog includes a small FY27 extended ELA sample and general ELA samples from the 2017 standards. Do not presume the extended sample applies to every student.

## IEP and privacy
IEP goals are individualized, not standardized state requirements. The goal bank contains examples, not official individualized goals. Customize templates and use the student's actual team-approved anonymous goal. Go to My IEPs → New IEP, enter a fictional learner label and de-identified plan details, then add each approved annual goal manually. Use in studio sets the profile's state, grade, goals and common accommodations. Additional accommodations are appended to teacher differentiation notes; the full pasted plan and present-level notes are never automatically transmitted to AI. The AI option still sends selected goal text and common supports after explicit confirmation. Never enter identifying details or confidential records. The review flag is a teacher workflow aid, not an assurance of legal compliance or evidence of mastery. All links generated automatically are drafts. Confirm the standard version, suitability, measurable response and actual goal before marking the activity reviewed.
The app is a prototype planning tool and does not claim FERPA or IDEA compliance. Do not store personally identifying student data. Teacher exports and workspace backups may contain sensitive goal text and should not be shared with students. Store backups in an appropriate protected location.

## Validation
Core generation was exercised against the money topic and custom-topic drafts. ZIP/XML integrity and readback of DOCX and PPTX files were checked with python-docx/python-pptx, and exported CSV review data was verified. Student/teacher content separation was checked. JavaScript syntax and the local server's no-key response were checked. The new parser was exercised using the real public Ohio mathematics framework (775 statements), multi-grade records and a synthetic CASE fixture; the local public source download endpoint was also exercised. The v0.3.0 catalog validation decoded every bundled chunk, checked every statement ID, state, source, attribution and manifest count, and compared each field to the downloaded cached source records. The IEP workspace test exercised profile creation, approved goal entry, profile switching, activity-level linking, plan-note isolation, backup compatibility and Ohio pack auto-loading in a simulated DOM. The v0.3.1 UI update also passed tests for saved light/dark mode and actionable lesson-setup checklist state. v0.4.0 tests verify all 23 offline packs generate ten answered questions for each requested worksheet/assessment, timed instructional plans, three hands-on stations, student/teacher separation, source-based generation, and source parsing. Live public Wikipedia and Wikiversity API requests returned 200 with CORS enabled; browser rendering and paid AI generation were not tested. Browser executable was unavailable for a visual end-to-end test. Test the app in your browser before relying on it. Run `node tests/bundled-catalog.mjs` and `node tests/iep-workspace.mjs` to repeat the checks.

## Credits
JustJason Designs · Kindness.exe Project · https://github.com/JustJason-Dev

Kindness is free. 🧡
