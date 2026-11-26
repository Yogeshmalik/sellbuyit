import { useEffect, useState } from "react";
import { useLanguage } from "../locales/Language.jsx";

// The browser decides whether it can install; there is no service worker or offline promise.
const standalone = () =>
  Boolean(
    globalThis.matchMedia?.("(display-mode: standalone)").matches ||
    globalThis.navigator?.standalone === true,
  );
export default function InstallApp() {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(standalone);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const media = globalThis.matchMedia?.("(display-mode: standalone)");
    const capture = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const update = () => setInstalled(standalone());
    const complete = () => {
      setInstalled(true);
      setPrompt(null);
      setStatus("Installation completed by your browser.");
    };
    globalThis.addEventListener("beforeinstallprompt", capture);
    globalThis.addEventListener("appinstalled", complete);
    media?.addEventListener?.("change", update);
    return () => {
      globalThis.removeEventListener("beforeinstallprompt", capture);
      globalThis.removeEventListener("appinstalled", complete);
      media?.removeEventListener?.("change", update);
    };
  }, []);
  async function install() {
    if (!prompt) return;
    setPrompt(null);
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;
      setStatus(
        result?.outcome === "accepted"
          ? "Installation accepted by your browser."
          : "Installation was not completed. You can use the browser instructions below.",
      );
    } catch {
      setStatus(
        "Installation was not completed. You can use the browser instructions below.",
      );
    }
  }
  return (
    <details className="install-app stage8-panel">
      <summary>{t("Install SellBuyIt")}</summary>
      {installed ? (
        <p>
          {t(
            "The app is open in installed mode, or your browser reported an installation.",
          )}
        </p>
      ) : (
        <>
          <p>
            {t(
              "Keep SellBuyIt on your home screen or in your app list, where supported. Internet is still required for calculations.",
            )}
          </p>
          {prompt && (
            <button
              type="button"
              className="secondary-action"
              onClick={install}
            >
              {t("Install using browser")}
            </button>
          )}
          <ul>
            <li>
              {t(
                "iPhone or iPad: open Safari, use Share, then Add to Home Screen if available.",
              )}
            </li>
            <li>
              {t(
                "Android: open your browser menu and look for Install app or Add to Home screen.",
              )}
            </li>
            <li>
              {t(
                "Desktop: look for an install icon in the address bar or an install/app option in the browser menu. If unavailable, bookmark this site.",
              )}
            </li>
          </ul>
        </>
      )}
      <p role="status">{t(status)}</p>
    </details>
  );
}
