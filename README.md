# Falvian Kemal — Networks & Systems Portfolio

An English portfolio for Muhammad Falvian Kemal Pasha, a fifth-semester Informatics student at Brawijaya University specializing in networking. Version 3.2 brings the website, accessibility labels, case studies, organizational experience, documentation, and PDF exports into one consistent English edition.

## Open the portfolio

Extract the ZIP and open **OPEN_PORTFOLIO.html** in Chrome or Edge. This standalone file includes the portfolio and PDF export without installation. To edit or deploy the website, use the source in `public/`.

## Features

- Animated network illustration with routing, observability, and security views, plus an animation pause control.
- Saved light/dark theme, reduced-motion support, active-section navigation, and reading progress.
- Profile, learning journey, project experience, education, skills, organizations, and contact sections.
- Six case studies: NETRADAR, Open5GS, Suricata IDS/IPS, multi-area OSPF, an OSPF/PBR QoS research proposal, and AnatoLab.
- Project filtering and search, detailed case-study dialogs, and visualizations of 5G lab observations.
- Interactive NETRADAR interface demo with play/pause and two simulated traffic scenarios.
- English throughout, including search, empty states, dialog controls, accessibility labels, and PDF export. Previous language preferences do not affect the interface.
- Searchable PDFs with clickable contact links, selected projects, and summary or complete formats.
- Email and profile-summary copying, with manual-copy fallback.
- Five organizational and committee experiences: HDTI, BIOS, TEKRA 2026, INTRIVIA 2026, and MAGANG GO 2026. Each includes its role, period, location, and contributions. HDTI is ongoing.
- Organizational experience in both PDF formats: one key contribution per activity in the summary, all contributions in the complete format.
- Certification filtering and carousel, automatically hidden while no credentials are listed.
- Responsive layout and print styles.

## Contact details

- Email: mfalviankp@gmail.com
- GitHub: https://github.com/mfalviankp
- LinkedIn: https://www.linkedin.com/in/falvian-pasha-729633322

## Run and validate

Use Node.js 22 or later. No additional application dependencies are required.

```powershell
npm run dev
npm run check
npm test
npm run build
npm run preview
```

The local server runs at `http://127.0.0.1:4173`. The build writes deployment files to `dist/`. Stop the development server before starting the preview server on the same port.

## Deploy to Vercel

1. Upload the project source to a GitHub repository. Keep `package.json`, `vercel.json`, `public/`, and `scripts/` at the repository root.
2. Import the repository using **Add New > Project** in Vercel.
3. Use **Framework Preset: Other**, **Build Command: npm run build**, and **Output Directory: dist**. These settings are also included in `vercel.json`.
4. Deploy and review the preview URL before sharing it with recruiters.

The website does not require a database, environment variables, or API keys. Configuration reference: https://vercel.com/docs/project-configuration/vercel-json

## Edit the content

| File | Purpose |
| --- | --- |
| `public/content.js` | English profile, website copy, case studies, and skills shared with PDF export |
| `public/identity.js` | Project display names, learning journey, experience, certifications, and organizations |
| `public/app.js` | Search, filters, theme, demo, navigation, dialogs, and copy actions |
| `public/pdf.js` | Browser-based English PDF generation |
| `public/styles.css` | Colors, layout, responsive behavior, and print styles |

Update contact information in `PROFILE`. Each project uses a single English `content` object with `title`, `desc`, `status`, `context`, `work`, `validation`, `learning`, `note`, and `results`. Keep project IDs unique and preserve their references in `PROJECT_META` and `EXPERIENCES`.

Add certifications to `CERTIFICATIONS` using `{ title, issuer, category, year, url }`. Add organizations to `ORGANIZATIONS` using `{ id, name, location, category, ongoing, period, role, points }`. Use `organization` or `committee` for `category`, an English date range for `period`, and an array of English contributions for `points`. Sections appear automatically when data is available. Evidence links must use HTTPS.

Sample English PDFs are included in `sample-pdf/` in the ZIP. The standalone HTML is a snapshot of the source. After editing, run the checks and PDF tests, then regenerate the ZIP with:

```powershell
python scripts/package.py
```

## Accuracy and privacy

- Experience is described as personal projects, academic labs, or student activities. Employment, GPA, and certifications are not invented.
- Open5GS results are credited to the team and its lab environment. The two RTT values refer to different destinations.
- The QoS/SDN project is identified as a research proposal.
- NETRADAR remains in development. Anomaly detection and automated alerts are future work. Private SSIDs, BSSIDs, MAC addresses, and personal network details are omitted.
- The portfolio demo uses synthetic values and does not connect to a visitor’s network or the NETRADAR backend.
- Names and acronyms of projects and events are retained. Organization descriptions, roles, contributions, and dates are presented in English. Literal technical identifiers from lab evidence remain unchanged.

Automated checks validate English content, assets, Vercel configuration, PDF structure, pagination, project selection, organizational contributions, and text escaping. Local QA artifacts are kept in `qa/` and are not deployed.
