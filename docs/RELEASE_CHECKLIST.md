# SellBuyIt release checklist

This is an operator checklist, not a certification. The Stage 13 review was prepared on 2 December 2026. No financial rate, broker tariff, tax formula, or supported calculator scope was changed in this patch.

## Release gate

- [ ] Use the latest Node 24.x LTS (24.15.0 or later within 24.x); run `node --version`, `npm ci`, `npm run verify` and `npm audit --audit-level=high`. Retain the lockfile. Review all advisory findings (including lower severity) for applicability. Do not use `npm audit fix --force` to bypass review.
- [ ] Run `npm run test:browser` with local API/preview and the three installed Playwright engines. Verify the GitHub quality workflow passes. Record the commit, runtime, browser versions and actual outcomes.
- [ ] Confirm `npm run check:rules`; read current broker/exchange/government sources, resolve relevant exceptions and obtain human review before changing rules or review dates. Match synthetic and anonymised actual contract-note examples to computed charges, including historical fees and order aggregation. Do not upload actual investor documents to a third-party checker.
- [ ] Review the existing Stage 9 limitations: incomplete historical tariffs, special BSE categories, full annual tax, marginal relief, and non-global solver optimality. Independently review tax assumptions with a qualified CA before relying on estimates for filing.

## Deployment and device checks

- [ ] Deploy a preview on Vercel with Node 24.x. Directly open and refresh `/`, `/calculator`, `/target-profit`, `/maximum-buy-price`, `/trade-planning`, `/sell-or-wait`, `/compare`, `/how-it-works`, `/faq`, `/sources`, `/privacy`, `/terms`. Confirm public icons, manifest, robots, sitemap and API routes resolve to their expected content, not the SPA fallback. Unknown paths show the custom client-side 404; they may still return HTTP 200.
- [ ] Verify the expected security headers over HTTPS and `Cache-Control: no-store` for API success/error responses. Send synthetic valid JSON, malformed JSON, wrong media type and oversized requests. Confirm no stack traces or personal information appear. Vercel may reject requests before the function; inspect actual response behavior rather than assume local parity.
- [ ] Verify actual iPhone/iPad Safari focus behavior (including tapping date, number and select fields), manual zoom, touch tooltips, keyboard focus, sticky header, bottom-aligned footer and three languages. Also check Chrome, Edge, Firefox and Opera on representative devices. WebKit automation alone is not physical Safari certification.
- [ ] Generate each report using synthetic data, save through the native print dialog, inspect multipage A4 print layout, Hindi rendering, timestamps, source links, and amounts against the original result. Test CSV/PNG downloads and native share if supported. Confirm no financial figures appear in images unless selected. Verify installation via each browser's supported method and that offline calculations are not promised.
- [ ] Compare production bundle reports and measure startup/navigation on representative mobile hardware and network profiles. Record median measurements and conditions. Do not claim real-world performance improvements from source changes alone.

## Security and legal review preparation

Existing design: no dedicated financial database or analytics integration, optional local input memory, server-side validation, bounded calculations, same-origin API, no-store, security response headers and browser-local reports. No-store does not mean no hosting logs. No distributed rate limiter or enforcing CSP has been introduced. Confirm actual hosting settings and plan limits; if abuse protection or CSP is needed, test it in preview first.

- [ ] Confirm operator identity, reliable privacy contact, hosting log retention/deletion, data-processing arrangements and procedures for user requests. Review the draft Privacy and Terms with counsel under applicable Indian law, including relevant data-protection and securities rules. Do not promise regulatory approval or legal immunity.
- [ ] Confirm scope is independent educational estimates, not personalised advice, trade execution or licensed live market-data redistribution. Review broker-name usage, trademark clearance, third-party dependencies, fonts, and branding licences. Keep reports and marketing free of guaranteed-return or government-certified claims.
- [ ] Replace draft legal wording only after the operator verifies the underlying facts and a qualified reviewer approves it. Review Vercel and GitHub plan terms and quotas for the intended use.

## Stage 13 verification evidence

The dependency-free checks exercise security boundary behavior and the deployment checker with synthetic built-file fixtures. They are not evidence that the complete React application builds or renders correctly. The current review environment has Node 22.16.0, below the minimum for some locked packages, and dependency installation could not complete. Full Vitest, ESLint, production build, dependency advisories, browser integration, native PDF/install behavior and deployed Vercel checks remain release gates. Record completed local and CI outcomes here or in a release issue before deploying.

Runtime reference: https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
