"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "./AppProvider";
import { useAuth } from "./AuthProvider";
import GlobalSearch from "./GlobalSearch";
import NotificationBell from "./NotificationBell";
import ChatWidget from "./ChatWidget";

const Ico = ({ children }) => (
  <svg className="ni" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

/** الهيكل العام للمنصة: الهيدر، التنقل، البحث، الفوتر + حماية الصفحات بتسجيل الدخول */
export default function Shell({ children }) {
  const { L, dark, toggleDark, toggleLang, lang } = useApp();
  const { session, loading, recovery, signOut, displayName } = useAuth();
  const router = useRouter();
  const path = usePathname() || "/";

  const [showAdmin, setShowAdmin] = useState(false);
  const [more, setMore] = useState(false);
  const taps = useRef({ n: 0, t: null });

  useEffect(() => {
    if (!loading && (!session || recovery)) router.replace("/login/");
  }, [loading, session, recovery, router]);

  if (loading || !session || recovery) {
    return <div className="splash" aria-busy="true">🎓</div>;
  }

  const onLogoTap = () => {
    const s = taps.current;
    s.n += 1;
    clearTimeout(s.t);
    s.t = setTimeout(() => (s.n = 0), 3000);
    if (s.n >= 5) {
      s.n = 0;
      setShowAdmin(true);
    }
  };

  const is = (p) => (p === "/" ? path === "/" : path.startsWith(p));

  return (
    <>
      <nav aria-label={L("Main navigation", "التنقل الرئيسي")}>
        <Link href="/" className={is("/") ? "active" : ""} onClick={() => setMore(false)}>
          <Ico><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></Ico>
          <span className="nl">{L("Home", "الرئيسية")}</span>
        </Link>
        <Link href="/quiz/" className={is("/quiz") ? "active" : ""} onClick={() => setMore(false)}>
          <Ico><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" /></Ico>
          <span className="nl">{L("Quizzes", "اختبارات")}</span>
        </Link>
        <Link href="/tasks/" className={is("/tasks") ? "active" : ""} onClick={() => setMore(false)}>
          <Ico><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></Ico>
          <span className="nl">{L("Tasks", "مهامي")}</span>
        </Link>
        <NotificationBell />
        <button type="button" className="more-btn" aria-expanded={more} onClick={() => setMore((m) => !m)}>
          <Ico><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></Ico>
          <span className="nl">{L("More", "المزيد")}</span>
        </button>
        <div className={"nav-extra" + (more ? " open" : "")} onClick={() => setMore(false)}>
          <Link href="/about/" className={is("/about") ? "active" : ""}>{L("About", "حول")}</Link>
          <button type="button" onClick={toggleDark} aria-label={L("Toggle dark mode", "تبديل الوضع الليلي")}>
            {dark ? "☀️" : "🌙"}<span className="xl"> {dark ? L("Light mode", "الوضع الفاتح") : L("Dark mode", "الوضع الليلي")}</span>
          </button>
          <button type="button" onClick={toggleLang}>{lang === "ar" ? "English" : "عربي"}</button>
          <button type="button" onClick={signOut} title={displayName}>{L("Sign out", "تسجيل خروج")}</button>
        </div>
      </nav>

      <header>
        <p>{L("Information Systems Department", "قسم نظم المعلومات")} · {L("Al-Bayan University", "جامعة البيان")}</p>
        <h1>{L("Students IS Education Platform", "منصة طلاب نظم المعلومات")}</h1>
        <p>{L("College of Computer Science & IT", "كلية علوم الحاسوب وتقانة المعلومات")}</p>
      </header>

      <GlobalSearch />

      <main>{children}</main>

      <footer>
        <p id="footerLogo" onClick={onLogoTap} style={{ cursor: "default", userSelect: "none" }}>
          {L("🎓 Students IS Education Platform", "🎓 منصة طلاب نظم المعلومات")}
        </p>
        <p className="contact">
          👤 Murtda eissa | ✉️ Murtdaeissa90@gmail.com
        </p>
        <div className="credits">
          <span className="label">{L("Developed by", "تطوير وإعداد")}</span>
          <span className="names">
            {L("Murtda Eissa", "مرتضى عيسى")} <i>•</i> {L("Abdullah Ismail", "عبدالله إسماعيل")}
          </span>
        </div>
        <p>© 2026 All Rights Reserved</p>
        {showAdmin && (
          <Link href="/admin/" className="admin-link">🔑 Admin</Link>
        )}
      </footer>

      <ChatWidget />
    </>
  );
}
