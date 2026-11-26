import { messages } from "./messages.js";
const key = "sellbuyit.language.v1";
const supported = ["en", "hi", "hinglish"];
export function translate(language, text) {
  if (typeof text !== "string" || language === "en") return text;
  return Object.hasOwn(messages, text)
    ? messages[text][language === "hi" ? 0 : 1]
    : text;
}
export function readLanguage() {
  try {
    const value = globalThis.localStorage.getItem(key);
    return supported.includes(value) ? value : "en";
  } catch {
    return "en";
  }
}
export function saveLanguage(language) {
  if (!supported.includes(language)) return false;
  try {
    globalThis.localStorage.setItem(key, language);
    return true;
  } catch {
    return false;
  }
}
