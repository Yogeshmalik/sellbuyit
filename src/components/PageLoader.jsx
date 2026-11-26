import { useLanguage } from "../locales/Language.jsx";
/** Suspense fallback: only shown while a page actually needs loading. */
export default function PageLoader() {
  const { t } = useLanguage();
  return (
    <main className="page-loading" aria-label={t("Loading page")}>
      <div className="page-loader" role="status">
        <img
          src="/sellbuyit-mark.svg"
          alt=""
          width="56"
          height="56"
          className="page-loader__mark"
        />
        <span className="page-loader__name" aria-hidden="true">
          Sell<span>Buy</span>It
        </span>
        <span className="page-loader__track" aria-hidden="true" />
        <span className="page-loader__message">{t("Loading page…")}</span>
      </div>
    </main>
  );
}
