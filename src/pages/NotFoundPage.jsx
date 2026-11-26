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
    description: "Find the most you can pay for a share.",
  },
];

export default function NotFoundPage() {
  return (
    <main className="not-found" aria-labelledby="not-found-title">
      <section className="not-found__panel">
        <span className="not-found__eyebrow">PAGE NOT FOUND</span>
        <div className="not-found__code" aria-hidden="true">
          4<span>0</span>4
        </div>
        <h1 id="not-found-title">This page doesn’t add up.</h1>
        <p>
          The page you’re looking for may have moved or the address may be
          incorrect. Your next calculation is just a click away.
        </p>
        <nav className="not-found__links" aria-label="Available calculators">
          {calculators.map(({ to, label, description }) => (
            <Link key={to} to={to} className="not-found__link">
              <span>
                <strong>{label}</strong>
                <small>{description}</small>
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
