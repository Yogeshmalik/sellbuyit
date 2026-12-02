import { useLanguage } from "./locales/Language.jsx";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Suspense, lazy, useRef, useState } from "react";
import Brand from "./components/Brand.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import PageMetadata from "./components/PageMetadata.jsx";
import PageLoader from "./components/PageLoader.jsx";
import InstallApp from "./components/InstallApp.jsx";

const PlanningPage = lazy(() => import("./pages/PlanningPage.jsx"));

const ComparisonPage = lazy(() => import("./pages/ComparisonPage.jsx"));

const EducationPage = lazy(() => import("./pages/EducationPage.jsx"));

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

const navigation = [
  ["/calculator", "Stock Sale", ["/"]],
  ["/target-profit", "Target Profit"],
  ["/maximum-buy-price", "Maximum Buy"],
  ["/trade-planning", "Trade Planning", ["/sell-or-wait"]],
  ["/compare", "Compare"],
  ["/how-it-works", "How It Works"],
  ["/faq", "FAQs"],
];
function SiteHeader() {
  const { t, language, setLanguage } = useLanguage();
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const [menu, setMenu] = useState({ key: location.key, open: false });
  const mobileNavOpen = menu.key === location.key && menu.open;
  // Reset route-scoped menu state on navigation, including history traversal.
  if (menu.key !== location.key) setMenu({ key: location.key, open: false });
  const menuButton = useRef(null);
  const closeMobileNav = () => setMenu({ key: location.key, open: false });
  function handleHeaderKey(event) {
    if (event.key === "Escape" && mobileNavOpen) {
      closeMobileNav();
      menuButton.current?.focus();
    }
  }
  return (
    <header className="topbar" onKeyDown={handleHeaderKey}>
      <div className="topbar__inner">
        <Brand onClick={closeMobileNav} />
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
          ref={menuButton}
          type="button"
          aria-label={
            mobileNavOpen
              ? t("Close navigation menu")
              : t("Open navigation menu")
          }
          aria-controls="primary-navigation"
          aria-expanded={mobileNavOpen}
          onClick={() => setMenu({ key: location.key, open: !mobileNavOpen })}
        >
          <MenuIcon open={mobileNavOpen} />
        </button>
        <nav
          id="primary-navigation"
          className={`topbar__nav${mobileNavOpen ? " is-open" : ""}`}
          aria-label={t("Main navigation")}
        >
          {navigation.map(([path, label, aliases = []]) => {
            const current = pathname === path || aliases.includes(pathname);
            return (
              <Link
                key={path}
                to={path}
                onClick={closeMobileNav}
                className={current ? "active" : undefined}
                aria-current={current ? "page" : undefined}
              >
                {t(label)}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
function App() {
  const { t } = useLanguage();
  return (
    <BrowserRouter>
      <PageMetadata />
      <SiteHeader />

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
          <Route
            path="/trade-planning"
            element={<PlanningPage key="planning" />}
          />
          <Route
            path="/sell-or-wait"
            element={<PlanningPage key="wait" initialMode="wait" />}
          />
          <Route path="/compare" element={<ComparisonPage />} />
          <Route
            path="/how-it-works"
            element={<EducationPage key="guide" kind="guide" />}
          />
          <Route path="/faq" element={<EducationPage key="faq" kind="faq" />} />
          <Route
            path="/sources"
            element={<EducationPage key="sources" kind="sources" />}
          />
          <Route
            path="/privacy"
            element={<EducationPage key="privacy" kind="privacy" />}
          />
          <Route
            path="/terms"
            element={<EducationPage key="terms" kind="terms" />}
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

          <nav
            className="site-footer__resources"
            aria-label={t("Help and policies")}
          >
            <Link to="/sell-or-wait">{t("Sell Today or Wait")}</Link>
            <Link to="/how-it-works">{t("How It Works")}</Link>
            <Link to="/faq">{t("FAQs")}</Link>
            <Link to="/sources">{t("Sources & Rules")}</Link>
            <Link to="/privacy">{t("Privacy")}</Link>
            <Link to="/terms">{t("Terms")}</Link>
          </nav>

          <InstallApp />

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
