/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { Portrait } from "@/components/Portrait";
import { MetaList } from "@/components/ui";
import { CHAIN, DOCS, FEATURES, FIT_CALL_URL, GROUPS, MEDIA, type Feature } from "./content";
import { AutoVideo, Prompt } from "./GuideClient";
import s from "./guide.module.css";

export const metadata: Metadata = {
  title: "מדריך פקודות Impeccable",
  description:
    "מדריך בעברית לפקודות של Impeccable, סקיל העיצוב ל-Claude Code ולסוכני קוד. לכל פקודה: מה היא עושה, מתי להשתמש בה ופרומפט לדוגמה עם כפתור העתקה, כולל סרטוני לפני ואחרי.",
  openGraph: { title: "מדריך פקודות Impeccable", locale: "he_IL", type: "article" },
};

const media = (f: string) => asset(`${MEDIA}/${f}`);
const logoVar = { "--logo": `url(${asset("/assets/logo.svg")})` } as CSSProperties;

function Logo() {
  return <span className={s.logo} role="img" aria-label="else" style={logoVar} />;
}

function DocLink({ doc }: { doc: string }) {
  return (
    <a className={s.doc} href={`${DOCS}${doc}`}>
      בתיעוד הרשמי ←
    </a>
  );
}

function FeatureMedia({ f }: { f: Feature }) {
  if (f.media === "pair") {
    return (
      <div className={s.media}>
        <div className={s.pair}>
          <figure>
            <img src={media("readme-without.webp")} alt="עמוד נחיתה של מלון בלי Impeccable" loading="lazy" />
            <span className={s.tag}>בלי</span>
          </figure>
          <figure>
            <img src={media("readme-with.webp")} alt="אותו עמוד עם Impeccable" loading="lazy" />
            <span className={`${s.tag} ${s.tagAccent}`}>עם</span>
          </figure>
        </div>
        <div className={s.cap}>אותו פרומפט, בלי Impeccable ועם Impeccable. מתוך ה-README של Impeccable ב-GitHub.</div>
      </div>
    );
  }
  return (
    <div className={s.media}>
      <AutoVideo src={media(f.media)} label={f.cap} />
      <div className={s.cap}>{f.cap}</div>
    </div>
  );
}

export default function ImpeccableGuidePage() {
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
              כל הפקודות של <span className={s.en}>Impeccable</span>, בעברית
            </h1>
            <p className={s.pix}>no more slop</p>
            <p className={s.lead}>
              Impeccable הוא סקיל עיצוב ל-Claude Code ולסוכני קוד אחרים. הוא מלמד את ה-AI לעצב כמו מעצב, ונותן לכם פקודות קצרות לכל שלב: לבנות, לבקר, לחזק, להרגיע וללטש. כאן תמצאו מה כל פקודה עושה, מתי להשתמש בה ופרומפט מוכן להעתקה.
            </p>
            <ol className={s.steps}>
              <li>
                <div>
                  <b>מתקינים פעם אחת</b>
                  <span>
                    מתוך תיקיית הפרויקט מריצים בטרמינל <code>npx impeccable install</code> וטוענים מחדש את Claude Code. אפשר גם כפלאגין: <code>/plugin marketplace add pbakaus/impeccable</code>
                  </span>
                </div>
              </li>
              <li>
                <div>
                  <b>נותנים לו קונטקסט</b>
                  <span>
                    מריצים <code>/impeccable init</code> כדי שיכיר את המוצר. הוא שומר את זה בקובץ PRODUCT.md.
                  </span>
                </div>
              </li>
              <li>
                <div>
                  <b>כותבים במילים</b>
                  <span>
                    <code>/impeccable</code> ואחריו מה רוצים, או <code>/impeccable</code> + שם פקודה + האזור. ב-Codex כותבים <code>$impeccable</code>.
                  </span>
                </div>
              </li>
            </ol>
          </div>
          <div className={s.stage}>
            <img className={s.star} src={asset("/assets/hero-star.svg")} alt="" />
            <div className={s.phone} aria-label="סרטון לפני ואחרי של עמוד הבית של KosherStay">
              <AutoVideo src={media("m8_split.mp4")} poster={media("split-poster.jpg")} />
              <span className={`${s.tag} ${s.tagTop}`}>לפני</span>
              <span className={`${s.tag} ${s.tagBottom}`}>אחרי</span>
            </div>
          </div>
        </div>
      </header>

      <section className={`${s.band} ${s.light}`} id="top3">
        <div className={s.wrap}>
          <h2>שלוש הפקודות מהריל</h2>
          <p className={s.sub}>
            הסרטונים בחלק הזה הם מהניסוי שלי על עמוד הבית של KosherStay. בתיעוד הרשמי אין סרטוני לפני ואחרי לכל פקודה, אז הראיתי על עבודה אמיתית.
          </p>
          <div className={s.feat}>
            {FEATURES.map((f) => (
              <article className={s.card} key={f.c}>
                <div>
                  <h3>{f.c}</h3>
                  <p className={s.what}>{f.what}</p>
                  <p className={s.when}>
                    <b>מתי: </b>
                    {f.when}
                  </p>
                  <Prompt text={f.p} />
                  <DocLink doc={f.doc} />
                </div>
                <FeatureMedia f={f} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${s.band} ${s.haze}`}>
        <div className={`${s.wrap} ${s.groups}`}>
          {GROUPS.map((g) => (
            <section className={s.group} id={g.id} key={g.id}>
              <h3>{g.t}</h3>
              <p>{g.s}</p>
              <div className={s.rows}>
                {g.items.map(([c, what, when, p]) => (
                  <div className={s.row} key={c}>
                    <h4>{c}</h4>
                    <p className={s.what}>{what}</p>
                    <p className={s.when}>
                      <b>מתי: </b>
                      {when}
                    </p>
                    <Prompt text={p} />
                    <DocLink doc={c} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className={`${s.band} ${s.flow} surface surface--blue`} id="flow">
        <div className={s.wrap}>
          <h2>סדר עבודה שאני ממליצה עליו</h2>
          <ol className={s.chain}>
            {CHAIN.map(([c, sm]) => (
              <li key={c}>
                <code>{c}</code>
                <small>{sm}</small>
              </li>
            ))}
          </ol>
          <div className={s.tips}>
            <div>
              <b>אזור אחד בכל פעם</b>&quot;אזור החיפוש בעמוד הבית&quot; עובד הרבה יותר טוב מ&quot;תשפר את האתר&quot;. ככל שהמטרה צרה יותר, התוצאה מדויקת יותר.
            </div>
            <div>
              <b>כתבו מה חייב להישאר</b>צבעי מותג, טקסטים, התנהגות של פיצ&apos;ר. התיעוד של Impeccable ממליץ לכתוב במפורש מה לא נוגעים בו.
            </div>
            <div>
              <b>בודקים במובייל אחרי כל שינוי</b>ובודקים שהאזורים הסמוכים עדיין מתנהגים כמו קודם. אחרי live, עוברים על השינוי בקוד כמו על כל עריכה של סוכן.
            </div>
          </div>
        </div>
      </section>

      <section className={`${s.band} ${s.cta}`} id="next">
        <div className={`${s.wrap} ${s.ctaCard}`}>
          <div>
            <p className={s.kick}>what&apos;s next</p>
            <h2>הסקיל הוא רק חלק קטן מהמסע</h2>
            <p>Impeccable עובד הכי טוב כשיש מאחוריו יסודות עיצוב ברורים: היררכיה, טיפוגרפיה, מערכת.</p>
            <p>
              והוא חלק קטן מהמסע של מעצבים בעידן החדש: לעצב טוב יותר, למצוא עבודה ולהבין את השפה החדשה. אם זה מעניין אתכם, קבעו איתי שיחת התאמה 1:1, ונראה יחד איפה אתם עומדים ב-2027.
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
          <p>
            ההסברים מבוססים על התיעוד הרשמי ב-<a href="https://impeccable.style/docs">impeccable.style</a> ועל ה-README במאגר{" "}
            <a href="https://github.com/pbakaus/impeccable">pbakaus/impeccable ב-GitHub</a>. Impeccable הוא פרויקט קוד פתוח של Paul Bakaus ברישיון Apache 2.0.
          </p>
          <p>תמונות ההשוואה של Villa Castagneto לקוחות מה-README של Impeccable (Apache 2.0). סרטוני KosherStay הם מהעבודה שלי.</p>
        </div>
      </footer>
    </main>
  );
}
