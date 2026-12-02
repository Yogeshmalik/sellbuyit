import { useState } from "react";
import { Field } from "./FormField.jsx";
import { useLanguage } from "../locales/Language.jsx";
import {
  calendarEvent,
  reminderTypes,
  validReminderDate,
} from "../utils/tradeReview.js";
import { downloadFile } from "../reports/browserFiles.js";
import "../styles/trade-review.css";

export default function CalendarReminder({ eligibilityDates = [] }) {
  const { t } = useLanguage();
  const [date, setDate] = useState(""),
    [type, setType] = useState(reminderTypes[0]),
    [status, setStatus] = useState("");
  const dates = [...new Set(eligibilityDates)].filter(validReminderDate).sort();
  function download() {
    try {
      downloadFile(
        new globalThis.Blob([calendarEvent(date, type)], {
          type: "text/calendar;charset=utf-8",
        }),
        `SellBuyIt-Reminder-${date}.ics`,
      );
      setStatus(
        "Calendar file created. Open it in your calendar and choose whether to save it.",
      );
    } catch {
      setStatus(
        "Calendar download unavailable. Try another browser or create the event manually.",
      );
    }
  }
  return (
    <details className="review-section">
      <summary>{t("Add a calendar reminder")}</summary>
      <p>
        {t(
          "Choose your own review date. The calendar file contains only a generic event title and date. No alerts are sent by SellBuyIt; your calendar controls notifications.",
        )}
      </p>
      {dates.length > 0 && (
        <div className="review-reminder-dates">
          <p>
            {t(
              "Estimated long-term eligibility dates for entered remaining lots:",
            )}
          </p>
          {dates.map((d) => (
            <button
              key={d}
              type="button"
              className="secondary-action"
              onClick={() => {
                setDate(d);
                setType(reminderTypes[1]);
                setStatus("");
              }}
            >
              {d}
            </button>
          ))}
          <small>
            {t(
              "Confirm eligibility, tax rules and trading days independently before acting.",
            )}
          </small>
        </div>
      )}
      <div className="review-fields">
        <Field label={t("Reminder type")}>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setStatus("");
            }}
          >
            {reminderTypes.map((x) => (
              <option key={x} value={x}>
                {t(x)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("Reminder date")}>
          <input
            type="date"
            min="2000-01-01"
            max="2099-12-31"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setStatus("");
            }}
          />
        </Field>
      </div>
      <button
        type="button"
        className="secondary-action"
        disabled={!validReminderDate(date)}
        onClick={download}
      >
        {t("Download calendar event (.ics)")}
      </button>
      {status && <p role="status">{t(status)}</p>}
    </details>
  );
}
