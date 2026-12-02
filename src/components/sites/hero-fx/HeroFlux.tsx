"use client";
/*
 * The first screen's background (the owner, 19 Oct 2026: «сделаем чёрный и максимально так, как я сделал в промте»):
 * React Bits FluxLines on pure black, with exactly the owner's settings. The lines take the first screen (sites-hero.css
 * fades them out towards the sample site below); they stop when block 2 has slid over the pinned hero (less than 20 px of
 * it left under the topbar) and start again when it leaves. The component itself stops when the hero is off screen or the tab is
 * hidden, and shows a still with reduced motion. (19 Oct, «немного подлагивает»:) it draws at most 30 frames a second
 * (the flow is slow, so it looks the same) and at the screen's CSS pixels or below (the lines are soft glow, so the
 * canvas scaled up reads the same): about a fifth of the work on a Retina screen.
 */
import { useEffect, useState } from "react";
import FluxLines from "./FluxLines";
import { useLite } from "@/lib/lite";
import { firstShown } from "./hero-cover";

/** The first screen counts as covered once less than this much of it shows under the topbar (px; QA 19 Oct, N-05). */
const COVER_EDGE = 20;

/** The lines' colours: ember (the AI page) or black and white (the sites page, the owner, 20 Oct). */
const TONES = {
  ember: ["#f06200", "#f16300", "#f06200"],
  mono: ["#f6f6f3", "#8c8c8a", "#f6f6f3"],
};

/**
 * `under`: the block that slides over the pinned first screen; the lines rest while it covers it (the AI page: #how).
 * `tone`: the lines' colours. `still`: the lines don't answer the pointer (no magnet, no click swirl; the sites page,
 * the owner, 20 Oct: the droplet is what answers it there).
 */
export function HeroFlux({ under = "#formats, #how-m", tone = "ember", still = false }: { under?: string; tone?: keyof typeof TONES; still?: boolean } = {}) {
  const [covered, setCovered] = useState(false);
  // LITE (lib/lite): the lines are their still picture (flux-lines.css), the component makes no context. A page that
  // goes LITE while they run mounts them anew, which stops the running ones and lets their canvas go
  const lite = useLite();
  // (read once on the client: the component mounts after hydration, so the first render already knows the screen)
  const [dpr] = useState(() => (typeof matchMedia === "function" && matchMedia("(max-width: 600px)").matches ? 0.85 : 1));
  useEffect(() => {
    // (the first shown of them: on phones block 2 is not shown and «Як працюємо» follows the first screen, 2 Dec 2026)
    let next = firstShown(under);
    if (!next) return;
    const bar = document.querySelector<HTMLElement>("[data-topbar]");
    let raf = 0;
    // (N-05) covered: less than COVER_EDGE px of the first screen left under the topbar (before: only once the block's
    // top reached the screen's top, so the lines drew a strip hidden under the topbar)
    const check = () => {
      raf = 0;
      const edge = Math.max(0, bar?.getBoundingClientRect().bottom ?? 0) + COVER_EDGE;
      if (next) setCovered(next.getBoundingClientRect().top <= edge);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const onResize = () => {
      next = firstShown(under) ?? next;
      onScroll();
    };
    check();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, [under]);
  return (
    <FluxLines
      key={lite ? "still" : "live"}
      colors={TONES[tone]}
      glow={2}
      rimWidth={0.2}
      lineWidth={0.4}
      flowDirection="down"
      mouseInteraction={!still}
      clickSwirl={!still}
      speed={0.15}
      turbulence={1.2}
      sharpness={5.8}
      shimmer={1.55}
      mouseStrength={1.45}
      paused={covered}
      dpr={dpr}
      fps={30}
    />
  );
}
