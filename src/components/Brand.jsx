import { useLanguage } from "../locales/Language.jsx";
import { Link } from "react-router-dom";

/** Shared SellBuyIt wordmark for the responsive header and footer. */
export default function Brand({ location = "header", onClick }) {
  const { t } = useLanguage();
  const isFooter = location === "footer";

  return (
    <Link
      to="/calculator"
      onClick={onClick}
      className={`brand brand--${location}`}
      aria-label={t("SellBuyIt home")}
    >
      <img className="brand__mark" src="/sellbuyit-mark.svg" alt="" />
      <span className="brand__copy">
        <span className="brand__name">
          Sell<span>Buy</span>It
        </span>
        {isFooter && (
          <span className="brand__tagline">
            {t("Trade smarter. Calculate clearer.")}
          </span>
        )}
      </span>
    </Link>
  );
}
