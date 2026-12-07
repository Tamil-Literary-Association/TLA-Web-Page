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
const CAMERA_TAKES = 4000; // tilted close-up along the words, then the pull-back
const HOLD_UNTIL = 6200; // when the scene starts to leave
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
    // the first letter, where the camera starts
    let first = 0;
    try {
      first = wordEls[0].getSubStringLength(0, 1);
    } catch (e) {
      /* falls back below */
    }
    let x = W / 2 - full / 2;
    return widths.map((w, i) => {
      const at = x;
      x += w + gap;
      return { x: at, w, first: i === 0 ? first || Math.min(70, w / 3) : 0 };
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

// The camera: starts very close on the first letter, tilted 45 degrees, holds
// there while the brush paints it, then one long pull-back from that letter,
// untwisting to level as it zooms out, ending on the whole scene, straight on.
//
// The path is worked out here, frame by frame, as one smooth curve: the zoom
// changes evenly to the eye (in steps of "times closer", not plain size), the
// tilt unwinds on the same curve, and the camera drifts from the letter to the
// middle of the scene in step with the zoom, so it all reads as one move.
//
// The camera has two parts, which together give that one move:
// - the body: an HTML box holding the picture, turned, moved and scaled by the
//   browser's compositor on the graphics card, so the untwist and pull-back stay
//   smooth even while the page underneath is still loading. The box is drawn
//   `depth` times the screen size and shown scaled down, so it is never
//   stretched past its own sharpness.
// - the lens: any closer than `depth`, the title is enlarged inside the drawing
//   itself, around the same point, so the letter stays perfectly sharp however
//   close it gets. Only a letter or two is in view then, so it is cheap to draw.
const TILT = -45; // degrees at the start; the title rises to the right
const CLOSEST = 14; // how close the camera starts on the first letter
const PULL_BACK = [450, CAMERA_TAKES]; // ms: zooming out and untwisting, together
const KEY_EVERY = 40; // ms between the camera's worked-out positions

// The body's closest zoom: about 3 times, less on big or dense screens so the
// box the picture is drawn in stays a sensible size for the graphics card.
function depthOf(screen) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const fits = Math.sqrt(16e6 / (screen.w * screen.h * dpr * dpr));
  return Math.max(2, Math.min(3, fits));
}

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const progress = ([from, to], t) => clamp01((t - from) / (to - from));
// gentle start off the letter, then a long, soft settle (two cubics meeting
// with the same speed at 0.3)
const easePullBack = (u) => (u < 0.3 ? 0.3 * Math.pow(u / 0.3, 3) : 1 - 0.7 * Math.pow((1 - u) / 0.7, 3));

// The picture's frame, in stage units, centred on (W / 2, H / 2) with a margin.
// Tall phone screens crop the empty sides so the words can be bigger.
const frameOf = (tall) => (tall ? { x: 104, y: 0, w: 792, h: H } : { x: -50, y: -45, w: W + 100, h: H + 90 });

// Where the box goes so that stage point (x, y) is mid-screen, `zoom` times
// closer than the wide shot and turned `tilt` degrees around the middle of
// the screen. Every shot has the same list of steps, so the browser can blend
// smoothly between any two.
function shotOf(screen, frame, depth) {
  const box = { w: screen.w * depth, h: screen.h * depth };
  const k = Math.min(box.w / frame.w, box.h / frame.h); // px per stage unit, in the box
  const ox = (box.w - k * frame.w) / 2;
  const oy = (box.h - k * frame.h) / 2;
  const cx = screen.w / 2;
  const cy = screen.h / 2;
  return (x, y, zoom, tilt = 0) => {
    const s = zoom / depth;
    const tx = -s * (ox + k * (x - frame.x));
    const ty = -s * (oy + k * (y - frame.y));
    return `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px) rotate(${tilt}deg) translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
  };
}

// The point the camera starts on: the middle of the first letter.
function focusOf(layout) {
  const y = TITLE_Y - 28;
  if (!layout) return { x: W / 2 - 300, y };
  return { x: layout[0].x + layout[0].first / 2, y };
}

// Where the camera is at time t (ms): the point mid-screen, how close, the tilt.
function cameraAt(focus, t) {
  const pull = easePullBack(progress(PULL_BACK, t));
  const zoom = Math.exp(Math.log(CLOSEST) * (1 - pull)); // evenly to the eye
  // How far out it has come (0 close .. 1 wide), measured in what is seen, so
  // the letter drifts off the middle only as the picture around it shrinks.
  const out = (1 / zoom - 1 / CLOSEST) / (1 - 1 / CLOSEST);
  return {
    x: focus.x + (W / 2 - focus.x) * out,
    y: focus.y + (H / 2 - focus.y) * out,
    zoom,
    tilt: TILT * (1 - pull),
  };
}

// Both parts' keyframes, at the same moments. The lens enlarges the drawing
// around the point the body has mid-screen, so their zooms simply multiply.
function cameraMoves(focus, shot, depth) {
  const steps = Math.ceil(CAMERA_TAKES / KEY_EVERY);
  const body = [];
  const lens = [];
  for (let i = 0; i <= steps; i++) {
    const t = Math.min(CAMERA_TAKES, i * KEY_EVERY);
    const offset = t / CAMERA_TAKES;
    const c = cameraAt(focus, t);
    const outer = Math.min(c.zoom, depth);
    const inner = c.zoom / outer;
    body.push({ offset, transform: shot(c.x, c.y, outer, c.tilt) });
    const x = c.x.toFixed(2);
    const y = c.y.toFixed(2);
    lens.push({ offset, transform: `translate(${x}px, ${y}px) scale(${inner.toFixed(4)}) translate(${-x}px, ${-y}px)` });
  }
  return { body, lens };
}

export default function Splash({ onDone }) {
  const still = useMemo(reducedMotion, []);
  // The screen and picture frame, fixed for the few seconds the scene lasts.
  const view = useMemo(() => {
    const screen = { w: window.innerWidth, h: window.innerHeight };
    const frame = frameOf(portrait());
    const depth = depthOf(screen);
    return { screen, frame, depth, shot: shotOf(screen, frame, depth), viewBox: `${frame.x} ${frame.y} ${frame.w} ${frame.h}` };
  }, []);
  const [phase, setPhase] = useState("wait"); // wait | play | exit
  const [canTapSkip, setCanTapSkip] = useState(false);
  const [layout, setLayout] = useState(null);
  const [painted, setPainted] = useState(false); // every word fully painted: masks no longer needed
  const wordRefs = useRef([]);
  const fullRef = useRef(null);
  const cameraRef = useRef(null);
  const lensRef = useRef(null);
  const cameraRolling = useRef(false);

  const leave = useCallback(() => setPhase((p) => (p === "exit" ? p : "exit")), []);

  // Start once the Tamil font and the logo are ready (or after a short wait),
  // on the next painted frame: a tab opened in the background doesn't paint,
  // so the scene waits for the visitor instead of playing to nobody.
  useEffect(() => {
    let alive = true;
    let frame = 0;
    const fontReady = document.fonts && document.fonts.load ? document.fonts.load(`84px "Heading"`, TITLE) : Promise.resolve();
    const logoReady = new Promise((resolve) => {
      const img = new Image();
      img.onload = img.onerror = resolve;
      img.src = logoUrl;
    });
    const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT));
    Promise.race([Promise.all([fontReady, logoReady]).catch(() => {}), timeout]).then(() => {
      if (!alive) return;
      setLayout(measureWords(wordRefs.current, fullRef.current));
      // let the page underneath finish its first burst of work, then roll
      const roll = () => {
        if (alive) frame = requestAnimationFrame(() => alive && setPhase("play"));
      };
      if (window.requestIdleCallback) window.requestIdleCallback(roll, { timeout: 700 });
      else roll();
    });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  // Roll the camera when the scene starts (before that first frame is painted).
  useLayoutEffect(() => {
    const body = cameraRef.current;
    const lens = lensRef.current;
    if (phase !== "play" || still || cameraRolling.current || !body || !body.animate || !lens) return;
    cameraRolling.current = true;
    const moves = cameraMoves(focusOf(layout), view.shot, view.depth);
    body.animate(moves.body, { duration: CAMERA_TAKES, fill: "both" });
    lens.animate(moves.lens, { duration: CAMERA_TAKES, fill: "both" });
  }, [phase, still, layout, view]);

  // The timeline: hold, leave, then hand the page back.
  useEffect(() => {
    if (phase === "play") {
      const tap = setTimeout(() => setCanTapSkip(true), 700);
      const dry = setTimeout(() => setPainted(true), PAINT_DONE);
      const hold = setTimeout(leave, still ? STILL_FOR : HOLD_UNTIL);
      return () => {
        clearTimeout(tap);
        clearTimeout(dry);
        clearTimeout(hold);
      };
    }
    if (phase === "exit") {
      const done = setTimeout(onDone, still ? 600 : EXIT_TAKES);
      return () => clearTimeout(done);
    }
    return undefined;
  }, [phase, still, leave, onDone]);

  // Remember it was seen; keep the page from scrolling behind it.
  useEffect(() => {
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch (e) {
      /* fine */
    }
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = before;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (["Escape", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        leave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leave]);

  // Each word (or the whole title, if it couldn't be measured) with its brush stroke.
  const strokes = layout
    ? WORDS.map((text, i) => ({ text, x: layout[i].x, w: layout[i].w, delay: WORD_START + i * WORD_EVERY }))
    : [{ text: TITLE, x: W / 2, w: 0, centred: true, delay: WORD_START, span: [110, 780] }];

  const notes = [
    { x: FLUTE_AT.x + 330, y: FLUTE_AT.y - 26, delay: 4.1, drift: -26 },
    { x: FLUTE_AT.x + 410, y: FLUTE_AT.y - 26, delay: 4.45, drift: 18, double: true },
    { x: FLUTE_AT.x + 490, y: FLUTE_AT.y - 26, delay: 4.8, drift: -14 },
  ];

  return (
    <div
      className={`tla-splash is-${phase}${still ? " is-still" : ""}`}
      role="dialog"
      aria-label="Welcome to the Tamil Literary Association, University of Moratuwa"
      onClick={() => canTapSkip && leave()}
    >
      <div className="tla-splash-door is-left" aria-hidden="true" />
      <div className="tla-splash-door is-right" aria-hidden="true" />
      <Dust />
      <div className="tla-splash-glow" aria-hidden="true" />

      <div
        className="tla-splash-camera"
        ref={cameraRef}
        style={{
          width: view.screen.w * view.depth,
          height: view.screen.h * view.depth,
          transform: view.shot(W / 2, H / 2, 1, 0), // the wide shot, until the camera rolls
        }}
      >
        <svg className="tla-splash-stage" viewBox={view.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="tlaSplashGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff1c4" />
              <stop offset="0.45" stopColor="#f2c96b" />
              <stop offset="1" stopColor="#c8932f" />
            </linearGradient>
            <linearGradient id="tlaSplashTitle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff4d0" />
              <stop offset="0.5" stopColor="#f4cf73" />
              <stop offset="1" stopColor="#c48a26" />
            </linearGradient>
            <linearGradient id="tlaSplashBamboo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6dc9c" />
              <stop offset="0.45" stopColor="#d4a251" />
              <stop offset="1" stopColor="#8a5a22" />
            </linearGradient>
            <radialGradient id="tlaSplashBronze">
              <stop offset="0.6" stopColor="#c99a3c" />
              <stop offset="1" stopColor="#8a6a22" />
            </radialGradient>
            <radialGradient id="tlaSplashTeal" cy="0.55">
              <stop offset="0.5" stopColor="#25c2c0" />
              <stop offset="1" stopColor="#0f7f8f" />
            </radialGradient>
            <radialGradient id="tlaSplashBlue" cy="0.4">
              <stop offset="0" stopColor="#3550c9" />
              <stop offset="1" stopColor="#0d1a66" />
            </radialGradient>
            <linearGradient id="tlaSplashSheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="0.65" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="tlaSplashShine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* one mask per word, so a stroke never uncovers the next word early */}
            {strokes.map((s, i) => (
              // each mask only as big as its word, which keeps it cheap to draw
              <mask
                key={i}
                id={`tlaSplashBrush${i}`}
                maskUnits="userSpaceOnUse"
                x={(s.centred ? s.span[0] : s.x) - 90}
                y={TITLE_Y - 150}
                width={(s.centred ? s.span[1] : s.w) + 180}
                height="230"
              >
                {BRISTLES.map((b, j) => (
                  <path
                    key={j}
                    className="tla-splash-brush"
                    d={s.centred ? bristlePath(s.span[0], s.span[1], b) : bristlePath(s.x, s.w, b)}
                    stroke="#fff"
                    strokeWidth={b.width}
                    strokeLinecap="round"
                    fill="none"
                    pathLength="1"
                    style={{ animationDelay: `${s.delay + b.lag}ms`, animationDuration: `${BRUSH_TAKES + b.slow}ms` }}
                  />
                ))}
              </mask>
            ))}
            <clipPath id="tlaSplashTitleClip">
              <text x={W / 2} y={TITLE_Y} textAnchor="middle" className="tla-splash-title-font">
                {TITLE}
              </text>
            </clipPath>
            <radialGradient id="tlaSplashShadow">
              <stop offset="0.55" stopColor="#000" stopOpacity="0.45" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <clipPath id="tlaSplashLogoClip">
              <circle cx="0" cy="0" r={LOGO.r - 6} />
            </clipPath>
          </defs>

          {/* hidden copies, measured to place each word */}
          <g visibility="hidden">
            {WORDS.map((word, i) => (
              <text key={word} ref={(el) => (wordRefs.current[i] = el)} x="0" y="-100" className="tla-splash-title-font">
                {word}
              </text>
            ))}
            <text ref={fullRef} x="0" y="-100" className="tla-splash-title-font">
              {TITLE}
            </text>
          </g>

          <g className="tla-splash-lens" ref={lensRef}>
            {/* 1. the title, painted on word by word, then a passing shine */}
            <g className="tla-splash-title-fill">
              {strokes.map((s, i) => (
                <g key={i} mask={painted ? undefined : `url(#tlaSplashBrush${i})`}>
                  <text x={s.x} y={TITLE_Y} textAnchor={s.centred ? "middle" : "start"} className="tla-splash-title-font">
                    {s.text}
                  </text>
                </g>
              ))}
            </g>
            <g clipPath="url(#tlaSplashTitleClip)">
              <rect className="tla-splash-shine" x="-260" y="360" width="220" height="140" fill="url(#tlaSplashShine)" />
            </g>
          </g>
        </svg>

        {/* 2. then everything else arrives together, on its own layer, which the
            graphics card fades in without redrawing it */}
        <svg
          className="tla-splash-stage tla-splash-rest"
          viewBox={view.viewBox}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <g>
            <g transform={`translate(${FEATHER_AT.x} ${FEATHER_AT.y})`}>
              <g>
                <g transform={`rotate(${FEATHER_AT.angle}) scale(${FEATHER_AT.scale})`}>
                  <g className="tla-splash-feather-sway">
                    <Feather />
                  </g>
                </g>
              </g>
            </g>
            <g transform={`translate(${FLUTE_AT.x} ${FLUTE_AT.y}) rotate(-5 ${FLUTE_LEN / 2} 0)`}>
              <g>
                <ellipse cx={FLUTE_LEN / 2} cy="16" rx={FLUTE_LEN / 2 + 10} ry="20" fill="url(#tlaSplashShadow)" />
                <Flute />
              </g>
            </g>
            {notes.map((n, i) => (
              <Note key={i} {...n} />
            ))}

            <g transform={`translate(${LOGO.x} ${LOGO.y})`}>
              <g>
                <DotRing r={LOGO.r + 30} count={36} />
                <circle cy="14" r={LOGO.r + 18} fill="url(#tlaSplashShadow)" />
                <circle r={LOGO.r + 10} fill="none" stroke="url(#tlaSplashGold)" strokeWidth="4" />
                <g className="tla-splash-logo">
                  <circle r={LOGO.r} fill="#f4f1ea" />
                  <image
                    href={logoUrl}
                    x={-LOGO.r + 4}
                    y={-LOGO.r + 4}
                    width={(LOGO.r - 4) * 2}
                    height={(LOGO.r - 4) * 2}
                    clipPath="url(#tlaSplashLogoClip)"
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              </g>
            </g>

            <g transform={`translate(${W / 2} 512)`}>
              <g className="tla-splash-rule">
                <path d="M-210,0 L-26,0 M26,0 L210,0" stroke="#e8b755" strokeWidth="2" strokeLinecap="round" />
                <path d="M0,-11 L11,0 L0,11 L-11,0 Z" fill="#e8b755" />
                <circle cx="-222" cy="0" r="3" fill="#e8b755" />
                <circle cx="222" cy="0" r="3" fill="#e8b755" />
              </g>
            </g>
            <g>
              <text x={W / 2} y="566" textAnchor="middle" className="tla-splash-sub">
                THAMIZH LITERARY ASSOCIATION
              </text>
              <text x={W / 2} y="604" textAnchor="middle" className="tla-splash-sub2">
                UNIVERSITY OF MORATUWA · SINCE 1968
              </text>
            </g>
          </g>
        </svg>
      </div>

      <button
        type="button"
        className="tla-splash-skip"
        onClick={(e) => {
          e.stopPropagation();
          leave();
        }}
      >
        Skip <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}
