"use client";
import { useEffect } from "react";
import { applyPromoPrices, promoOn, startPromoTimer } from "./promo.js";

export function PromoPage({ page }: { page: "home" | "sites" }) {
  useEffect(() => {
    const html = document.documentElement;
    if (!promoOn()) return;
    html.dataset.promo = page;
    if (page === "home") applyPromoPrices();
    const stopTimer = startPromoTimer();
    return () => {
      stopTimer();
      delete html.dataset.promo;
    };
  }, [page]);
  return null;
}
