import { useLanguage } from "../locales/Language.jsx";
import { Link } from "react-router-dom";
import "../styles/not-found.css";

const calculators = [
  {
    to: "/calculator",
    label: "Stock Sale",
    description: "Find out what you keep after charges and tax.",
  },
  {
    to: "/target-profit",
    label: "Target Profit",
    description: "Find the selling price you need for your goal.",
  },
  {
    to: "/maximum-buy-price",
    label: "Maximum Buy",
    description: "Estimate a buying price for your return goal.",
  },
];

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <main className="not-found" aria-labelledby="not-found-title">
      <section className="not-found__panel">
        <span className="not-found__eyebrow">{t("PAGE NOT FOUND")}</span>
        <div className="not-found__code" aria-hidden="true">
          4<span>0</span>4
        </div>
        <h1 id="not-found-title">{t("This page doesn’t add up.")}</h1>
        <p>
          {t(
            "The page you’re looking for may have moved or the address may be incorrect. Your next calculation is just a click away.",
          )}
        </p>
        <nav
          className="not-found__links"
          aria-label={t("Available calculators")}
        >
          {calculators.map(({ to, label, description }) => (
            <Link key={to} to={to} className="not-found__link">
              <span>
                <strong>{t(label)}</strong>
                <small>{t(description)}</small>
              </span>
              <span className="not-found__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
