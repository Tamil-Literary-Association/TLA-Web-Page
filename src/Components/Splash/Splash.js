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
