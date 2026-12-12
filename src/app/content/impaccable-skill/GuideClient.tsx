"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./guide.module.css";

/** Prompt box with a copy button. The "/impeccable <cmd>" head is set in code style. */
export function Prompt({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"idle" | "ok" | "manual">("idle");
  const m = text.match(/^(\/impeccable(?: [a-z]+)?)(.*)$/);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
      setTimeout(() => setState("idle"), 1600);
    } catch {
      if (ref.current) {
        const r = document.createRange();
        r.selectNodeContents(ref.current);
        const s = getSelection();
        s?.removeAllRanges();
        s?.addRange(r);
      }
      setState("manual");
    }
  }

  return (
    <div className={styles.prompt}>
      <p ref={ref}>
        {m ? (
          <>
            <code>{m[1]}</code>
            {m[2]}
          </>
        ) : (
          text
        )}
      </p>
      <button type="button" className={`${styles.copy} ${state === "ok" ? styles.ok : ""}`} onClick={copy}>
        {state === "ok" ? "הועתק" : state === "manual" ? "סמנו והעתיקו" : "העתקה"}
      </button>
    </div>
  );
}

/** Muted looping video that plays only while on screen; with reduced motion it shows controls instead. */
export function AutoVideo({ src, poster, label }: { src: string; poster?: string; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.controls = true;
      return;
    }
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((x) => {
          if (x.isIntersecting) v.play().catch(() => (v.controls = true));
          else v.pause();
        }),
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-label={label} />;
}
