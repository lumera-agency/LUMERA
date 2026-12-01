"use client";
import { useEffect } from "react";
import { applyPromoPrices, promoOn, startPromoTimer } from "./promo.js";

function followHeader(html: HTMLElement) {
  const header = document.querySelector<HTMLElement>(".hero header");
  const page = document.querySelector<HTMLElement>(".page");
  const headBottom = () => (header ? header.offsetTop + header.offsetHeight : 0);
  const measure = () => html.style.setProperty("--promo-head", `${headBottom()}px`);
  let frame = 0;
  const check = () => {
    frame = 0;
    if (page) html.dataset.promoHead = page.getBoundingClientRect().top <= headBottom() ? "covered" : "shown";
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(check);
  };
  measure();
  check();
  const observer = new ResizeObserver(measure);
  if (header) observer.observe(header);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", onScroll, { passive: true });
  const ready = requestAnimationFrame(() => requestAnimationFrame(() => (html.dataset.promoReady = "")));
  const stopTimer = startPromoTimer();
  return () => {
    stopTimer();
    observer.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(ready);
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", onScroll);
    html.style.removeProperty("--promo-head");
    delete html.dataset.promoHead;
    delete html.dataset.promoReady;
  };
}

export function PromoPage({ page }: { page: "home" | "sites" }) {
  useEffect(() => {
    const html = document.documentElement;
    if (!promoOn()) return;
    html.dataset.promo = page;
    const stop = page === "home" ? (applyPromoPrices(), followHeader(html)) : undefined;
    return () => {
      stop?.();
      delete html.dataset.promo;
    };
  }, [page]);
  return null;
}
