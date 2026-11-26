import { rupees, rate } from "../utils/formatters.js";

function ResultRows({ calculation }) {
  const rows = calculation.charges.items;
  return (
    <>
      <tr className="section">
        <th colSpan="4">TRANSACTION</th>
      </tr>
      <tr>
        <th>Buy value</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.buyValue)}</td>
      </tr>
      <tr>
        <th>Sell value</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.sellValue)}</td>
      </tr>
      <tr>
        <th>Gross profit / loss</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.grossProfit)}</td>
      </tr>
      <tr>
        <th>Total purchase cost (with fees)</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.acquisitionCost)}</td>
      </tr>
      <tr className="section">
        <th colSpan="4">CHARGES</th>
      </tr>
      {rows.map((item) => (
        <tr key={item.name}>
          <th>{item.name}</th>
          <td>{rate(item.rate)}</td>
          <td>{rupees(item.base)}</td>
          <td>{rupees(item.amount)}</td>
        </tr>
      ))}
      <tr>
        <th>Purchase charges</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.charges.buyTotal)}</td>
      </tr>
      <tr>
        <th>Sale charges</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.charges.sellTotal)}</td>
      </tr>
      <tr>
        <th>Total charges</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.charges.total)}</td>
      </tr>
      <tr>
        <th>Profit before tax</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.values.profitBeforeTax)}</td>
      </tr>
      <tr className="section">
        <th colSpan="4">TAX</th>
      </tr>
      <tr>
        <th>Short-term gain before adjustments</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.stcg)}</td>
      </tr>
      <tr>
        <th>Long-term gain before adjustments</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.ltcg)}</td>
      </tr>
      <tr>
        <th>STCG taxable gain</th>
        <td>{rate(calculation.tax.stcgRate)}</td>
        <td>{rupees(calculation.tax.taxableStcg)}</td>
        <td>{rupees(calculation.tax.stcgTax)}</td>
      </tr>
      <tr>
        <th>LTCG taxable gain after allowance</th>
        <td>{rate(calculation.tax.ltcgRate)}</td>
        <td>{rupees(calculation.tax.taxableLtcg)}</td>
        <td>{rupees(calculation.tax.ltcgTax)}</td>
      </tr>
      <tr>
        <th>Surcharge</th>
        <td>{Number(calculation.tax.surchargeRate) * 100 || 0}%</td>
        <td>{rupees(calculation.tax.incomeTax)}</td>
        <td>{rupees(calculation.tax.surcharge)}</td>
      </tr>
      <tr>
        <th>Health &amp; Education Cess</th>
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
        <th>LTCG allowance applied</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.ltcgExemption)}</td>
      </tr>
      {[
        ["Short-term loss used against STCG", "shortLossAgainstShort"],
        ["Short-term loss used against LTCG", "shortLossAgainstLong"],
        ["Long-term loss used against LTCG", "longLossUsed"],
        ["Basic exemption used against STCG", "basicExemptionShort"],
        ["Basic exemption used against LTCG", "basicExemptionLong"],
      ]
        .filter(([, key]) => Number(calculation.tax[key]) > 0)
        .map(([label, key]) => (
          <tr key={key}>
            <th>{label}</th>
            <td>-</td>
            <td>-</td>
            <td>{rupees(calculation.tax[key])}</td>
          </tr>
        ))}
      <tr>
        <th>Total estimated tax</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.tax.totalTax)}</td>
      </tr>
      <tr>
        <th>Estimated broker proceeds (before income tax)</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.result.brokerProceeds)}</td>
      </tr>
      <tr>
        <th>After estimated tax reserve</th>
        <td>-</td>
        <td>-</td>
        <td>{rupees(calculation.result.afterTaxProceeds)}</td>
      </tr>
    </>
  );
}

export default ResultRows;
