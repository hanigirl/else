/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { Portrait } from "@/components/Portrait";
import { MetaList } from "@/components/ui";
import { Prompt } from "../impaccable-skill/GuideClient";
import s from "../impaccable-skill/guide.module.css";
import { FIT_CALL_URL, NOTES, STEPS } from "./content";
import d from "./duet.module.css";

export const metadata: Metadata = {
  title: "4 צעדים ל-Claude Duet שעובד בשבילכם",
  description:
    "מדריך בעברית ל-Claude Duet: ארבעה צעדים שהופכים אותו מצ'אט לעוזר שמנהל איתכם את העבודה, וכל צעד עם הודעה מוכנה להעתקה.",
  openGraph: { title: "4 צעדים ל-Claude Duet שעובד בשבילכם", locale: "he_IL", type: "article" },
};

const logoVar = { "--logo": `url(${asset("/assets/logo.svg")})` } as CSSProperties;

function Logo() {
  return <span className={s.logo} role="img" aria-label="else" style={logoVar} />;
}

export default function ClaudeDuetGuidePage() {
  return (
    <main className={s.page}>
      <header className={`${s.band} ${s.hero} surface surface--blue`}>
        <div className={s.top} dir="ltr">
          <Logo />
          <span className={s.label}>AI can make anything. We make something else.</span>
        </div>
        <div className={`${s.wrap} ${s.heroGrid}`}>
          <div>
            <h1>
              4 צעדים שהופכים את <span className={s.en}>Claude Duet</span> לעוזר שעובד בשבילכם
            </h1>
            <p className={s.pix}>it writes first</p>
            <p className={s.lead}>
              עד היום אתם כתבתם ל-AI. <bdi>Duet</bdi> מחובר למייל, ליומן ולאפליקציות שלכם, וכשמשהו צריך אתכם, הוא כותב לכם ראשון. ארבעת הצעדים האלה הם מה שהפך אותו אצלי מצ&apos;אט לעוזר שמנהל איתי את העסק, וכל צעד מגיע עם הודעה מוכנה להעתקה.
            </p>
          </div>
          <div className={s.stage} aria-hidden="true">
            <img className={s.star} src={asset("/assets/hero-star.svg")} alt="" />
            <div className={`${s.phone} ${d.phone}`}>
              <span className={`${s.tag} ${d.phoneTag}`}>דוגמה</span>
              {NOTES.map((n) => (
                <div className={`${d.note} ${n.dim ? d.dim : ""}`} key={n.time}>
                  <b>
                    <span>Claude Duet</span>
                    <span>{n.time}</span>
                  </b>
                  {n.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section className={`${s.band} ${s.light}`}>
        <div className={s.wrap}>
          <h2>ארבעת הצעדים</h2>
          <p className={s.sub}>
            כל צעד הוא משהו שעשיתי בעצמי. מתחת לכל אחד יש הודעה שאפשר להעתיק ולשלוח לו כמו שהיא, ולמלא את מה שבסוגריים.
          </p>
          <div className={d.steps}>
            {STEPS.map((st) => (
              <article className={d.step} key={st.n}>
                <div className={d.num}>{st.n}</div>
                <h3>{st.title}</h3>
                <p className={s.what}>{st.what}</p>
                {st.how && (
                  <p className={d.how}>
                    <b>{st.how.label}</b>
                    {st.how.before}
                    <code>{st.how.code}</code>
                    {st.how.after}
                  </p>
                )}
                {st.prompts.map((p) => (
                  <div key={p.label}>
                    <div className={d.plabel}>{p.label}</div>
                    <Prompt text={p.text} />
                  </div>
                ))}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.band} ${s.cta}`} id="next">
        <div className={`${s.wrap} ${s.ctaCard}`}>
          <div>
            <p className={s.kick}>what&apos;s next</p>
            <h2>העוזר הוא רק חלק קטן מהמסע</h2>
            <p>Duet עובד הכי טוב כשיש מאחוריו תהליך עבודה ברור: מה הוא מכין, מה אתם מחליטים, ואיך זה הופך לתוצר.</p>
            <p>
              והוא חלק קטן מהמסע של מעצבים בעידן החדש: לעבוד אחרת, למצוא עבודה ולהבין את השפה החדשה. זה בדיוק מה שאנחנו בונים במעצבי העל. אם זה מעניין אתכם, קבעו איתי שיחת התאמה 1:1, ונראה יחד איפה אתם עומדים ב-2027.
            </p>
            <div className={s.meta}>
              <MetaList items={["שיחה אחד על אחד", "20 דקות", "בלי התחייבות"]} />
            </div>
            <a className={s.book} href={FIT_CALL_URL} target="_blank" rel="noopener">
              לקביעת שיחת התאמה <span aria-hidden="true">←</span>
            </a>
          </div>
          <Portrait className={s.portrait} />
        </div>
      </section>

      <footer className={`${s.band} ${s.footer} surface surface--paper`}>
        <div className={s.wrap}>
          <Logo />
          <p>ההודעות במדריך הן הנוסחים שאני משתמשת בהם בעבודה היומיומית עם Claude Duet. אפשר לשנות אותם בחופשיות.</p>
        </div>
      </footer>
    </main>
  );
}
