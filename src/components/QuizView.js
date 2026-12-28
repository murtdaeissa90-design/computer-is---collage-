"use client";

import { useEffect, useState } from "react";
import { useApp } from "./AppProvider";
import { recordActivity } from "@/lib/activity";
import { QUIZ_SIZE, MIX, quizSubjects, buildQuiz, isCorrect, loadBest, saveBest } from "@/lib/quiz";

const LETTERS_AR = ["أ", "ب", "ج", "د", "هـ", "و"];
const LETTERS_EN = ["A", "B", "C", "D", "E", "F"];

export default function QuizView() {
  const { L, lang } = useApp();
  const t = (o) => (o ? o[lang] || o.en || o.ar : "");
  const letters = lang === "ar" ? LETTERS_AR : LETTERS_EN;

  const [stage, setStage] = useState("list"); // list | type | run | result
  const [subject, setSubject] = useState(null); // اسم المادة أو MIX
  const [mode, setMode] = useState("mix");
  const [quiz, setQuiz] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [sel, setSel] = useState(null);
  const [best, setBest] = useState({});

  useEffect(() => setBest(loadBest()), []);

  const subjects = quizSubjects();
  const subjectLabel = (name) => (name === MIX ? L("Mixed quiz", "اختبار مختلط") : name);

  const pickSubject = (name) => {
    setSubject(name);
    setStage("type");
  };

  const start = (sName = subject, m = mode) => {
    const q = buildQuiz(sName, m);
    if (!q.length) return;
    setQuiz(q);
    setIdx(0);
    setAnswers([]);
    setSel(null);
    setStage("run");
  };

  const next = () => {
    if (sel === null) return;
    const all = [...answers, sel];
    if (idx + 1 >= quiz.length) {
      const score = quiz.filter((q, i) => isCorrect(q, all[i])).length;
      saveBest(subject, score);
      recordActivity();
      setBest(loadBest());
      setAnswers(all);
      setStage("result");
    } else {
      setAnswers(all);
      setIdx(idx + 1);
      setSel(null);
    }
  };

  const goList = () => {
    setStage("list");
    setSubject(null);
  };

  /* ---------- القائمة ---------- */
  if (stage === "list") {
    return (
      <section className="qx">
        <div className="qx-head">
          <h1>{L("Quizzes", "الاختبارات")}</h1>
          <p>{L(`${QUIZ_SIZE} questions per quiz, with corrections at the end`, `${QUIZ_SIZE} أسئلة في كل اختبار، والتصحيح في النهاية`)}</p>
        </div>
        <button type="button" className="qx-mix" onClick={() => pickSubject(MIX)}>
          <span className="qx-n mono">{QUIZ_SIZE}</span>
          <span className="qx-mix-t">
            <strong>{L("Mixed quiz", "اختبار مختلط")}</strong>
            <small>{L("Random questions from all subjects", "أسئلة عشوائية من كل المواد")}</small>
          </span>
          <b>{L("Start", "ابدأ")}</b>
        </button>
        {subjects.map((s) => (
          <button type="button" key={s.slug} className="qx-row" onClick={() => pickSubject(s.name)}>
            <span className="qx-ico">{s.icon}</span>
            <span className="qx-row-t">
              <strong>{s.name}</strong>
              <small>{L(`${QUIZ_SIZE} questions`, `${QUIZ_SIZE} أسئلة`)}</small>
            </span>
            {best[s.name] != null ? (
              <em className="gold">{L("Best", "أفضل")}: <bdi className="mono">{best[s.name]}/{QUIZ_SIZE}</bdi></em>
            ) : (
              <em>{L("Not tried", "لم تجرّب")}</em>
            )}
          </button>
        ))}
      </section>
    );
  }

  /* ---------- اختيار نوع الاختبار ---------- */
  if (stage === "type") {
    const types = [
      { k: "tf", icon: "✓✗", t: L("True or false", "صح أو خطأ"), d: L("Judge 10 statements", "10 عبارات تحكم عليها") },
      { k: "mcq", icon: L("A B", "أ ب"), t: L("Multiple choice", "اختيار من متعدد"), d: L("10 questions, pick the right answer", "10 أسئلة، اختر الإجابة الصحيحة") },
      { k: "mix", icon: "⇄", t: L("Both together", "الاثنان معًا"), d: L("5 true/false + 5 multiple choice", "5 صح/خطأ + 5 اختيار من متعدد") },
    ];
    return (
      <section className="qx">
        <div className="qx-head">
          <h1>{subjectLabel(subject)}</h1>
          <p>{L("Choose the quiz type", "اختر نوع الاختبار")}</p>
        </div>
        {types.map((x) => (
          <button type="button" key={x.k} className={"qx-type" + (mode === x.k ? " sel" : "")} onClick={() => setMode(x.k)}>
            <span className="qx-ico">{x.icon}</span>
            <span className="qx-row-t"><strong>{x.t}</strong><small>{x.d}</small></span>
          </button>
        ))}
        <button type="button" className="qx-go" onClick={() => start()}>{L("Start quiz", "ابدأ الاختبار")}</button>
        <button type="button" className="qx-link" onClick={goList}>{L("Back", "رجوع")}</button>
      </section>
    );
  }

  /* ---------- السؤال ---------- */
  if (stage === "run") {
    const q = quiz[idx];
    const pct = (idx / quiz.length) * 100;
    return (
      <section className="qx">
        <div className="qx-prog">
          <small><span>{L(`Question ${idx + 1} of ${quiz.length}`, `السؤال ${idx + 1} من ${quiz.length}`)}</span></small>
          <div className="qx-track"><i style={{ width: pct + "%" }} /></div>
        </div>
        <div className="qx-card">
          <span className="qx-tag">{q.subject}</span>
          {q.type === "mcq" && <span className="qx-tag gold">{L("Multiple choice", "اختيار من متعدد")}</span>}
          <h2>{t(q.q)}</h2>
          {q.type === "tf" && (
            <div className="qx-ans">
              <small>{L("Proposed answer", "الإجابة المقترحة")}</small>
              {t(q.proposed)}
            </div>
          )}
        </div>
        {q.type === "tf" ? (
          <div className="qx-tf">
            <button type="button" className={"no" + (sel === false ? " on" : "")} onClick={() => setSel(false)}>✗ {L("False", "خطأ")}</button>
            <button type="button" className={"yes" + (sel === true ? " on" : "")} onClick={() => setSel(true)}>✓ {L("True", "صح")}</button>
          </div>
        ) : (
          (q.options[lang] || q.options.en || q.options.ar).map((o, i) => (
            <button type="button" key={i} className={"qx-opt" + (sel === i ? " on" : "")} onClick={() => setSel(i)}>
              <b>{letters[i]}</b>{o}
            </button>
          ))
        )}
        {q.type === "tf" && (
          <p className="qx-hint">{L("Press True if the proposed answer is correct, False if not", "اضغط صح إن كانت الإجابة المقترحة صحيحة، وخطأ إن لم تكن")}</p>
        )}
        <button type="button" className="qx-next" disabled={sel === null} onClick={next}>
          {idx + 1 >= quiz.length ? L("Finish", "إنهاء") : L("Next", "التالي")}
        </button>
      </section>
    );
  }

  /* ---------- النتيجة والتصحيح ---------- */
  const score = quiz.filter((q, i) => isCorrect(q, answers[i])).length;
  const wrong = quiz.map((q, i) => ({ q, a: answers[i], n: i + 1 })).filter((x) => !isCorrect(x.q, x.a));
  const pct = Math.round((score / quiz.length) * 100);
  const C = 2 * Math.PI * 50;
  const verdict = pct >= 90 ? L("Excellent", "ممتاز") : pct >= 70 ? L("Very good", "جيد جدًا") : pct >= 50 ? L("Good", "جيد") : L("Keep practicing", "تحتاج مراجعة");
  const yourAns = (q, a) =>
    q.type === "tf"
      ? a ? L("True", "صح") : L("False", "خطأ")
      : (q.options[lang] || q.options.en || q.options.ar)[a];
  const rightAns = (q) =>
    q.type === "tf"
      ? q.isTrue ? t(q.proposed) : t(q.right)
      : (q.options[lang] || q.options.en || q.options.ar)[q.correct];

  return (
    <section className="qx">
      <div className="qx-head"><h1>{L("Result", "النتيجة")}</h1></div>
      <div className="qx-ring">
        <svg viewBox="0 0 120 120" width="150" height="150" aria-hidden="true">
          <defs><linearGradient id="qxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e3b04b" /><stop offset="1" stopColor="#f3d28a" /></linearGradient></defs>
          <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(23,59,103,.14)" strokeWidth="14" />
          <circle cx="60" cy="60" r="50" fill="none" stroke="url(#qxg)" strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${(C * score) / quiz.length} ${C}`} transform="rotate(-90 60 60)" />
        </svg>
        <b className="mono">{score}/{quiz.length}</b>
      </div>
      <p className="qx-verdict">{verdict} — <span className="mono">{pct}%</span></p>

      {wrong.length === 0 ? (
        <p className="qx-perfect">🎉 {L("All answers are correct!", "كل إجاباتك صحيحة!")}</p>
      ) : (
        <>
          <h3 className="qx-sec">{L("Corrections", "تصحيح الأخطاء")} (<span className="mono">{wrong.length}</span>)</h3>
          {wrong.map(({ q, a, n }) => (
            <div className="qx-fix" key={n}>
              <div className="qx-fq"><span className="mono">{n})</span> {t(q.q)}{q.type === "tf" ? " " + t(q.proposed) : ""}</div>
              <div className="qx-bad">✗ {L("Your answer", "إجابتك")}: {yourAns(q, a)}</div>
              <div className="qx-good">✓ {L("Correct", "الصحيح")}: {rightAns(q)}</div>
            </div>
          ))}
        </>
      )}
      <div className="qx-btns">
        <button type="button" className="b" onClick={goList}>{L("Another quiz", "اختبار آخر")}</button>
        <button type="button" className="a" onClick={() => start()}>{L("Retry", "أعد الاختبار")}</button>
      </div>
    </section>
  );
}
