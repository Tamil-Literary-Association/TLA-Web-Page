// Opening scene shown once per visit (per browser tab session) when someone
// opens the public site. "தமிழ் இலக்கிய மன்றம்" is painted on in gold, one word
// after another, as if by an unseen brush, with the camera close in on each
// word. Then the camera pulls far back, like a film studio's opening logo,
// and the rest arrives together: the logo in its gold ring, the English name,
// and a bansuri flute with a peacock feather across it, notes floating up
// from it. Then two navy doors open onto the page.
//
// - Skip: the Skip button, Esc / Enter / Space, or a tap anywhere after a moment.
// - Plays again with ?splash in the address (handy to show it off).
// - Reduced motion: a still picture that fades out.
// The page itself renders underneath the whole time, so crawlers and
// screen readers get the real content.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import logoUrl from "../../images/logo.png";
import "./splash.css";

const SEEN_KEY = "tla-splash-seen";
const TITLE = "தமிழ் இலக்கிய மன்றம்";
const WORDS = TITLE.split(" ");

// Timings (ms) - keep in step with the delays in splash.css.
const WORD_START = 300; // the first word's brush stroke
const WORD_EVERY = 700; // the next word starts this much later
const CAMERA_TAKES = 3700; // close-ups on each word, then the pull-back
const HOLD_UNTIL = 6000; // when the scene starts to leave
const EXIT_TAKES = 1500; // content lifts away, then the doors open
const STILL_FOR = 1400; // reduced motion: how long the still picture stays
const FONT_WAIT = 2500; // longest wait for the Tamil font and logo

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function shouldShowSplash(pathname, search) {
  if (typeof window === "undefined") return false;
  if (/[?&]splash\b/.test(search || "")) return true;
  try {
    if (window.sessionStorage.getItem(SEEN_KEY)) return false;
  } catch (e) {
    /* storage blocked: show it */
  }
  // Admin, photo-frame and link-in-bio pages open straight away.
  return !(pathname.startsWith("/admin") || pathname.startsWith("/frame") || pathname === "/intro");
}

// Repeatable pseudo-random numbers, so the artwork is the same on every render.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---- Peacock feather --------------------------------------------------------------
// Drawn pointing up from its quill at (0, 0); the eye sits near the top.
const FEATHER_LEN = 360;
const EYE_T = 0.8; // where the eye sits along the shaft (0 = quill, 1 = tip)
const shaftX = (t) => -10 * Math.sin(Math.PI * t * 0.9); // a gentle bow

const mix = (a, b, k) => Math.round(a + (b - a) * k);
const blend = ([r1, g1, b1], [r2, g2, b2], k) => `rgb(${mix(r1, r2, k)},${mix(g1, g2, k)},${mix(b1, b2, k)})`;
const OLIVE = [150, 160, 70];
const GREEN = [72, 150, 74];
const GOLDEN = [200, 170, 70];

function featherBarbs() {
  const rand = rng(1968);
  const barbs = [];
  const N = 74;
  for (let i = 0; i <= N; i += 1) {
    const t = 0.06 + (i / N) * 0.94;
    const x = shaftX(t);
    const y = -t * FEATHER_LEN;
    // Wispy and short low down, full around the eye, rounding off at the tip.
    const around = Math.max(0, 1 - ((t - EYE_T) / 0.24) ** 2);
    const len = t < 0.5 ? 14 + 62 * (t / 0.5) : 70 + 26 * Math.sqrt(around) - (t > 0.93 ? (t - 0.93) * 300 : 0);
    // Barbs fan more steeply upward towards the tip, so the top is rounded.
    const angle = ((28 + 52 * t ** 2) * Math.PI) / 180;
    const color = t < 0.55 ? blend(OLIVE, GREEN, t / 0.55) : blend(GREEN, GOLDEN, Math.min(1, (t - 0.55) / 0.3));
    const opacity = t < 0.45 ? 0.45 + t : 0.92;
    [-1, 1].forEach((side) => {
      const l = len * (0.9 + rand() * 0.2);
      const ex = x + side * Math.cos(angle) * l;
      const ey = y - Math.sin(angle) * l;
      const cx = x + side * Math.cos(angle) * l * 0.55;
      const cy = y - Math.sin(angle) * l * 0.35;
      barbs.push({
        d: `M${x.toFixed(1)},${y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`,
        color,
        opacity,
      });
    });
  }
  return barbs;
}

function Feather() {
  const barbs = useMemo(featherBarbs, []);
  const ex = shaftX(EYE_T);
  const ey = -EYE_T * FEATHER_LEN;
  return (
    <g className="tla-splash-feather-art">
      <g strokeWidth="1.5" fill="none" strokeLinecap="round">
        {barbs.map((b, i) => (
          <path key={i} d={b.d} stroke={b.color} opacity={b.opacity} />
        ))}
      </g>
      {/* the eye: green, bronze, brown, turquoise and a deep blue heart */}
      <g transform={`translate(${ex} ${ey})`}>
        <ellipse rx="50" ry="64" fill="#4f9a3c" opacity="0.9" />
        <ellipse rx="42" ry="54" fill="url(#tlaSplashBronze)" />
        <ellipse rx="33" ry="43" cy="4" fill="#6b3d17" />
        <ellipse rx="27" ry="36" cy="6" fill="url(#tlaSplashTeal)" />
        <path
          d="M0,-18 C-6,-28 -22,-26 -21,-8 C-20,6 -8,16 0,30 C8,16 20,6 21,-8 C22,-26 6,-28 0,-18 Z"
          fill="url(#tlaSplashBlue)"
        />
        <ellipse rx="5" ry="9" cx="-8" cy="-8" fill="#ffffff" opacity="0.35" />
        {/* the shimmer that runs across it */}
        <ellipse rx="50" ry="64" fill="url(#tlaSplashSheen)" className="tla-splash-sheen" />
      </g>
      {/* quill */}
      <path
        d={`M-2,0 Q${shaftX(0.5) - 3},${-FEATHER_LEN / 2} ${shaftX(1)},${-FEATHER_LEN} Q${shaftX(0.5) + 3},${-FEATHER_LEN / 2} 2,0 Z`}
        fill="#f3e6c4"
        stroke="#d9c38a"
        strokeWidth="0.8"
      />
    </g>
  );
}

// ---- Bansuri flute ----------------------------------------------------------------
// From (0, 0) to (FLUTE_LEN, 0), lying on its centre line.
const FLUTE_LEN = 600;
const FINGER_HOLES = [330, 370, 410, 450, 490, 530];
const BINDINGS = [14, 122, 282, 566];

function Flute() {
  return (
    <g className="tla-splash-flute-art">
      <rect x="0" y="-13" width={FLUTE_LEN} height="26" rx="13" fill="url(#tlaSplashBamboo)" />
      <rect x="6" y="-9" width={FLUTE_LEN - 12} height="4" rx="2" fill="#fff6dc" opacity="0.45" />
      {/* bamboo nodes */}
      {[205, 430].map((x) => (
        <rect key={x} x={x} y="-13" width="5" height="26" fill="#7b4c1c" opacity="0.45" />
      ))}
      {/* thread bindings in red and gold */}
      {BINDINGS.map((x) => (
        <g key={x}>
          {[0, 4, 8, 12, 16].map((o, i) => (
            <rect key={o} x={x + o} y="-14" width="3" height="28" rx="1" fill={i % 2 ? "#e8b755" : "#a3262d"} />
          ))}
        </g>
      ))}
      {/* blowing hole and finger holes */}
      <ellipse cx="80" cy="0" rx="8" ry="6" fill="#2b1708" />
      {FINGER_HOLES.map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="0" rx="6.5" ry="5.5" fill="#2b1708" />
          <ellipse cx={x} cy="-1.5" rx="4" ry="2" fill="#000" opacity="0.4" />
        </g>
      ))}
      {/* cord and tassel, swaying */}
      {/* the CSS swing would replace a transform on the same element, so the
          position sits on a wrapper */}
      <g transform={`translate(${FLUTE_LEN - 24} 12)`}>
        <g className="tla-splash-tassel">
          <path d="M0,0 C4,16 -4,30 2,46" stroke="#a3262d" strokeWidth="2.5" fill="none" />
          <circle cx="2" cy="50" r="6" fill="url(#tlaSplashGold)" />
          {[-6, -3, 0, 3, 6].map((dx) => (
            <path
              key={dx}
              d={`M2,54 Q${2 + dx},70 ${2 + dx * 1.6},86`}
              stroke="#c2303a"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>
    </g>
  );
}

// A quaver drawn as a path, so it doesn't depend on a font having the symbol.
function Note({ x, y, double, delay, drift }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="tla-splash-note" style={{ animationDelay: `${delay}s`, "--drift": `${drift}px` }}>
        <ellipse cx="0" cy="0" rx="7" ry="5" transform="rotate(-20)" fill="url(#tlaSplashGold)" />
        <rect x="5" y="-30" width="2.2" height="30" fill="#f2c96b" />
        {double ? (
          <>
            <ellipse cx="22" cy="-6" rx="7" ry="5" transform="rotate(-20 22 -6)" fill="url(#tlaSplashGold)" />
            <rect x="27" y="-36" width="2.2" height="30" fill="#f2c96b" />
            <path d="M6,-30 L29,-36 L29,-30 L6,-24 Z" fill="#f2c96b" />
          </>
        ) : (
          <path d="M7,-30 C14,-24 20,-20 14,-8 C17,-18 12,-21 7,-23 Z" fill="#f2c96b" />
        )}
      </g>
    </g>
  );
}

// Kolam-style dotted ring around the logo.
function DotRing({ r, count }) {
  return (
    <g className="tla-splash-dots">
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const big = i % 3 === 0;
        return (
          <circle
            key={i}
            cx={Math.cos(a) * r}
            cy={Math.sin(a) * r}
            r={big ? 3.4 : 1.8}
            fill="#e8b755"
            opacity={big ? 0.9 : 0.6}
          />
        );
      })}
    </g>
  );
}

// Gold dust drifting up the screen.
function Dust() {
  const motes = useMemo(() => {
    const rand = rng(42);
    return Array.from({ length: 44 }, () => ({
      left: `${(rand() * 100).toFixed(2)}%`,
      top: `${(rand() * 100).toFixed(2)}%`,
      size: `${(1.5 + rand() * 3).toFixed(1)}px`,
      dur: `${(7 + rand() * 8).toFixed(1)}s`,
      delay: `${(-rand() * 10).toFixed(1)}s`,
    }));
  }, []);
  return (
    <div className="tla-splash-dust" aria-hidden="true">
      {motes.map((m, i) => (
        <span
          key={i}
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            animationDuration: `${m.dur}, 2.6s`,
            animationDelay: `${m.delay}, ${m.delay}`,
          }}
        />
      ))}
    </div>
  );
}

// ---- The scene ----------------------------------------------------------------------

const W = 1000;
const H = 900;
const TITLE_Y = 470; // baseline of the Tamil title
const LOGO = { x: 500, y: 205, r: 128 };
// Flute below the words, the feather crossing it from below its right end and
// reaching back up-left over it, like Krishna's flute and feather.
const FLUTE_AT = { x: 200, y: 790 };
const FEATHER_AT = { x: 800, y: 866, angle: -52, scale: 0.95 };
const portrait = () => typeof window !== "undefined" && window.innerWidth / window.innerHeight < 0.8;

// Where each word of the title sits, from the hidden copies measured once the
// font has loaded. null if they can't be measured (then the title is painted
// in one stroke).
function measureWords(wordEls, fullEl) {
  try {
    const full = fullEl.getComputedTextLength();
    const widths = wordEls.map((el) => el.getComputedTextLength());
    if (!full || widths.some((w) => !w)) return null;
    const gap = (full - widths.reduce((a, b) => a + b, 0)) / Math.max(1, widths.length - 1);
    let x = W / 2 - full / 2;
    return widths.map((w) => {
      const at = x;
      x += w + gap;
      return { x: at, w };
    });
  } catch (e) {
    return null;
  }
}

// The brush: a band of overlapping bristle strokes swept left to right across a
// word, each a little ahead or behind the others, so the painted edge is ragged
// like a real brush. Plain strokes (no SVG filter), so it stays cheap to draw
// while the camera moves.
const BRISTLES = (() => {
  const rand = rng(7);
  return Array.from({ length: 15 }, (_, i) => ({
    dy: -92 + i * 12.5, // from above the tallest letters to below the lowest marks
    width: 20 + rand() * 10,
    lag: Math.round(rand() * 110), // ms behind the brush's start
    slow: Math.round(rand() * 120), // ms longer to cross
    wave: (rand() - 0.5) * 14,
  }));
})();

const bristlePath = (x, w, b) => {
  const y = TITLE_Y - 30 + b.dy;
  return `M${x - 50},${y} Q${x + w / 2},${y + b.wave} ${x + w + 50},${y - b.wave / 2}`;
};
const BRUSH_TAKES = 720; // ms for the brush to cross one word
// When the last bristle has crossed the last word.
const PAINT_DONE = WORD_START + (WORDS.length - 1) * WORD_EVERY + BRUSH_TAKES + 120 + 110 + 80;

// The camera: starts close on the first word and glides steadily along the
// title as each word is painted (no stops), easing slowly back, then a long,
// smooth pull-back to the whole scene.
//
// It moves an HTML box holding the picture, not the SVG inside it, so the
// browser's compositor runs it on the graphics card: it stays smooth even
// while the page underneath is still loading. The box is drawn DEPTH times the
// screen size and shown scaled down, so the close-ups stay sharp.
const DEPTH = 2.6;
const PULL_BACK_AT = 2450; // ms

// The picture's frame, in stage units, centred on (W / 2, H / 2) with a margin.
// Tall phone screens crop the empty sides so the words can be bigger.
const frameOf = (tall) => (tall ? { x: 104, y: 0, w: 792, h: H } : { x: -50, y: -45, w: W + 100, h: H + 90 });

// Where the box goes so that stage point (x, y) is mid-screen, `zoom` times
// closer than the wide shot.
function shotOf(screen, frame) {
  const box = { w: screen.w * DEPTH, h: screen.h * DEPTH };
  const k = Math.min(box.w / frame.w, box.h / frame.h); // px per stage unit, in the box
  const ox = (box.w - k * frame.w) / 2;
  const oy = (box.h - k * frame.h) / 2;
  return (x, y, zoom) => {
    const s = zoom / DEPTH;
    const tx = screen.w / 2 - s * (ox + k * (x - frame.x));
    const ty = screen.h / 2 - s * (oy + k * (y - frame.y));
    return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
  };
}

function cameraMoves(layout, shot) {
  const y = TITLE_Y - 28;
  const pullBack = { offset: PULL_BACK_AT / CAMERA_TAKES, easing: "cubic-bezier(0.55, 0, 0.15, 1)" };
  const wide = { offset: 1, transform: shot(W / 2, H / 2, 1) };
  if (!layout) {
    return [
      { offset: 0, transform: shot(W / 2 - 120, y, 2.6), easing: "linear" },
      { ...pullBack, transform: shot(W / 2 + 120, y, 2.2) },
      wide,
    ];
  }
  // one smooth track from just before the first word to just past the last
  const from = layout[0].x + Math.min(120, layout[0].w / 2);
  const last = layout[layout.length - 1];
  const to = last.x + last.w - Math.min(120, last.w / 2);
  return [
    { offset: 0, transform: shot(from, y, 2.9), easing: "cubic-bezier(0.3, 0, 0.7, 1)" },
    { ...pullBack, transform: shot(to, y, 2.4) },
    wide,
  ];
}
