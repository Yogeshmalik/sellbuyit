import { handleCalculation } from "../../server/calculators/request.js";
export default function handler(req, res) {
  const calculation = req.query?.calculation;
  return handleCalculation(
    req,
    res,
    typeof calculation === "string" ? calculation : undefined,
  );
}
