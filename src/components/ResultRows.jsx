import { useLanguage } from "../locales/Language.jsx";
import { rupees, rate } from "../utils/formatters.js";

function ResultRows({ calculation }) {
  const { t } = useLanguage();
  const rows = calculation.charges.items;
  return (
    <>
      <tr className="section">
        <th colSpan="4">{t("TRANSACTION")}</th>
      </tr>
      <tr>
        <th>{t("Buy value")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.buyValue)}</td>
      </tr>
      <tr>
        <th>{t("Sell value")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.sellValue)}</td>
      </tr>
      <tr>
        <th>{t("Gross profit / loss")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.grossProfit)}</td>
      </tr>
      <tr>
        <th>{t("Total purchase cost (with fees)")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.acquisitionCost)}</td>
      </tr>
      <tr className="section">
        <th colSpan="4">{t("CHARGES")}</th>
      </tr>
      {rows.map((item) => (
        <tr key={item.name}>
          <th>{t(item.name)}</th>
          <td>{t(rate(item.rate))}</td>
          <td>{rupees(item.base)}</td>
          <td>{rupees(item.amount)}</td>
        </tr>
      ))}
      <tr>
        <th>{t("Purchase charges")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.charges.buyTotal)}</td>
      </tr>
      <tr>
        <th>{t("Sale charges")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.charges.sellTotal)}</td>
      </tr>
      <tr>
        <th>{t("Total charges")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.charges.total)}</td>
      </tr>
      <tr>
        <th>{t("Profit before tax")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.profitBeforeTax)}</td>
      </tr>
      <tr className="section">
        <th colSpan="4">{t("TAX")}</th>
      </tr>
      <tr>
        <th>{t("Short-term gain before adjustments")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.stcg)}</td>
      </tr>
      <tr>
        <th>{t("Long-term gain before adjustments")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.ltcg)}</td>
      </tr>
      <tr>
        <th>{t("STCG taxable gain")}</th>
        <td>{rate(calculation.tax.stcgRate)}</td>
        <td>{rupees(calculation.tax.taxableStcg)}</td>
        <td>{rupees(calculation.tax.stcgTax)}</td>
      </tr>
      <tr>
        <th>{t("LTCG taxable gain after allowance")}</th>
        <td>{rate(calculation.tax.ltcgRate)}</td>
        <td>{rupees(calculation.tax.taxableLtcg)}</td>
        <td>{rupees(calculation.tax.ltcgTax)}</td>
      </tr>
      <tr>
        <th>{t("Surcharge")}</th>
        <td>{Number(calculation.tax.surchargeRate) * 100 || 0}%</td>
        <td>{rupees(calculation.tax.incomeTax)}</td>
        <td>{rupees(calculation.tax.surcharge)}</td>
      </tr>
      <tr>
        <th>{t("Health & Education Cess")}</th>
        <td>{rate(calculation.tax.cessRate)}</td>
        <td>
          {rupees(
            Number(calculation.tax.incomeTax) +
              Number(calculation.tax.surcharge),
          )}
        </td>
        <td>{rupees(calculation.tax.cess)}</td>
      </tr>
      <tr>
        <th>{t("LTCG allowance applied")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.ltcgExemption)}</td>
      </tr>
      {[
        [t("Short-term loss used against STCG"), "shortLossAgainstShort"],
        [t("Short-term loss used against LTCG"), "shortLossAgainstLong"],
        [t("Long-term loss used against LTCG"), "longLossUsed"],
        [t("Basic exemption used against STCG"), "basicExemptionShort"],
        [t("Basic exemption used against LTCG"), "basicExemptionLong"],
      ]
        .filter(([, key]) => Number(calculation.tax[key]) > 0)
        .map(([label, key]) => (
          <tr key={key}>
            <th>{t(label)}</th>
            <td>-</td>
            <td>-</td>
            <td>{rupees(calculation.tax[key])}</td>
          </tr>
        ))}
      <tr>
        <th>{t("Total estimated tax")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.totalTax)}</td>
      </tr>
      <tr>
        <th>{t("Estimated broker proceeds (before income tax)")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.result.brokerProceeds)}</td>
      </tr>
      <tr>
        <th>{t("After estimated tax reserve")}</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.result.afterTaxProceeds)}</td>
      </tr>
    </>
  );
}

export default ResultRows;
