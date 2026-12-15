"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { SEMESTERS, DEFAULT_SEMESTER } from "@/data/semesters";
import { ALL_SUBJECTS } from "@/lib/subjects";
import { useAuth } from "@/components/AuthProvider";
import GlassDecor from "@/components/GlassDecor";
import { loadBest, QUIZ_SIZE } from "@/lib/quiz";
import { lastWeek } from "@/lib/activity";

const FAV_KEY = "fav_subjects";
const EXAM_KEY = "exam_dates";

function loadFavs() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  } catch {
    return [];
  }
}

/** أقرب امتحان قادم من المواعيد التي حفظها الطالب في المتصفح */
function nearestExam() {
  try {
    const dates = JSON.parse(localStorage.getItem(EXAM_KEY)) || {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let best = null;
    for (const [name, date] of Object.entries(dates)) {
      const days = Math.round((new Date(date + "T00:00:00") - today) / 86400000);
      if (Number.isFinite(days) && days >= 0 && (!best || days < best.days)) best = { name, date, days };
    }
    return best;
  } catch {
    return null;
  }
}

/** أفضل نتيجة اختبار وعدد المهام المتبقية (من المتصفح، بلا قاعدة بيانات) */
function loadStats() {
  let best = null;
  try {
    for (const [name, score] of Object.entries(loadBest())) {
      if (!best || score > best.score) best = { name, score };
    }
  } catch {}
  let tasksLeft = 0;
  try {
    tasksLeft = (JSON.parse(localStorage.getItem("study_tasks")) || []).filter((t) => !t.done).length;
  } catch {}
  return { best, tasksLeft };
}

export default function HomePage() {
  const { L, lang } = useApp();
  const { displayName } = useAuth();
  const [stats, setStats] = useState({ best: null, tasksLeft: 0 });
  const [week, setWeek] = useState([]);
  const [bests, setBests] = useState({});
  const [semKey, setSemKey] = useState(DEFAULT_SEMESTER);
  const [favs, setFavs] = useState([]);
  const [exam, setExam] = useState(null);

  useEffect(() => {
    setFavs(loadFavs());
    setExam(nearestExam());
    setStats(loadStats());
    setWeek(lastWeek());
    setBests(loadBest());
  }, []);

  const toggleFav = (name) => {
    const list = loadFavs();
    const i = list.indexOf(name);
    if (i === -1) list.push(name);
    else list.splice(i, 1);
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(list));
    } catch {}
    setFavs(list);
  };

  // تقدّمك: متوسط أفضل نتائجك في الاختبارات، وأعلى ثلاث مواد
  const tried = Object.entries(bests).filter(([n]) => n !== "__mix__");
  const avgPct = tried.length ? Math.round((tried.reduce((a, [, v]) => a + v, 0) / (tried.length * QUIZ_SIZE)) * 100) : 0;
  const top3 = [...tried].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const RING_C = 2 * Math.PI * 46;
  const maxDay = Math.max(1, ...week.map((d) => d.count));

  const sem = SEMESTERS[semKey];
  const subjects = ALL_SUBJECTS.filter((s) => s.semester === semKey).sort(
    (a, b) => favs.includes(b.name) - favs.includes(a.name)
  );

  const examSubject = exam ? ALL_SUBJECTS.find((x) => x.name === exam.name) : null;
  const favSubjects = favs.map((n) => ALL_SUBJECTS.find((x) => x.name === n)).filter(Boolean);

  return (
    <div className="container">
      <section className="dash">
        <GlassDecor />
        <h2 className="dash-hi">
          {L("Welcome back", "أهلاً بعودتك")}
          {displayName && !displayName.includes("@") ? "، " + displayName.split(" ")[0] : ""}
        </h2>
        <p className="dash-sub">{L("A quick look at your study progress", "نظرة سريعة على تقدّمك في الدراسة")}</p>
        <div className="dash-stats">
          <Link href="/quiz/" className="dash-tile">
            <span className="dash-ib gold">?</span>
            <small>{L("Best quiz", "أفضل نتيجة")}</small>
            <b className="mono">{stats.best ? `${stats.best.score}/${QUIZ_SIZE}` : "—"}</b>
            <em>{stats.best ? (stats.best.name === "__mix__" ? L("Mixed", "مختلط") : stats.best.name) : L("Try a quiz", "جرّب اختبارًا")}</em>
          </Link>
          <Link href="/tasks/" className="dash-tile">
            <span className="dash-ib">✓</span>
            <small>{L("Tasks left", "مهام متبقية")}</small>
            <b className="mono">{stats.tasksLeft}</b>
            <em>{L("Open tasks", "افتح مهامي")}</em>
          </Link>
          <div className="dash-tile">
            <span className="dash-ib gold">★</span>
            <small>{L("Favorites", "مفضلتي")}</small>
            <b className="mono">{favs.length}</b>
            <em>{L("subjects", "مواد")}</em>
          </div>
        </div>
      </section>
      <section className="dash-card">
        <h3>{L("Your progress", "تقدّمك في المواد")}<span>{L("From quizzes", "من الاختبارات")}</span></h3>
        <div className="dash-don">
          <div className="dash-ring">
            <svg viewBox="0 0 120 120" width="118" height="118" aria-hidden="true">
              <defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#173b67" /><stop offset="1" stopColor="#2f6fe4" /></linearGradient></defs>
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(23,59,103,.12)" strokeWidth="15" />
              <circle cx="60" cy="60" r="46" fill="none" stroke="url(#dg)" strokeWidth="15" strokeLinecap="round"
                strokeDasharray={`${(RING_C * avgPct) / 100} ${RING_C}`} transform="rotate(-90 60 60)" />
            </svg>
            <b className="mono">{avgPct}%</b>
          </div>
          <div className="dash-leg">
            {top3.length ? top3.map(([n, v], i) => (
              <div key={n}><span><i className={"c" + i} />{n}</span><b className="mono">{Math.round((v / QUIZ_SIZE) * 100)}%</b></div>
            )) : <p>{L("Take a quiz to see your progress here.", "جرّب اختبارًا ليظهر تقدّمك هنا.")}</p>}
          </div>
        </div>
      </section>

      <section className="dash-card">
        <h3>{L("Weekly activity", "نشاطك الأسبوعي")}<span>{L("Week", "أسبوع")}</span></h3>
        <div className="dash-bars">
          {week.map((d, i) => (
            <div className="dash-bw" key={i}>
              <i className={d.count >= maxDay && d.count > 0 ? "hi" : ""} style={{ height: 8 + (d.count / maxDay) * 80 }} title={String(d.count)} />
              <small>{d.date.toLocaleDateString(lang === "ar" ? "ar" : "en-GB", { weekday: "short" })}</small>
            </div>
          ))}
        </div>
      </section>

      <div className="dash-qa">
        <Link href="/quiz/" className="dash-tile"><span className="dash-ib">+</span><b>{L("New quiz", "اختبار جديد")}</b></Link>
        <Link href="/tasks/" className="dash-tile"><span className="dash-ib gold">✓</span><b>{L("My tasks", "مهامي")}</b></Link>
        <Link href="/about/" className="dash-tile"><span className="dash-ib">i</span><b>{L("About", "حول المنصة")}</b></Link>
      </div>
      {exam && examSubject && (
        <Link href={`/subject/${examSubject.slug}/`} className={"exam-next" + (exam.days <= 2 ? " urgent" : "")}>
          <div className="en-days">
            <b className="mono">{exam.days === 0 ? "!" : exam.days}</b>
            <span>{exam.days === 0 ? L("Today", "اليوم") : exam.days === 1 ? L("day", "يوم") : L("days", "يومًا")}</span>
          </div>
          <div className="en-info">
            <strong>{L("Next exam: ", "أقرب امتحان: ")}{exam.name}</strong>
            <small>
              {new Date(exam.date + "T00:00:00").toLocaleDateString(lang === "ar" ? "ar" : "en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </small>
          </div>
        </Link>
      )}

      {favSubjects.length > 0 && (
        <div className="fav-row">
          <div className="fav-row-title">⭐ {L("My favorites", "مفضلتي")}</div>
          <div className="fav-row-list">
            {favSubjects.map((x) => (
              <Link key={x.slug} href={`/subject/${x.slug}/`}>{x.name}</Link>
            ))}
          </div>
        </div>
      )}

      <div className="semester-tabs">
        {Object.entries(SEMESTERS).map(([key, sm]) => (
          <button key={key} type="button" className={"sem-btn" + (semKey === key ? " active" : "")}
            onClick={() => setSemKey(key)}>
            {lang === "ar" ? sm.tab.ar : sm.tab.en}
          </button>
        ))}
      </div>

      <div className="title">
        <h2>📚 {lang === "ar" ? sem.name.ar : sem.name.en}</h2>
      </div>
      <div className="counter">
        <span className="mono">{subjects.length}</span> {L("Academic Subjects", "مواد دراسية")}
      </div>

      {subjects.length === 0 && (
        <div className="empty">🚧 {L("Subjects for this semester will be added soon.", "سيتم إضافة مواد هذا السمستر قريباً.")}</div>
      )}

      <div className="subjects">
        {subjects.map((s) => {
          const fav = favs.includes(s.name);
          return (
            <Link key={s.slug} href={`/subject/${s.slug}/`} className="subject">
              <span
                className={"fav-star" + (fav ? " active" : "")}
                role="button"
                aria-label={L("Favorite", "تفضيل")}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleFav(s.name);
                }}
              >
                {fav ? "⭐" : "☆"}
              </span>
              <div className="icon">{s.icon}</div>
              <h3>{s.name}</h3>
              <div className="chips">
                <span>{L("Lectures", "محاضرات")}</span>
                <span>{L("Exams", "امتحانات")}</span>
                <span>{L("Questions", "أسئلة")}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
