import { useLanguage } from "./locales/Language.jsx";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { Suspense, lazy, useState } from "react";
import Brand from "./components/Brand.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import PageMetadata from "./components/PageMetadata.jsx";
import PageLoader from "./components/PageLoader.jsx";

const CalculatorPage = lazy(() => import("./pages/CalculatorPage.jsx"));

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r=".9" className="fill" />
    </svg>
  );
}

function MenuIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function App() {
  const { t, language, setLanguage } = useLanguage();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const closeMobileNav = () => setMobileNavOpen(false);

  return (
    <BrowserRouter>
      <PageMetadata />
      <header className="topbar">
        <div className="topbar__inner">
          <Brand />
          <select
            className="language-switch"
            aria-label="Language / भाषा"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="hinglish">Hinglish</option>
          </select>
          <button
            className="mobile-nav-toggle"
            type="button"
            aria-label={
              mobileNavOpen
                ? t("Close navigation menu")
                : t("Open navigation menu")
            }
            aria-controls="primary-navigation"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            <MenuIcon open={mobileNavOpen} />
          </button>
          <nav
            id="primary-navigation"
            className={`topbar__nav${mobileNavOpen ? " is-open" : ""}`}
            aria-label={t("Main navigation")}
          >
            <NavLink to="/calculator" onClick={closeMobileNav}>
              {t("Stock Sale")}
            </NavLink>
            <NavLink to="/target-profit" onClick={closeMobileNav}>
              {t("Target Profit")}
            </NavLink>
            <NavLink to="/maximum-buy-price" onClick={closeMobileNav}>
              {t("Maximum Buy")}
            </NavLink>
            <a href="#about" onClick={closeMobileNav}>
              {t("About")}
            </a>
          </nav>
        </div>
      </header>

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<CalculatorPage key="sale" />} />
          <Route path="/calculator" element={<CalculatorPage key="sale" />} />
          <Route
            path="/target-profit"
            element={<CalculatorPage key="target" kind="target" />}
          />
          <Route
            path="/maximum-buy-price"
            element={<CalculatorPage key="maximum" kind="maximum" />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <footer className="site-footer" id="about">
        <div className="site-footer__inner">
          {/* Top Row: Brand & Developer Credit */}
          <div className="site-footer__top">
            <Brand location="footer" />
            <a
              className="site-footer__credit"
              href="https://instagram.com/thesixftperspective"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(
                "Made by Yogesh SM on Instagram (opens in a new tab)",
              )}
            >
              <InstagramIcon />
              <span>
                {t("Made by")} <strong>Yogesh SM</strong>
              </span>
            </a>
          </div>

          {/* Bottom Row: Disclaimer & Copyright */}
          <div className="site-footer__bottom">
            <p className="site-footer__disclaimer">
              {t(
                "Estimates use configured broker charges and Indian market/tax rules. Verify final amounts against your contract note and applicable tax rules.",
              )}
            </p>
            <p className="site-footer__copyright">
              © {new Date().getFullYear()} SellBuyIt{" "}
              <span aria-hidden="true">·</span>
              {t("Trade smarter. Calculate clearer.")}
            </p>
          </div>
        </div>
      </footer>
    </BrowserRouter>
  );
}

export default App;
