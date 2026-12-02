// Shared JSON boundary for Express and Vercel. No request content is logged.
export const MAX_REQUEST_BYTES = 20 * 1024;
const invalid = (status, message) => ({ ok: false, status, message });
const tooLarge = () => invalid(413, "The request is too large.");
export function readCalculationBody(req) {
  const type = req.headers?.["content-type"];
  if (
    type &&
    (typeof type !== "string" || !/^application\/json(?:\s*;|$)/i.test(type))
  )
    return invalid(415, "Send a JSON request.");
  const length = req.headers?.["content-length"];
  if (length !== undefined) {
    if (!/^\d+$/.test(String(length)) || Array.isArray(length))
      return invalid(400, "The request could not be read. Send valid JSON.");
    if (Number(length) > MAX_REQUEST_BYTES) return tooLarge();
  }
  try {
    let body = req.body;
    // Vercel can expose an unparsed JSON body; Express normally supplies an object.
    if (Buffer.isBuffer(body) || typeof body === "string") {
      if (Buffer.byteLength(body) > MAX_REQUEST_BYTES) return tooLarge();
      body = JSON.parse(body.toString());
    }
    if (
      body === undefined ||
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    )
      return invalid(400, "The request could not be read. Send valid JSON.");
    if (Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_REQUEST_BYTES)
      return tooLarge();
    return { ok: true, body };
  } catch {
    return invalid(400, "The request could not be read. Send valid JSON.");
  }
}
