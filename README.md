# Justin's Book v0.1.1 — Kindness.exe Project

A teacher resource studio created for the Kindness.exe Project by JustJason Designs. **Justin's Book** is the app name.

## Quick start
1. Extract this ZIP.
2. In the JustinsBook folder, open `index.html` for basic offline use. Browser storage under the file:// protocol varies; running a local server (below) is preferred.
3. Choose state, grade, subject, instructional level, topic, resource types and supports.
4. Select standards and goal templates (or enter your actual approved IEP goals without identifying student information).
5. Generate a resource bundle. Open each activity, edit its content and independently select its standards and goals. Provide a rationale and confirm review.
6. Export editable PowerPoint and Word files, printable worksheets/lesson plans, or an alignment matrix CSV.

### Publish the static PWA
The files index.html, style.css, data.js, engine.js, exports.js, app.js, sw.js, manifest.webmanifest, favicon.ico, icon.png, icon-32.png, icon-192.png, icon-512.png, icon-maskable-512.png and apple-touch-icon.png can be uploaded to any static web host (including GitHub Pages). Use HTTPS. Open the hosted URL, then choose your browser's app installation option if available. The optional AI server will not run on GitHub Pages.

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
The API key stays in the server environment, never in browser code or local storage. The local server binds to 127.0.0.1. The AI button asks for consent before transmitting the lesson topic, instructions, standards, and goal text. Do not include names, student IDs or confidential student records. API calls can incur charges. This server does not implement multi-user authentication, quotas per user, district security controls, encrypted record storage or production deployment protections. Do not expose it to the internet without a secure backend redesign.

## What's included
- Lesson plans with timed opening, explicit instruction, guided practice, independent practice, and formative assessment.
- Slide presentations, worksheets and assessment resources, with editable individual activities and scoring notes.
- 11 offline topic packs (money, fractions, addition and subtraction, multiplication and division, telling time, reading comprehension, opinion writing, traits, plant growth, handwashing and emotions).
- Other topics generate clearly labeled, editable template drafts rather than fabricated factual content. Question counts are capped by the available offline pack.
- Optional server-side AI for arbitrary-topic generation. AI responses are draft content needing educator review. Real external AI requests were not tested without credentials.
- State selector for all 50 states and Washington, DC; searchable starter standards catalog, CSV/JSON import, manual entry, and source/version metadata.
- 32 Ohio starter standards (selected math, ELA, science, and one extended ELA entry). These are paraphrased summaries and **not** a complete Ohio catalog. Other states require official imports or manual entry; the app does not automatically download current complete state catalogs.
- 41 customizable example goal templates across reading, writing, math, communication, social/emotional skills, executive functioning, adaptive/daily living, transition/vocational, and motor/access.
- Independent activity-level standard and IEP links, rationale, teacher review, bulk draft assignment, and cross-resource alignment matrix.
- Separate student and teacher export files. Student copies omit goal text, alignment references and answers; teacher files include them and label unreviewed links as drafts.
- Local browser workspace storage, JSON backup and restore.

## Standards import
Open **State standards → Import standards (CSV / JSON)**. The JSON format is an array of records:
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
CSV uses the same column names. Required: state abbreviation, grade (Pre-K, K, 1–12), one subject from the app's subject list, official code, accurate description, official HTTP(S) source and version. Kind can be General, Extended, Alternate, or Other. Up to 20,000 input rows per import; local browser storage capacity may be smaller. Duplicate code/version/type records and invalid rows are skipped. Import only material you are authorized to use, confirm its source/version, and verify the records against current state documents. Resource projects preserve a copy of the linked records so later bank changes don't silently rewrite old drafts.

Sources:
- US Department of Education state agencies: https://www.ed.gov/about/contact-us/state-contacts
- Ohio standards: https://education.ohio.gov/Topics/Learning-in-Ohio/OLS-Graphic-Sections/Learning-Standards
- Ohio mathematics (2017): https://education.ohio.gov/getattachment/Topics/Learning-in-Ohio/Mathematics/Ohio-s-Learning-Standards-in-Mathematics/MATH-Standards-2017.pdf.aspx
- Ohio ELA versions: https://education.ohio.gov/Topics/Learning-in-Ohio/English-Language-Art/English-Language-Arts-Standards
- Ohio extended standards: https://education.ohio.gov/Topics/Special-Education/Students-With-Disabilities-1
- IDEA IEP definition: https://sites.ed.gov/idea/regs/b/d/300.320

Ohio's ELA revisions were adopted in 2026, with a 2026–27 transition year and 2027–28 implementation. Verify the version your school uses. The catalog includes a small FY27 extended ELA sample and general ELA samples from the 2017 standards. Do not presume the extended sample applies to every student.

## IEP and privacy
IEP goals are individualized, not standardized state requirements. The goal bank contains examples, not official individualized goals. Customize templates and use the student's actual team-approved anonymous goal. The review flag is a teacher workflow aid, not an assurance of legal compliance or evidence of mastery. All links generated automatically are drafts. Confirm the standard version, suitability, measurable response and actual goal before marking the activity reviewed.
The app is a prototype planning tool and does not claim FERPA or IDEA compliance. Do not store personally identifying student data. Teacher exports and workspace backups may contain sensitive goal text and should not be shared with students. Store backups in an appropriate protected location.

## Validation
Core generation was exercised against the money topic and custom-topic drafts. ZIP/XML integrity and readback of DOCX and PPTX files were checked with python-docx/python-pptx, and exported CSV review data was verified. Student/teacher content separation was checked. JavaScript syntax and the local server's no-key response were checked. An end-to-end browser UI test could not be run in the build environment because the browser executable was unavailable. Test the app in your browser before relying on it.

## Credits
JustJason Designs · Kindness.exe Project · https://github.com/JustJason-Dev

Kindness is free. 🧡
