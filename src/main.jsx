import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./locales/Language.jsx";
import App from "./App.jsx";
import AppErrorBoundary from "./components/AppErrorBoundary.jsx";
import "./styles.css";
import { clearRetiredScenarioData } from "./utils/retiredScenarioData.js";

clearRetiredScenarioData();

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error('Root element "#root" was not found. Check index.html.');
}

createRoot(rootElement).render(
  <LanguageProvider>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </LanguageProvider>,
);
