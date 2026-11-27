"use client";
/**
 * The Crown Room shell. Owns scroll (Lenis smooth scroll feeding GSAP ScrollTrigger), the
 * loading screen, the thin DOM layer (shot titles, progress rail, skip / sound), drag-to-look,
 * the ambient score and the no-WebGL fallback. The 3D world itself is code-split so the
 * shop never downloads it.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useProgress } from "@react-three/drei";
import { journey, SHOTS, shotAt } from "./journey";
import { createScore, type Score } from "./score";

const World = dynamic(() => import("./scene/World"), { ssr: false });

function detectTier(): 0 | 1 | 2 {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia("(max-width: 820px)").matches || window.matchMedia("(pointer: coarse)").matches;
  if (small || (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4) return 0;
  return (nav.hardwareConcurrency ?? 8) >= 8 ? 2 : 1;
}

function hasWebGL2() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
}

export default function CrownRoom({ whatsappHref }: { whatsappHref: string }) {
  const [support, setSupport] = useState<"checking" | "yes" | "no">("checking");
  const [tier, setTier] = useState<0 | 1 | 2>(1);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [shotIndex, setShotIndex] = useState(0);
  const [sound, setSound] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [quiet, setQuiet] = useState(false);
  const [finale, setFinale] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<Score | null>(null);
  const { progress } = useProgress();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs the browser
    setSupport(hasWebGL2() ? "yes" : "no");
    setTier(detectTier());
    journey.progress = 0; journey.smooth = 0; journey.warmup = true; window.scrollTo(0, 0);
  }, []);

  // Scroll: Lenis smooths the wheel/touch, ScrollTrigger maps the track to journey.progress.
  useEffect(() => {
    if (support !== "yes") return;
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ duration: 1.5, smoothWheel: true, wheelMultiplier: 0.8, touchMultiplier: 1.4 });
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (lenis) { lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); }
    const st = ScrollTrigger.create({
      trigger: "#cr-track", start: "top top", end: "bottom bottom", scrub: true,
      onUpdate: (self) => {
        journey.progress = self.progress;
        const i = shotAt(self.progress).index;
        setShotIndex((prev) => {
          if (prev !== i) scoreRef.current?.cue(i);
          return i;
        });
        if (railRef.current) railRef.current.style.setProperty("--p", String(self.progress));
        setQuiet(self.progress > 0.9);
        setFinale(self.progress > 0.93);
      },
    });
    return () => { st.kill(); if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); } };
  }, [support]);

  // Hover label follows the cursor (read from the frame state, no re-render per frame).
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setHoverLabel((cur) => (cur === journey.hovered ? cur : journey.hovered));
      scoreRef.current?.update(journey.smooth);
      // the portal crossing: a bloom of light peaking as the camera passes through the gate
      if (flashRef.current) flashRef.current.style.opacity = String(Math.exp(-Math.pow((journey.smooth - 0.2) / 0.012, 2)) * 0.95);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const move = (e: PointerEvent) => { if (tipRef.current) tipRef.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 14}px)`; };
    window.addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, []);

  // Drag to look around (studio + crown). Pointer drags; touch uses horizontal swipes.
  useEffect(() => {
    let down = false, lx = 0, ly = 0;
    const start = (e: PointerEvent) => { if ((e.target as HTMLElement).closest(".cr-ui")) return; down = true; lx = e.clientX; ly = e.clientY; };
    const move = (e: PointerEvent) => { if (!down) return; journey.drag.x += e.clientX - lx; journey.drag.y += e.clientY - ly; lx = e.clientX; ly = e.clientY; };
    const end = () => { down = false; };
    window.addEventListener("pointerdown", start); window.addEventListener("pointermove", move); window.addEventListener("pointerup", end);
    return () => { window.removeEventListener("pointerdown", start); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); };
  }, []);

  const toggleSound = useCallback(() => {
    if (!scoreRef.current) scoreRef.current = createScore();
    const on = !sound;
    scoreRef.current?.setOn(on);
    setSound(on);
  }, [sound]);

  useEffect(() => () => scoreRef.current?.dispose(), []);

  if (support === "no") {
    return (
      <div className="cr-fallback">
        <p className="cr-eyebrow">Doreen&apos;s Hairgasm</p>
        <h1>The studio needs a newer browser</h1>
        <p>This 3D tour uses WebGL 2, which this browser doesn&apos;t support. Everything is still in the shop.</p>
        <Link className="cr-btn" href="/shop">Go to the shop</Link>
      </div>
    );
  }

  const shot = SHOTS[shotIndex];
  return (
    <div className={`cr-root${entered ? " is-entered" : ""}`}>
      {support === "yes" && <World initialTier={tier} onReady={() => setReady(true)} />}

      {/* the scroll track: its height is the length of the film */}
      <div id="cr-track" className="cr-track" aria-hidden="true">
        {SHOTS.map((s) => <section key={s.id} style={{ height: `${(s.end - s.start) * 100}%` }} />)}
      </div>

      <header className="cr-ui cr-top">
        <Link href="/" className="cr-mark" aria-label="Doreen's Hairgasm home">Doreen&apos;s <em>Hairgasm</em></Link>
        <div className="cr-top-actions">
          <button type="button" className="cr-chip" aria-pressed={sound} onClick={toggleSound}><span className="cr-long">{sound ? "Sound on" : "Sound off"}</span><span className="cr-short">{sound ? "♪ on" : "♪ off"}</span></button>
          <Link href="/shop" className="cr-chip cr-chip--solid"><span className="cr-long">Skip to shop</span><span className="cr-short">Shop</span></Link>
        </div>
      </header>

      <div className={`cr-ui cr-caption${quiet ? " is-quiet" : ""}`} key={shot.id} aria-live="polite">
        <p className="cr-eyebrow">{shot.eyebrow}</p>
        <h1 className="cr-title">{shot.title}</h1>
        <p className="cr-line">{shot.line}</p>
      </div>

      <div className={`cr-ui cr-rail${quiet ? " is-quiet" : ""}`} ref={railRef} aria-hidden="true">
        <span className="cr-rail-fill" />
        {SHOTS.map((s, i) => <span key={s.id} className={`cr-rail-tick${i <= shotIndex ? " on" : ""}`} style={{ top: `${s.start * 100}%` }}><b>{s.eyebrow}</b></span>)}
      </div>

      <div ref={flashRef} className="cr-flash" aria-hidden="true" />
      <div ref={tipRef} className={`cr-tip${hoverLabel ? " on" : ""}`} aria-hidden="true">{hoverLabel ? `${hoverLabel} →` : ""}</div>

      {/* the closing title card: the film ends on the crown, then three quiet ways in */}
      <nav className={`cr-ui cr-end${finale ? " is-on" : ""}`} aria-label="Where to next" aria-hidden={!finale}>
        <p className="cr-eyebrow">Doreen&apos;s Hairgasm · Owerri</p>
        <p className="cr-end-title">Your hair, <em>your crown.</em></p>
        <div className="cr-end-links">
          <Link href="/shop?category=wigs" tabIndex={finale ? 0 : -1}>Shop wigs</Link>
          <Link href="/services" tabIndex={finale ? 0 : -1}>Book styling</Link>
          <a href={whatsappHref} target="_blank" rel="noopener" tabIndex={finale ? 0 : -1}>WhatsApp Doreen</a>
        </div>
      </nav>

      <div className={`cr-loader${ready && entered ? " is-gone" : ""}`} role="status">
        <div className="cr-loader-inner">
          <svg viewBox="0 0 64 40" className="cr-crown" aria-hidden="true"><path d="M2 36 L6 8 L20 22 L32 2 L44 22 L58 8 L62 36 Z" /></svg>
          <p className="cr-eyebrow">The Crown Room</p>
          <p className="cr-load-pct">{ready ? "Ready" : `Preparing the studio · ${Math.round(progress)}%`}</p>
          <button type="button" className="cr-btn" disabled={!ready} onClick={() => setEntered(true)}>{ready ? "Step inside" : "Loading…"}</button>
          <p className="cr-hint">Best with sound · scroll or swipe to move · drag to look around</p>
          <Link href="/shop" className="cr-skip">Skip to the shop</Link>
        </div>
      </div>
    </div>
  );
}
