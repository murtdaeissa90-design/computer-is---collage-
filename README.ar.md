<div dir="rtl" align="right">

<div align="center">

<img src="docs/assets/icon.png" alt="Students IS" width="96" height="96" />

# Students IS

**منصة تعليمية ثنائية اللغة للطلاب الجامعيين: المحاضرات والامتحانات وأسئلة المراجعة في مكان واحد.**

جامعة البيان · كلية علوم الحاسوب وتقانة المعلومات · قسم نظم المعلومات

[![Live](https://img.shields.io/badge/Live-computer--is--collage.netlify.app-16806a?style=for-the-badge&logo=netlify&logoColor=white)](https://computer-is-collage.netlify.app)

[English](README.md) · **العربية**

</div>

---

## نبذة

تجمع Students IS المواد الدراسية لقسم نظم المعلومات (محاضرات وشيتات وامتحانات وأسئلة مراجعة) في موقع واحد قابل للبحث ومناسب للهاتف. يسجّل الطالب دخوله ويجد ما يحتاجه ويتدرّب بأسئلة الاختيار من متعدد، ويستطيع رفع ملفات تظهر للجميع بعد موافقة الأدمن فقط.

## لقطات

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home-light-ar.png" alt="الرئيسية - فاتح" width="220" /><br /><sub>الرئيسية (فاتح)</sub></td>
    <td align="center"><img src="docs/screenshots/home-dark-ar.png" alt="الرئيسية - ليلي" width="220" /><br /><sub>الرئيسية (ليلي)</sub></td>
    <td align="center"><img src="docs/screenshots/home-bottom-tabs-ar.png" alt="Bottom tab bar" width="220" /><br /><sub>Bottom tabs</sub></td>
    <td align="center"><img src="docs/screenshots/admin-overview-ar.png" alt="Admin overview" width="220" /><br /><sub>Admin overview</sub></td>
    <td align="center"><img src="docs/screenshots/assistant-light.png" alt="المساعد الزجاجي - فاتح" width="220" /><br /><sub>المساعد الزجاجي (فاتح)</sub></td>
    <td align="center"><img src="docs/screenshots/assistant-dark-ar.png" alt="المساعد الزجاجي - ليلي" width="220" /><br /><sub>المساعد الزجاجي (ليلي)</sub></td>
    <td align="center"><img src="docs/screenshots/questions-light.png" alt="أسئلة المراجعة - فاتح" width="220" /><br /><sub>أسئلة المراجعة (فاتح)</sub></td>
    <td align="center"><img src="docs/screenshots/questions-dark-ar.png" alt="أسئلة المراجعة - ليلي" width="220" /><br /><sub>أسئلة المراجعة (ليلي)</sub></td>
  </tr>
</table>

## الخطوط

الخطوط جزء من هوية المنصة: Amiri للعناوين العربية، وIBM Plex Sans Arabic للنص، وCairo للأزرار، وSora وInter وJetBrains Mono للإنجليزية والأرقام. لا تُغيَّر دون قرار صريح (انظر `CLAUDE.md`).

## المميزات

**للطلاب**
- إنشاء حساب ودخول واستعادة كلمة المرور عبر Supabase Auth، والمنصة للطلاب المسجّلين فقط.
- مواد مرتبة حسب السمستر، ولكل مادة محاضرات وامتحانات وأسئلة مراجعة.
- **أسئلة المراجعة**: اختيار من متعدد بلغتين مع تغذية راجعة فورية وحلقة نتيجة وشريط تقدّم وخلط للخيارات.
- **بحث ذكي** يتحمل الأخطاء الإملائية ويفهم العربية (الهمزات والتاء المربوطة والتشكيل) والإنجليزية.
- **مساعد** بتصميم شبه زجاجي يجيب عن أسئلة المنصة ويجلب المحاضرات والامتحانات (مبني على قواعد، مع ترقية اختيارية بـ Claude عبر Edge Function).
- رفع الطلاب للملفات (تظهر بعد موافقة الأدمن) مع إشعار عند الموافقة.
- أدوات مذاكرة: مهام والمفضلة وعدّ تنازلي للامتحانات (محفوظة في المتصفح).
- واجهة عربية (RTL) وإنجليزية (LTR) ووضع ليلي.
- **قابلة للتثبيت كتطبيق (PWA)** مع صفحة عند انقطاع الإنترنت.

**للأدمن**
- لوحة أدمن محمية: مراجعة الملفات المرفوعة والموافقة والحذف والبحث عن الطلاب.
- **لوحة إحصاءات**: الدخول والملفات المفتوحة والطلاب النشطون مع مقارنة بالفترة السابقة، ونشاط يومي وساعات الذروة وأكثر المواد والملفات، وتصدير CSV. يُستثنى نشاط الأدمن افتراضياً حتى لا تشوّه التجارب الأرقام.

## التقنيات

| الطبقة | التقنية |
|---|---|
| الواجهة | Next.js 14 (App Router) + React 18، تصدير ثابت `output: "export"` |
| الحسابات والبيانات والتخزين | Supabase (Auth + Postgres + Storage) مع Row Level Security |
| الـ API | Supabase Edge Functions (Deno / TypeScript) |
| الاستضافة والنشر | Netlify، ويُنشر عبر GitHub Actions عند كل دفع إلى `main` |
| PWA | ملف Manifest وservice worker لنفس النطاق (ملفات ثابتة وصفحة انقطاع فقط) |

## التشغيل محلياً

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # ينتج مجلد out
```

إعداد قاعدة البيانات من Supabase SQL Editor: شغّل `supabase/schema.sql` ثم `supabase/stats.sql` و`supabase/stats_v2.sql` للإحصاءات.

## ابدأ من هنا

| أريد أن... | اقرأ |
|---|---|
| أجهّز المشروع لأول مرة (Supabase + Netlify) | [docs/SETUP.md](docs/SETUP.md) |
| أضيف مادة أو رابط أو أسئلة | [docs/EDITING.md](docs/EDITING.md) |
| أفهم أين يوجد كل ملف | [docs/STRUCTURE.md](docs/STRUCTURE.md) |
| أركّب الـ API (الإشعارات والمساعد) | [docs/API.md](docs/API.md) |
| أفهم الصلاحيات والحماية | [docs/SECURITY.md](docs/SECURITY.md) |
| أحل مشكلة ظهرت | [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) |
| أعرف ما تغيّر | [CHANGELOG.md](CHANGELOG.md) |

## المطورون

**مرتضى عيسى** و**عبدالله إسماعيل**، طلاب نظم المعلومات في جامعة البيان.

© 2026 جميع الحقوق محفوظة.

</div>

### الاختبارات (تصميم مقترح)

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/quiz-list-ar.png" alt="الاختبارات" width="180" /><br /><sub>الاختبارات</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-type-ar.png" alt="نوع الاختبار" width="180" /><br /><sub>نوع الاختبار</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-tf-ar.png" alt="صح أو خطأ" width="180" /><br /><sub>صح أو خطأ</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-mcq-ar.png" alt="اختيار من متعدد" width="180" /><br /><sub>اختيار من متعدد</sub></td>
    <td align="center"><img src="docs/screenshots/quiz-result-ar.png" alt="النتيجة والتصحيح" width="180" /><br /><sub>النتيجة والتصحيح</sub></td>
  </tr>
</table>

## البنية التقنية

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/murtdaeissa90-design/computer-is---collage-) — ويكي مولَّد بالذكاء الاصطناعي لهذا المستودع، تسأله عن أي جزء من الكود.

المنصة موقع Next.js ثابت على Netlify، وخلفه Supabase (الدخول وقاعدة البيانات بسياسات RLS والتخزين ودالتان خلفيتان). المصدر: `docs/architecture.mmd`.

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

![مخطط البنية التقنية](docs/architecture.png)
