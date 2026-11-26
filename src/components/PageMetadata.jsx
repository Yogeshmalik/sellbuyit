import { useLanguage } from "../locales/Language.jsx";
import { translate } from "../locales/translate.js";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const origin = "https://sellbuyit.vercel.app";
const sale = {
  title: "Stock Sale Calculator | SellBuyIt",
  description:
    "Estimate Indian stock sale charges, taxes and the amount you keep after selling.",
  path: "/",
};
const pages = {
  "/trade-planning": {
    title: "Trade Planning | SellBuyIt",
    description:
      "Plan equity delivery sales using purchase lots, FIFO and hypothetical prices.",
    path: "/trade-planning",
  },
  "/sell-or-wait": {
    title: "Sell Today or Wait | SellBuyIt",
    description:
      "Compare hypothetical sale dates, tax estimates and equivalent future prices.",
    path: "/sell-or-wait",
  },
  "/compare": {
    title: "Compare brokers and exchanges | SellBuyIt",
    description:
      "Compare estimated Indian equity delivery trade costs and published broker tariffs.",
    path: "/compare",
  },
  "/how-it-works": {
    title: "How It Works | SellBuyIt",
    description:
      "Understand stock trade costs, taxes and how to use the calculators.",
    path: "/how-it-works",
  },
  "/faq": {
    title: "FAQs | SellBuyIt",
    description:
      "Answers about equity delivery, charges, tax, FIFO and settlement.",
    path: "/faq",
  },
  "/sources": {
    title: "Sources & Rules | SellBuyIt",
    description:
      "Official references, configured rule dates and calculation limitations.",
    path: "/sources",
  },
  "/privacy": {
    title: "Privacy | SellBuyIt",
    description:
      "How SellBuyIt processes calculation inputs and local preferences.",
    path: "/privacy",
  },
  "/terms": {
    title: "Terms | SellBuyIt",
    description: "Scope, limitations and terms for using SellBuyIt.",
    path: "/terms",
  },
  "/": sale,
  "/calculator": sale,
  "/target-profit": {
    title: "Target Profit Calculator | SellBuyIt",
    description:
      "Find the selling price needed to reach your desired net profit after estimated Indian equity trading charges and tax.",
    path: "/target-profit",
  },
  "/maximum-buy-price": {
    title: "Maximum Buy Price Calculator | SellBuyIt",
    description:
      "Find the highest price you can pay for a share while meeting your target net return after estimated charges and tax.",
    path: "/maximum-buy-price",
  },
};

function setMeta(attribute, name, content) {
  const node = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (node) node.setAttribute("content", content);
}

export default function PageMetadata() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
    const page = Object.hasOwn(pages, path) ? pages[path] : null;
    const title =
      translate(
        language,
        (page?.title ?? "Page not found | SellBuyIt").replace(
          " | SellBuyIt",
          "",
        ),
      ) + " | SellBuyIt";
    const description = translate(
      language,
      page?.description ?? "Find the right SellBuyIt calculator.",
    );
    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", page ? "index, follow" : "noindex, follow");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta(
      "property",
      "og:url",
      page ? origin + page.path : origin + pathname,
    );
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (!page) {
      canonical?.remove();
    } else {
      const link = canonical || document.createElement("link");
      link.rel = "canonical";
      link.href = origin + page.path;
      if (!canonical) document.head.appendChild(link);
    }
  }, [pathname, language]);
  return null;
}
