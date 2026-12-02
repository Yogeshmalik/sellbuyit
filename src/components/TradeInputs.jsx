import { useLanguage } from "../locales/Language.jsx";
import { Field } from "./FormField.jsx";
import { BROKERS } from "../../server/brokers/brokerRules.js";
import { BSE_CATEGORIES } from "../utils/bseCategories.js";

function Inputs({
  values,
  onChange,
  targetMode,
  fieldErrors,
  advanced,
  setAdvanced,
}) {
  const { t } = useLanguage();
  const error = (key) => fieldErrors[key];
  const hasAdvancedError = [
    "buyOrders",
    "sellOrders",
    "ltcgUsed",
    "annualTaxableIncome",
    "purchaseDate",
    "actualBuyCharges",
    "deductibleBuyCharges",
    "eligibleShortLoss",
    "eligibleLongLoss",
    "basicExemptionShort",
    "basicExemptionLong",
    "tickSize",
  ].some((key) => fieldErrors[key]);
  const input = (key, type = "text") => ({
    id: key,
    type,
    value: values[key],
    onChange: (event) => onChange(key, event.target.value),
  });

  return (
    <div className="form-grid">
      <Field
        label={t("Broker")}
        tip={t(
          "Choose the broker whose charges should be used. Brokerage and demat charges can differ between brokers.",
        )}
        hint={
          values.broker === "fyers"
            ? `${t("Broker tariff coverage starts on")} ${BROKERS.fyers.effectiveFrom}`
            : undefined
        }
        error={error("broker")}
      >
        <select {...input("broker")}>
          {Object.values(BROKERS).map((broker) => (
            <option key={broker.id} value={broker.id}>
              {broker.name}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label={t("Exchange")}
        tip={t(
          "Choose where the shares are traded. NSE and BSE have different exchange transaction charges.",
        )}
        error={error("exchange")}
      >
        <select {...input("exchange")}>
          <option value="NSE">NSE</option>
          <option value="BSE">BSE</option>
        </select>
      </Field>

      {values.exchange === "BSE" && (
        <Field
          label={t("BSE fee category")}
          hint={t(
            "Check the stock's BSE group and whether it is exclusive/non-exclusive in your broker or BSE scrip master.",
          )}
          tip={t(
            "BSE transaction charges depend on the stock's BSE group and, for E/F/FC/G/GC/I/W/T groups, whether the scrip is exclusive or non-exclusive. Choose the rate category that matches your stock. BSE's current master circular is the primary source for these categories and rates.",
          )}
          error={error("bseGroup")}
        >
          <select {...input("bseGroup")}>
            {BSE_CATEGORIES.map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
          </select>
        </Field>
      )}

      <Field
        label={t("Holding type")}
        tip={t(
          "For qualifying listed equity, long-term means held for more than 12 months. The optional purchase date checks a single holding, not FIFO or all tax conditions. Mixed holdings use one average buy price.",
        )}
        error={error("holdingType")}
      >
        <select {...input("holdingType")}>
          <option value="short">{t("Short Term")}</option>
          <option value="long">{t("Long Term")}</option>
          <option value="mixed">{t("Short + Long Term")}</option>
        </select>
      </Field>

      {values.holdingType === "mixed" ? (
        <>
          <Field
            label={t("Short-term shares")}
            tip={t(
              "Enter how many shares in this sale are short-term. This matters because short-term and long-term gains use different tax rates.",
            )}
            error={error("shortQuantity")}
          >
            <input inputMode="numeric" {...input("shortQuantity")} />
          </Field>
          <Field
            label={t("Long-term shares")}
            tip={t(
              "Enter the number of long-term shares sold. The annual qualifying LTCG allowance may apply.",
            )}
            error={error("longQuantity")}
          >
            <input inputMode="numeric" {...input("longQuantity")} />
          </Field>
        </>
      ) : (
        <Field
          label={t("Number of shares")}
          tip={t(
            "Enter the number of shares being sold. The quantity determines your total investment, sale value and the effect of fixed or minimum broker/demat charges. It is therefore required even when you are targeting a percentage profit.",
          )}
          error={error("quantity")}
        >
          <input inputMode="numeric" {...input("quantity")} />
        </Field>
      )}

      {targetMode !== "maximum" && (
        <Field
          label={t("Average buy price")}
          tip={t(
            "Enter the average amount you paid for one share. The calculator uses it to work out your investment and, on the Target Profit page, the rupee value of a percentage target.",
          )}
          error={error("buyPrice")}
        >
          <input inputMode="decimal" {...input("buyPrice")} />
        </Field>
      )}

      {targetMode === "maximum" && (
        <Field
          label={t("Expected selling price")}
          tip={t(
            "Enter the price you expect to receive for one share. The Maximum Buy calculator works backwards from this value to find the highest buying price that can still meet your target net return.",
          )}
          error={error("sellPrice")}
        >
          <input inputMode="decimal" {...input("sellPrice")} />
        </Field>
      )}

      {targetMode === "sale" && (
        <Field
          label={t("Selling price")}
          tip={t(
            "Enter the price at which you expect to sell one share. The calculator estimates the final amount left after configured charges and transaction-level tax.",
          )}
          error={error("sellPrice")}
        >
          <input inputMode="decimal" {...input("sellPrice")} />
        </Field>
      )}

      <Field
        label={t("Sale / expected sale date")}
        tip={t(
          "Choose the sale date. Sale tariffs are configured from 1 March 2026. Earlier purchases can use actual purchase expenses in Advanced estimation inputs. Future rules may change.",
        )}
        error={error("transactionDate")}
      >
        <input {...input("transactionDate", "date")} />
      </Field>

      <Field
        label={t("DP tariff category")}
        hint={t(
          "This matters only for brokers whose DP tariff differs by category.",
        )}
        tip={t(
          "DP means the demat-account debit charge applied when shares are sold. Depending on the broker, it may be charged once per stock/day or once per sell transaction.",
        )}
        error={error("dpCategory")}
      >
        <select {...input("dpCategory")}>
          <option value="male">{t("Male")}</option>
          <option value="female">{t("Female")}</option>
        </select>
      </Field>

      <p className="advanced-note">
        {t(
          "Simple mode assumes one buy and one sell order, the full unused LTCG allowance and no extra tax adjustments. Open advanced inputs to use your own values.",
        )}
      </p>
      <details
        className="advanced"
        open={advanced || hasAdvancedError}
        onToggle={(event) => {
          if (!hasAdvancedError) setAdvanced(event.currentTarget.open);
        }}
      >
        <summary>{t("Advanced estimation inputs")}</summary>
        <div className="advanced-grid">
          {values.holdingType !== "mixed" && (
            <Field
              label={t("Purchase date (optional)")}
              hint={
                targetMode === "maximum"
                  ? t(
                      "For a hypothetical purchase, choose a supported date on or after 1 Mar 2026.",
                    )
                  : t(
                      "Checks single-lot holding period. Earlier than 1 Mar 2026? Enter actual purchase expenses below.",
                    )
              }
              error={error("purchaseDate")}
            >
              <input {...input("purchaseDate", "date")} />
            </Field>
          )}
          {targetMode !== "maximum" && (
            <>
              <Field
                label={t("Actual purchase expenses (₹)")}
                hint={t(
                  "All purchase charges, including STT. Leave blank to estimate using the selected tariff.",
                )}
                error={error("actualBuyCharges")}
              >
                <input
                  inputMode="decimal"
                  placeholder={t("Optional")}
                  {...input("actualBuyCharges")}
                />
              </Field>
              <Field
                label={t("Deductible purchase expenses (₹)")}
                hint={t(
                  "The eligible part of actual expenses, excluding STT. Enter 0 if none. Check your statement.",
                )}
                error={error("deductibleBuyCharges")}
              >
                <input
                  inputMode="decimal"
                  placeholder={t("Optional")}
                  {...input("deductibleBuyCharges")}
                />
              </Field>
            </>
          )}
          <Field
            label={t("Order price tick size")}
            hint={t(
              "Check the stock's tick size with your broker. Unknown uses a ₹0.01 mathematical grid only.",
            )}
            error={error("tickSize")}
          >
            <select {...input("tickSize")}>
              <option value="">{t("Unknown")}</option>
              {["0.01", "0.05", "0.1", "0.5", "1", "5"].map((tick) => (
                <option key={tick} value={tick}>
                  ₹{tick}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label={t("Available short-term capital loss (₹)")}
            hint={t(
              "Only eligible, unused losses; offsets short-term gains first, then long-term gains.",
            )}
            error={error("eligibleShortLoss")}
          >
            <input
              inputMode="decimal"
              placeholder={t("Optional")}
              {...input("eligibleShortLoss")}
            />
          </Field>
          <Field
            label={t("Available long-term capital loss (₹)")}
            hint={t(
              "Only eligible, unused losses; can offset long-term gains only.",
            )}
            error={error("eligibleLongLoss")}
          >
            <input
              inputMode="decimal"
              placeholder={t("Optional")}
              {...input("eligibleLongLoss")}
            />
          </Field>
          <Field
            label={t("Unused basic exemption allocated to STCG (₹)")}
            hint={t(
              "Optional: only if eligible. Enter your already-determined unused amount, not the full slab threshold.",
            )}
            error={error("basicExemptionShort")}
          >
            <input
              inputMode="decimal"
              placeholder={t("Optional")}
              {...input("basicExemptionShort")}
            />
          </Field>
          <Field
            label={t("Unused basic exemption allocated to LTCG (₹)")}
            hint={t(
              "Do not allocate the same unused amount to both gain types. Ask your tax adviser if unsure.",
            )}
            error={error("basicExemptionLong")}
          >
            <input
              inputMode="decimal"
              placeholder={t("Optional")}
              {...input("basicExemptionLong")}
            />
          </Field>
          <Field
            label={t("Separate buy orders")}
            tip={t(
              "Enter how many separate buy orders made up this purchase. Some broker fees are charged per executed order. Because the app does not have each order's individual value, it assumes the total buy value was split equally across these orders.",
            )}
            error={error("buyOrders")}
          >
            <input inputMode="numeric" {...input("buyOrders")} />
          </Field>
          <Field
            label={t("Separate sell orders")}
            tip={t(
              "Enter how many separate sell orders made up this sale. Some brokerage and DP charges are charged per transaction/order. The calculator assumes the total sell value was split equally across these orders.",
            )}
            error={error("sellOrders")}
          >
            <input inputMode="numeric" {...input("sellOrders")} />
          </Field>
          <Field
            label={t("LTCG exemption already used")}
            tip={t(
              "Enter how much of the ₹1,25,000 annual qualifying LTCG threshold has already been used (Section 112A under the 1961 Act / Section 198 under the 2025 Act). Enter ₹0 when none has been used.",
            )}
            error={error("ltcgUsed")}
          >
            <input inputMode="decimal" {...input("ltcgUsed")} />
          </Field>
          <Field
            label={t("Annual taxable income before this sale")}
            hint={t(
              "Optional: used only for the surcharge estimate, not full annual tax.",
            )}
            tip={t(
              "Enter other taxable income for the same tax year, after other adjustments and excluding this sale and losses allocated here. Marginal relief and full annual liability are not calculated.",
            )}
            error={error("annualTaxableIncome")}
          >
            <input
              inputMode="decimal"
              placeholder={t("Optional")}
              {...input("annualTaxableIncome")}
            />
          </Field>
        </div>
      </details>
    </div>
  );
}

export default Inputs;
