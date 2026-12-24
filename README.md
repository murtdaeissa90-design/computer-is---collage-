<div align="center">

<img src="docs/assets/icon.png" alt="Students IS" width="96" height="96" />

# Students IS

**A bilingual study platform for university students: lectures, exams and review questions in one place.**

Al-Bayan University · College of Computer Science & Information Technology · Information Systems Department

[![Live](https://img.shields.io/badge/Live-computer--is--collage.netlify.app-16806a?style=for-the-badge&logo=netlify&logoColor=white)](https://computer-is-collage.netlify.app)

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-149eca?logo=react&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%7C%20Postgres%20%7C%20Storage-3ecf8e?logo=supabase&logoColor=white)
![Netlify](https://img.shields.io/badge/Hosted%20on-Netlify-00c7b7?logo=netlify&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8?logo=pwa&logoColor=white)
![CI](https://img.shields.io/badge/Deploy-GitHub%20Actions-2088ff?logo=githubactions&logoColor=white)

**English** · [العربية](README.ar.md)

</div>

---

## Overview

Students IS gathers the study material of the Information Systems department (lectures, sheets, exams and review questions) in a single, searchable, mobile-friendly site. Students sign in, find what they need, practice with multiple-choice questions and can contribute files, which appear for everyone only after an admin approves them.

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home-light-ar.png" alt="Home, light mode, Arabic" width="220" /><br /><sub>Home (light)</sub></td>
    <td align="center"><img src="docs/screenshots/home-dark-ar.png" alt="Home, dark mode, Arabic" width="220" /><br /><sub>Home (dark)</sub></td>
    <td align="center"><img src="docs/screenshots/home-bottom-tabs-ar.png" alt="Bottom tab bar" width="220" /><br /><sub>Bottom tabs</sub></td>
    <td align="center"><img src="docs/screenshots/admin-overview-ar.png" alt="Admin overview" width="220" /><br /><sub>Admin overview</sub></td>
    <td align="center"><img src="docs/screenshots/assistant-light.png" alt="Glass assistant, light mode" width="220" /><br /><sub>Glass assistant (light)</sub></td>
    <td align="center"><img src="docs/screenshots/assistant-dark-ar.png" alt="Glass assistant, dark mode, Arabic" width="220" /><br /><sub>Glass assistant (dark, Arabic)</sub></td>
    <td align="center"><img src="docs/screenshots/questions-light.png" alt="Review questions, light mode" width="220" /><br /><sub>Review questions (light)</sub></td>
    <td align="center"><img src="docs/screenshots/questions-dark-ar.png" alt="Review questions, dark mode, Arabic" width="220" /><br /><sub>Review questions (dark, Arabic)</sub></td>
  </tr>
</table>

## Fonts

Fonts are part of the platform's identity: Amiri (Arabic headings), IBM Plex Sans Arabic (body), Cairo (UI), Sora / Inter / JetBrains Mono (English and numbers). Do not change them without an explicit decision (see `CLAUDE.md`).

## Features

**For students**
- Sign up, sign in and password reset (Supabase Auth). The platform is open to signed-in students only.
- Subjects organized by semester, each with Lectures, Exams and Review Questions.
- **Review questions**: bilingual multiple choice with instant feedback, a score ring, a progress bar and shuffled options.
- **Smart search** that tolerates spelling mistakes and understands Arabic (hamza, taa marbuta, diacritics) and English.
- **Assistant**: a chat helper with a semi-glass design that answers platform questions and finds lectures and exams (rule-based, with an optional Claude upgrade through an Edge Function).
- Student uploads, published only after admin approval, with a notification when approved.
- Study tools: task list, favorites and an exam countdown (saved in the browser).
- Arabic (RTL) / English (LTR) interface and dark mode.
- **Installable as an app (PWA)** with a friendly offline page.

**For admins**
- Protected admin panel: review pending files, approve, delete and search students.
- **Analytics dashboard**: visits, files opened and active students with period-over-period comparison, daily activity, peak hours, top subjects and top files, CSV export. Admin activity is excluded by default so testing does not skew the numbers.

## Architecture

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/murtdaeissa90-design/computer-is---collage-) — an AI-generated wiki of this repository where you can ask questions about the code.

```mermaid
flowchart LR
    S([Students and admins]) --> W["Next.js static site<br/>(Netlify, PWA)"]
    W -->|Auth, queries, storage| SB[("Supabase<br/>Auth · Postgres + RLS · Storage")]
    W -->|"approve / assistant"| EF["Edge Functions<br/>(Deno / TypeScript)"]
    EF --> SB
    EF -.optional.-> AI["Anthropic API"]
    GH["GitHub<br/>push to main"] -->|GitHub Actions| W
```

Security lives in **Row Level Security** on the database, not in the browser: roles are stored in `profiles` (`student` / `admin`), students can upload only into their own private folder, and Edge Functions verify the caller on the server. See [docs/SECURITY.md](docs/SECURITY.md) (Arabic) for the full permission table.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + React 18, static export (`output: "export"`) |
| Auth, database, storage | Supabase (Auth, Postgres, Storage) with Row Level Security |
| Backend API | Supabase Edge Functions (Deno / TypeScript) |
| Hosting and deploy | Netlify, deployed by GitHub Actions on every push to `main` |
| PWA | Web App Manifest + a same-origin service worker (static assets and an offline page only) |
| Fonts | Inter, Sora, JetBrains Mono · Amiri, IBM Plex Sans Arabic, Cairo |

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

Environment variables (see `.env.example`):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_KEY=...        # publishable key only
NEXT_PUBLIC_STORAGE_BUCKET=Twix
```

> Never put a `service_role` key or any API secret in the code or in `NEXT_PUBLIC_*` variables.

Database setup, in the Supabase SQL Editor: run `supabase/schema.sql`, then `supabase/stats.sql` and `supabase/stats_v2.sql` for the analytics.

## Project structure

```
src/
  app/            pages (home, subjects, login, admin) and global styles
  components/     UI: shell, search, assistant, questions, admin, notifications
  data/           editable content: subjects, file links, questions
  lib/            Supabase client, search engine, assistant logic
public/           manifest, icons, service worker, offline page
supabase/
  schema.sql, stats.sql, stats_v2.sql, notifications.sql
  functions/      Edge Functions (approve-submission, student-assistant)
docs/             setup, editing, security and API guides (Arabic)
.github/          deploy workflow, issue and pull request templates
```

## Documentation

Guides are written in Arabic.

| I want to... | Read |
|---|---|
| Set up the project for the first time | [docs/SETUP.md](docs/SETUP.md) |
| Add subjects, links or questions | [docs/EDITING.md](docs/EDITING.md) |
| Understand the file layout | [docs/STRUCTURE.md](docs/STRUCTURE.md) |
| Install the API and assistant | [docs/API.md](docs/API.md) |
| Understand permissions and security | [docs/SECURITY.md](docs/SECURITY.md) |
| Fix a problem | [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) |
| See what changed | [CHANGELOG.md](CHANGELOG.md) |

## Deployment

Pushing to `main` runs the GitHub Actions workflow (`.github/workflows/netlify-deploy.yml`), which builds the static site and deploys it to Netlify. The `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` secrets are stored in the repository settings.

## Contributing and security

Suggestions and bug reports are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). To report a security issue privately, see [SECURITY.md](SECURITY.md).

## Authors

**Murtda Eissa** and **Abdullah Ismail**, Information Systems students at Al-Bayan University.

© 2026 All rights reserved.

### Quizzes (design preview)

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/quiz-list-ar.png" alt="Quizzes" width="180" /><br /><sub>Quizzes</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-type-ar.png" alt="Quiz type" width="180" /><br /><sub>Quiz type</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-tf-ar.png" alt="True / false" width="180" /><br /><sub>True / false</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-mcq-ar.png" alt="Multiple choice" width="180" /><br /><sub>Multiple choice</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-result-ar.png" alt="Result" width="180" /><br /><sub>Result</sub></td>
  </tr>
</table>

## Architecture

The platform is a static Next.js site on Netlify, backed by Supabase (auth, database with RLS, storage and two Edge Functions). Source: `docs/architecture.mmd`.

```mermaid
flowchart LR
  subgraph DEV["Development and delivery"]
    GH["GitHub repo<br/>main branch"]
    A1["Action: netlify-deploy<br/>npm ci, next build"]
    A2["Action: deploy-functions<br/>build catalog.json"]
    GH --> A1
    GH --> A2
  end

  subgraph CLIENT["Client: PWA on phone and desktop"]
    direction TB
    NX["Next.js 14 static export<br/>React 18, App Router"]
    PG["Pages<br/>Home, Subject, Quiz, Tasks,<br/>About, Login, Admin"]
    CMP["Shell, GlobalSearch,<br/>QuizView, ChatWidget,<br/>AdminDashboard"]
    DAT["Bundled data<br/>semesters, files,<br/>questions, aliases"]
    LS["Browser storage<br/>favorites, exam dates,<br/>tasks, quiz scores, activity"]
    NX --> PG --> CMP
    CMP --> DAT
    CMP --> LS
  end

  subgraph HOST["Hosting"]
    NF["Netlify CDN<br/>static out/ folder"]
  end

  subgraph SB["Supabase backend"]
    AU["Auth<br/>students and admin"]
    DB[("Postgres + RLS<br/>profiles, submissions,<br/>activity_log, notifications")]
    ST[("Storage<br/>Twix public bucket<br/>pending-uploads private")]
    F1["Edge Function<br/>approve-submission"]
    F2["Edge Function<br/>student-assistant"]
  end

  subgraph EXT["External services"]
    AN["Anthropic API<br/>Claude"]
    RS["Resend<br/>email, optional"]
  end

  A1 -->|deploy| NF
  NF -->|serves| NX
  A2 -->|supabase functions deploy| F1
  A2 --> F2

  CMP -->|sign in| AU
  CMP -->|read and write with RLS| DB
  CMP -->|upload and download| ST
  CMP -->|invoke with user token| F1
  CMP -->|chat with daily limit| F2

  F1 -->|move pending to approved| ST
  F1 -->|mark approved, notify| DB
  F1 -.-> RS
  F2 -->|check usage| DB
  F2 --> AN

  classDef blue fill:#2f6fe4,stroke:#173b67,color:#fff
  classDef gold fill:#f3d28a,stroke:#e3b04b,color:#2b2004
  classDef navy fill:#173b67,stroke:#0f2a4a,color:#fff
  class NX,PG,CMP,DAT,LS blue
  class DB,ST,AU navy
  class F1,F2,NF gold

  style DEV fill:#f7f9fd,stroke:#9fb4d8,color:#173b67
  style CLIENT fill:#eaf1fe,stroke:#2f6fe4,color:#173b67
  style HOST fill:#fdf6e3,stroke:#e3b04b,color:#173b67
  style SB fill:#eef2f8,stroke:#173b67,color:#173b67
  style EXT fill:#f7f9fd,stroke:#9fb4d8,color:#173b67
  classDef plain fill:#ffffff,stroke:#9fb4d8,color:#173b67
  class GH,A1,A2,AN,RS plain
```

![Architecture diagram](docs/architecture.png)
