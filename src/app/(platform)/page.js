"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { SEMESTERS, DEFAULT_SEMESTER } from "@/data/semesters";
import { ALL_SUBJECTS } from "@/lib/subjects";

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

export default function HomePage() {
  const { L, lang } = useApp();
  const [semKey, setSemKey] = useState(DEFAULT_SEMESTER);
  const [favs, setFavs] = useState([]);
  const [exam, setExam] = useState(null);

  useEffect(() => {
    setFavs(loadFavs());
    setExam(nearestExam());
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

  const sem = SEMESTERS[semKey];
  const subjects = ALL_SUBJECTS.filter((s) => s.semester === semKey).sort(
    (a, b) => favs.includes(b.name) - favs.includes(a.name)
  );

  const examSubject = exam ? ALL_SUBJECTS.find((x) => x.name === exam.name) : null;
  const favSubjects = favs.map((n) => ALL_SUBJECTS.find((x) => x.name === n)).filter(Boolean);

  return (
    <div className="container">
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
