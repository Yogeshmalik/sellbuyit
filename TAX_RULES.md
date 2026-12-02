# Tax and statutory rules - Stage 1

See [Financial source register](docs/FINANCIAL_SOURCES.md) for individual sources, dates, and outstanding verification items. `server/rules/marketRules.js` supplies the sale-date tariff starting 2026-03-01; tax references switch independently on 2026-04-01. Qualifying Indian listed company equity delivery for resident individuals only, not ETFs, business income, derivatives, or NRIs.

| Rule               | Model                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| STT                | 0.1% buy and sell; nearest rupee estimate, excluded from capital-gain deductible expenses                                                                                   |
| Stamp duty         | 0.015% purchase only                                                                                                                                                        |
| SEBI turnover fee  | ₹10/crore on each side                                                                                                                                                      |
| NSE                | ₹306.99/crore transaction fee + ₹0.01/crore IPFT from 2026-03-01 each side                                                                                                  |
| BSE                | User-confirmed applicable category; see BROKER_RULES.md                                                                                                                     |
| GST                | 18% on eligible brokerage, exchange, SEBI, IPFT and DP fees; excludes STT and stamp duty; calculated separately by side                                                     |
| STCG               | 20% for qualifying equity; section 111A through 2026-03-31, section 196 thereafter                                                                                          |
| LTCG               | 12.5% on qualifying gains above remaining annual ₹125,000 threshold; section 112A through 2026-03-31, section 198 thereafter                                                |
| Holding            | More than 12 calendar months for LTCG; optional single purchase-date consistency check. Standard calculators use entered holdings; Trade Planning uses single-account FIFO. |
| Cess and surcharge | 4% cess on tax plus estimated surcharge; special-rate surcharge 10% above ₹50 lakh, 15% above ₹1 crore; annual context required for a meaningful estimate                   |

## Calculation and limitations

- Purchase costs: separately dated tariff if configured, or actual total and eligible deductible purchase expenses (STT excluded) from the user's statement. If no date/expenses are supplied, current sale-date tariff is used as a clearly disclosed approximation. Same broker/exchange/category assumed unless actual costs supplied. Mixed holding uses one average price and proportionally allocated eligible expenses; not lot-level FIFO.
- Capital gains = sale value minus share purchase value minus eligible acquisition/transfer expenses; STT is not deductible. Other configured charges treated as eligible for this scoped estimate; verify individual circumstances. Amounts rounded to paise at transaction/charge/tax line level; STT nearest rupee. Actual contract-note aggregation can differ.
- User-entered eligible unused STCL offsets STCG first then LTCG, LTCL offsets only LTCG; no negative tax refund or complete annual optimization. The user is responsible for eligibility, carry-forward filing conditions and excluding losses already used. Optional user-entered unused basic exemption allocations are applied after loss adjustments and before the LTCG threshold; do not double allocate or treat the guard maximum as entitlement. Other annual income is used for indicative surcharge only.
- Estimated tax does not include full annual income slab calculation, rebate, marginal relief, grandfathering, corporate actions, sections such as 54F, tax rounding for filing, or all tax-year interactions. It is not the incremental difference between two complete tax returns. Consult a CA for material decisions. Income tax is generally not withheld by the broker on ordinary resident equity sales.
- Broker proceeds = gross sale value minus selling expenses only. After-tax proceeds = broker proceeds minus estimated tax reserve. Net profit = after-tax proceeds minus total acquisition cost. Return percentage = net profit / total acquisition cost including purchase charges × 100. Target return uses the same denominator.
- Future dates use the latest configured rules only as estimates, not a prediction of future law. Source review does not certify every rate or exception. Current BSE special-category settlement offsets remain unresolved.

## Stage 5: FIFO and annual estimate

The planning endpoint uses remaining lots in credit order within a single demat account; acquisition dates determine holding period. Enter verified remaining cash cost and purchase expenses, with optional separate adjusted tax basis excluding those expenses. Sale expenses are calculated once; deductible sale expenses allocated by sold share quantity, with rounding residuals reconciled. Actual STT is excluded from deductible expense inputs. Eligible gains aggregate by short/long classification before applying the same tax estimate as Stage 1. Annual mode accepts qualifying positive gains after deductible expenses and eligible losses separately; no double counting, no automatic optimization or full return. Future-sale contexts must be independently determined. Corporate actions, acquisition-date exceptions and grandfathering require verified manual inputs.

Source: [Income Tax Department capital gains guidance](https://www.incometaxindia.gov.in/w/capital-gain) (targeted FIFO/holding review 2026-11-27; not a recertification of rates).

### Stage 9 audit (2026-12-02)

Standard qualifying equity rates are unchanged; see the scoped review and open issues in [Financial source register](docs/FINANCIAL_SOURCES.md). In simple mode the main calculators assume the full unused annual qualifying LTCG threshold, no additional tax adjustments, and estimated acquisition expenses; open advanced inputs for eligible user-supplied adjustments. Closing advanced inputs does not apply their hidden values. The same date helper now determines long-term eligibility in the main and FIFO calculators. This is a transaction estimate, not a comprehensive annual income-tax return; full annual liability and marginal relief still require independent review.
