// سجل نشاط الطالب (في المتصفح فقط، بلا قاعدة بيانات): عدد مرات فتح مادة أو إنهاء اختبار في كل يوم
const KEY = "activity_log";
const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

export function recordActivity() {
  try {
    const log = JSON.parse(localStorage.getItem(KEY)) || {};
    const k = dayKey(new Date());
    log[k] = (log[k] || 0) + 1;
    // نحتفظ بآخر 30 يومًا فقط
    const keys = Object.keys(log).sort();
    while (keys.length > 30) delete log[keys.shift()];
    localStorage.setItem(KEY, JSON.stringify(log));
  } catch {}
}

/** آخر 7 أيام (الأقدم أولًا): [{date, count}] */
export function lastWeek() {
  let log = {};
  try {
    log = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {}
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    out.push({ date: d, count: log[dayKey(d)] || 0 });
  }
  return out;
}
