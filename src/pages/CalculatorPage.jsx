import ScenarioHistory from "../components/ScenarioHistory.jsx";
import ReportActions from "../reports/ReportActions.jsx";
import ScenarioRestore from "../reports/ScenarioRestore.jsx";
import { displayValue } from "../reports/reportModel.js";
import { useLanguage } from "../locales/Language.jsx";
import { useEffect, useRef, useState } from "react";
import { initial } from "../utils/initialValues.js";
import {
  readSavedInputs,
  saveInputs,
  forgetInputs,
} from "../utils/savedInputs.js";
import { Field } from "../components/FormField.jsx";
import Inputs from "../components/TradeInputs.jsx";
import Results from "../components/Results.jsx";
import QuickCalculator from "../components/QuickCalculator.jsx";
import PageGuide from "../components/PageGuide.jsx";
import {
  toFieldErrors,
  friendlyNetworkError,
  validateClient,
  effectiveTradeInputs,
} from "../utils/calculatorHelpers.js";

function Calculator({ kind = "sale" }) {
  const { t, language } = useLanguage();
  const [savedDraft] = useState(readSavedInputs);
  const [values, setValues] = useState(() => ({ ...initial, ...savedDraft }));
  const [rememberInputs, setRememberInputs] = useState(savedDraft !== null);
  const [storageError, setStorageError] = useState("");
  const [data, setData] = useState(null);
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [targetType, setTargetType] = useState("percentage");
  const [targetValue, setTargetValue] = useState("5");
  const pending = useRef(null);
  const [advanced, setAdvanced] = useState(false);
  const [undo, setUndo] = useState(null);
  const invalidate = () => {
    pending.current?.abort();
    pending.current = null;
    setLoading(false);
    setData(null);
  };
  useEffect(
    () => () => {
      pending.current?.abort();
      pending.current = null;
    },
    [],
  );

  const titles = {
    sale: [
      t("Stock Sale Calculator"),
      t(
        "See your estimated charges, tax and final net result before you sell.",
      ),
    ],
    target: [
      t("Target Profit Calculator"),
      t(
        "Find an estimated selling price needed to reach the net profit you want.",
      ),
    ],
    maximum: [
      t("Maximum Buy Price"),
      t(
        "Find an estimated upper buying price that can meet your required net return.",
      ),
    ],
  };

  const updateValue = (key, value) => {
    invalidate();
    setValues((current) => ({ ...current, [key]: value }));
    if (rememberInputs) {
      const saved = saveInputs({ ...values, [key]: value });
      setStorageError(saved ? "" : "Could not save changes on this device.");
    }
    setFieldErrors((current) => ({ ...current, [key]: "" }));
    setError("");
    setData(null);
  };

  const replaceDraft = (example) => {
    setUndo({ values, targetType, targetValue, advanced });
    invalidate();
    setError("");
    setFieldErrors({});
    const next = {
      ...initial,
      ...(example
        ? {}
        : {
            quantity: "",
            shortQuantity: "",
            longQuantity: "",
            buyPrice: "",
            sellPrice: "",
          }),
    };
    setValues(next);
    setTargetType("percentage");
    setTargetValue(example ? "5" : "");
    setAdvanced(false);
    if (rememberInputs)
      setStorageError(
        saveInputs(next) ? "" : "Could not save changes on this device.",
      );
  };
  const undoDraft = () => {
    if (!undo) return;
    invalidate();
    setError("");
    setFieldErrors({});
    setValues(undo.values);
    setTargetType(undo.targetType);
    setTargetValue(undo.targetValue);
    setAdvanced(undo.advanced);
    setUndo(null);
    if (rememberInputs)
      setStorageError(
        saveInputs(undo.values) ? "" : "Could not save changes on this device.",
      );
  };

  const restoreScenario = (inputs, { shared } = {}) => {
    // Never persist imported financial data implicitly, even with a previous opt-in.
    if (rememberInputs && !forgetInputs())
      throw new Error("Could not clear saved inputs.");
    setRememberInputs(false);
    setStorageError("");
    setUndo({ values, targetType, targetValue, advanced });
    invalidate();
    setError("");
    setFieldErrors({});
    const {
      targetType: importedType,
      targetValue: importedTarget,
      targetPercent,
      ...trade
    } = inputs;
    const next = {
      ...initial,
      quantity: "",
      shortQuantity: "",
      longQuantity: "",
      buyPrice: "",
      sellPrice: "",
      ...(shared ? { transactionDate: "" } : {}),
      ...trade,
    };
    setValues(next);
    setTargetType(importedType || "percentage");
    setTargetValue(importedTarget ?? targetPercent ?? "");
    setAdvanced(true);
  };

  const toggleRememberInputs = (event) => {
    const enabled = event.target.checked;
    const success = enabled ? saveInputs(values) : forgetInputs();
    if (success) {
      setRememberInputs(enabled);
      setStorageError("");
    } else {
      setStorageError(
        enabled
          ? "Storage is unavailable on this device. You can still calculate normally."
          : "Could not clear saved inputs. Clear SellBuyIt's site data in your browser.",
      );
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    invalidate();
    setError("");
    setFieldErrors({});

    const active = effectiveTradeInputs(values, advanced);
    const clientErrors = validateClient(active, kind, targetType, targetValue);
    if (Object.keys(clientErrors).length) {
      setFieldErrors(clientErrors);
      setError("Please correct the highlighted fields.");
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    try {
      const endpoint =
        kind === "sale"
          ? "sale"
          : kind === "target"
            ? "target-profit"
            : "maximum-buy-price";

      const body = {
        broker: active.broker,
        exchange: active.exchange,
        bseGroup: active.bseGroup,
        holdingType: active.holdingType,
        quantity: active.holdingType !== "mixed" ? active.quantity : undefined,
        shortQuantity:
          active.holdingType === "mixed" ? active.shortQuantity : undefined,
        longQuantity:
          active.holdingType === "mixed" ? active.longQuantity : undefined,
        transactionDate: active.transactionDate,
        dpCategory: active.dpCategory,
        buyOrders: active.buyOrders,
        sellOrders: active.sellOrders,
        ltcgUsed: active.ltcgUsed || "0",
        annualTaxableIncome: active.annualTaxableIncome,
        purchaseDate:
          active.holdingType !== "mixed" ? active.purchaseDate : undefined,
        actualBuyCharges:
          kind !== "maximum" ? active.actualBuyCharges : undefined,
        deductibleBuyCharges:
          kind !== "maximum" ? active.deductibleBuyCharges : undefined,
        eligibleShortLoss: active.eligibleShortLoss,
        eligibleLongLoss: active.eligibleLongLoss,
        basicExemptionShort: active.basicExemptionShort,
        basicExemptionLong: active.basicExemptionLong,
        tickSize: active.tickSize || undefined,
      };

      if (kind !== "maximum") body.buyPrice = active.buyPrice;
      if (kind !== "target") body.sellPrice = active.sellPrice;
      if (kind === "target") {
        body.targetType = targetType;
        body.targetValue = targetValue;
      }
      if (kind === "maximum") body.targetPercent = targetValue;

      const response = await fetch(`/api/calculations/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      let payload;
      try {
        payload = await response.json();
      } catch {
        throw new Error(
          "The calculator service returned an unexpected response. Please try again.",
        );
      }

      if (pending.current !== controller || controller.signal.aborted) return;
      if (!response.ok || !payload.success) {
        const serverFields = payload.error?.fields;
        if (serverFields) {
          const errors = toFieldErrors(serverFields);
          if (errors.targetPercent) errors.targetValue = errors.targetPercent;
          setFieldErrors(errors);
        }
        throw new Error(
          payload.error?.message ||
            "The calculation could not be completed. Please check the highlighted fields.",
        );
      }

      setSubmitted(body);
      setData(payload.data);
    } catch (err) {
      if (pending.current === controller && !controller.signal.aborted)
        setError(friendlyNetworkError(err));
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  };

  return (
    <main>
      <header className="page-title">
        <p>{t("INDIAN EQUITY - DELIVERY")}</p>
        <h1>{titles[kind][0]}</h1>
        <p>{titles[kind][1]}</p>
      </header>
      <ScenarioRestore kind={kind} onApply={restoreScenario} />
      <ScenarioHistory
        key={kind}
        kind={kind}
        values={values}
        onApply={restoreScenario}
      />
      <div className="workspace">
        <form className="panel" onSubmit={submit} noValidate>
          <h2>{kind === "sale" ? t("Trade details") : t("Required inputs")}</h2>
          <p>
            <small>
              {t(
                "Review prefilled values (examples or saved inputs) before calculating. For an older purchase, enter actual expenses in Advanced estimation inputs.",
              )}
            </small>
          </p>

          <div className="draft-actions">
            <button
              type="button"
              className="secondary-action"
              onClick={() => replaceDraft(false)}
            >
              {t("Reset inputs")}
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={() => replaceDraft(true)}
            >
              {t("Load example")}
            </button>
            {undo && (
              <button
                type="button"
                className="secondary-action"
                onClick={undoDraft}
              >
                {t("Undo reset / example")}
              </button>
            )}
          </div>
          {kind === "target" && (
            <div className="target-settings">
              <Field
                label={t("Target profit type")}
                tip={t(
                  "Choose Percentage when you want a return relative to your investment. Choose Rupee amount when you have a specific net profit figure in mind. In both cases, the target is treated as profit after estimated charges and tax.",
                )}
                error={fieldErrors.targetType}
              >
                <select
                  id="targetType"
                  value={targetType}
                  onChange={(event) => {
                    invalidate();
                    setTargetType(event.target.value);
                    setFieldErrors((current) => ({
                      ...current,
                      targetType: "",
                      targetValue: "",
                    }));
                    setError("");
                  }}
                >
                  <option value="percentage">{t("Percentage")}</option>
                  <option value="amount">{t("Rupee amount")}</option>
                </select>
              </Field>
              <Field
                label={
                  targetType === "percentage"
                    ? t("Target net profit %")
                    : t("Target net profit amount")
                }
                tip={
                  targetType === "percentage"
                    ? t(
                        "Enter the net profit you want as a percentage of your total purchase cost including fees. The result accounts for estimated charges and tax, so it is not the same as a simple price change percentage.",
                      )
                    : t(
                        "Enter the rupee amount of net profit you want to keep after estimated charges and tax.",
                      )
                }
                error={fieldErrors.targetValue}
              >
                <input
                  id="targetValue"
                  inputMode="decimal"
                  value={targetValue}
                  onChange={(event) => {
                    invalidate();
                    setTargetValue(event.target.value);
                    setFieldErrors((current) => ({
                      ...current,
                      targetValue: "",
                    }));
                    setError("");
                    setData(null);
                  }}
                />
              </Field>
            </div>
          )}

          {kind === "maximum" && (
            <Field
              label={t("Required net profit %")}
              tip={t(
                "Enter the minimum net return you require as a percentage of your total purchase cost including fees. The result includes estimated charges and tax, so it is not simply the difference between buy and sell prices.",
              )}
              error={fieldErrors.targetValue}
            >
              <input
                id="targetValue"
                inputMode="decimal"
                value={targetValue}
                onChange={(event) => {
                  invalidate();
                  setTargetValue(event.target.value);
                  setFieldErrors((current) => ({
                    ...current,
                    targetValue: "",
                  }));
                  setError("");
                  setData(null);
                }}
              />
            </Field>
          )}

          <Inputs
            values={values}
            onChange={updateValue}
            targetMode={kind}
            fieldErrors={fieldErrors}
            advanced={advanced}
            setAdvanced={(open) => {
              if (open !== advanced) {
                invalidate();
                setError("");
                setFieldErrors({});
                setAdvanced(open);
              }
            }}
          />

          <div className="remember-inputs">
            <label className="remember-inputs__label">
              <input
                type="checkbox"
                checked={rememberInputs}
                onChange={toggleRememberInputs}
                aria-describedby="remember-inputs-note"
              />
              {t("Remember trade inputs on this device")}
            </label>
            <small id="remember-inputs-note">
              {t(
                "Saves broker, trade prices, quantities and order counts on this browser only. Use on a private device. Dates, tax details, targets and results are not saved. Review your entries before calculating. Uncheck to delete saved inputs.",
              )}
            </small>
            {storageError && <small role="status">{t(storageError)}</small>}
          </div>

          {error && (
            <p className="error" role="alert">
              {t(error)}
            </p>
          )}
          <button type="submit" disabled={loading}>
            {loading ? t("Calculating...") : t("Calculate")}
          </button>
        </form>
        <Results data={data} kind={kind} />
      </div>
      {data && submitted && (
        <ReportActions
          key={`${kind}-${language}`}
          kind={kind}
          scenarioKind={kind}
          inputs={submitted}
          data={data}
          metrics={[
            ...(data.price != null
              ? [
                  [
                    kind === "target"
                      ? "Estimated target selling price"
                      : "Estimated upper buying price",
                    displayValue("price", data.price),
                  ],
                ]
              : []),
            [
              "Total acquisition cost",
              displayValue(
                "acquisitionCost",
                (data.calculation || data).values.acquisitionCost,
              ),
            ],
            [
              "Net profit / loss",
              displayValue(
                "netProfit",
                (data.calculation || data).result.netProfit,
              ),
            ],
            [
              "Total estimated tax",
              displayValue("totalTax", (data.calculation || data).tax.totalTax),
            ],
            [
              "Return",
              displayValue(
                "returnPercentage",
                (data.calculation || data).result.returnPercentage,
              ),
            ],
          ]}
        />
      )}
      <PageGuide kind={kind} />
      <QuickCalculator />
    </main>
  );
}

export default Calculator;
