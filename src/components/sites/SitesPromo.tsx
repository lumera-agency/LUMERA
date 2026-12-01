import { getTranslations } from "next-intl/server";
import { ArrowIcon } from "@/components/ui/icons/ArrowIcon";
import "./sites-promo.css";
import "@/components/promo/promo.css";
import { PROMO_FILL } from "@/components/promo/promo.js";

type T = Awaited<ReturnType<typeof getTranslations<"sites">>>;

export function PromoBar({ t, home }: { t: T; home?: string }) {
  return (
    <a className={home ? "st-promo-bar st-promo-bar--home" : "st-promo-bar"} href={home ?? "#kalkuliator"} data-promo-v={home ? "home" : "sites"} data-clarity-unmask="true">
      <span className="st-promo-bar__head">
        <b className="st-promo-bar__off">{t("promo.off")}</b>
        <span className="st-promo-bar__what">{t("promo.barWhat")}</span>
        <span className="st-promo-bar__short">{t("promo.barWhatShort")}</span>
      </span>
      <span className="st-promo-bar__line">{t("promo.barLine")}</span>
      <span className="st-promo-bar__timer" role="timer" aria-label={`${t("promo.left")} ${t("promo.until")}`}>
        <span className="st-promo-bar__left">{t("promo.left")}</span>
        <b data-promo-part="0" suppressHydrationWarning>00</b>
        <small>{t("promo.day")}</small>
        <b data-promo-part="1" suppressHydrationWarning>00</b>:<b data-promo-part="2" suppressHydrationWarning>00</b>:<b data-promo-part="3" suppressHydrationWarning>00</b>
      </span>
      <ArrowIcon />
      <span style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<script>${PROMO_FILL}</script>` }} />
    </a>
  );
}

export function PromoSave({ t }: { t: T }) {
  return (
    <p className="st-promo-save" data-promo-only="" data-clarity-unmask="true">
      <span>{t("promo.save")}</span> <b data-promo-save="" /> <span className="st-promo-save__until">· {t("promo.until")}</span>
    </p>
  );
}
