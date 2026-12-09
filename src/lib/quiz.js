import { QUESTIONS_DATA } from "@/data/questions";
import { ALL_SUBJECTS } from "@/lib/subjects";

export const QUIZ_SIZE = 10;
export const MIX = "__mix__";
const BEST_KEY = "quiz_best";

/** المواد التي لها أسئلة فعلًا */
export const quizSubjects = () => ALL_SUBJECTS.filter((s) => (QUESTIONS_DATA[s.name] || []).length > 0);

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function poolFor(subjectName) {
  const names = subjectName === MIX ? Object.keys(QUESTIONS_DATA) : [subjectName];
  return names.flatMap((n) => (QUESTIONS_DATA[n] || []).map((item) => ({ ...item, subject: n })));
}

/** سؤال اختيار من متعدد بترتيب خيارات مخلوط */
function toMcq(item) {
  const n = (item.options.en || item.options.ar).length;
  const order = shuffle(Array.from({ length: n }, (_, i) => i));
  const pick = (arr) => (arr ? order.map((i) => arr[i]) : null);
  return {
    type: "mcq",
    subject: item.subject,
    q: item.q,
    options: { ar: pick(item.options.ar), en: pick(item.options.en) },
    correct: order.indexOf(item.correct),
  };
}

/** عبارة صح/خطأ: نصف الأسئلة بإجابتها الصحيحة والنصف بإجابة خاطئة */
function toTf(item, isTrue) {
  const n = (item.options.en || item.options.ar).length;
  const wrong = shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => i !== item.correct))[0];
  const shown = isTrue ? item.correct : wrong;
  const text = (o, i) => (o ? o[i] : null);
  return {
    type: "tf",
    subject: item.subject,
    q: item.q,
    proposed: { ar: text(item.options.ar, shown), en: text(item.options.en, shown) },
    right: { ar: text(item.options.ar, item.correct), en: text(item.options.en, item.correct) },
    isTrue,
  };
}

/** mode: "tf" | "mcq" | "mix" */
export function buildQuiz(subjectName, mode) {
  const pool = shuffle(poolFor(subjectName));
  const picked = pool.slice(0, QUIZ_SIZE);
  const tfCount = mode === "tf" ? picked.length : mode === "mix" ? Math.ceil(picked.length / 2) : 0;
  const flags = shuffle(Array.from({ length: tfCount }, (_, i) => i < Math.ceil(tfCount / 2)));
  return picked.map((item, i) => (i < tfCount ? toTf(item, flags[i]) : toMcq(item)));
}

export const isCorrect = (q, answer) => (q.type === "tf" ? answer === q.isTrue : answer === q.correct);

export function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || {};
  } catch {
    return {};
  }
}

export function saveBest(key, score) {
  try {
    const all = loadBest();
    if (!(all[key] >= score)) {
      all[key] = score;
      localStorage.setItem(BEST_KEY, JSON.stringify(all));
    }
  } catch {}
}
