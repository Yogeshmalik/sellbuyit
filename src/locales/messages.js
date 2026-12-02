// Local translations. Financial values and API enums are never translated.
import { reliabilityMessages } from "./reliabilityMessages.js";
import { reviewMessages } from "./reviewMessages.js";
import { reportMessages } from "./reportMessages.js";
import { planningMessages } from "./planningMessages.js";
import { comparisonMessages } from "./comparisonMessages.js";
import { educationMessages } from "./educationMessages.js";
export const messages = {
  ...educationMessages,
  ...comparisonMessages,
  ...planningMessages,
  ...reportMessages,
  ...reviewMessages,
  ...reliabilityMessages,
  "Stock Sale": ["शेयर बिक्री", "Stock Sale"],
  "Target Profit": ["लक्ष्य मुनाफ़ा", "Target Profit"],
  "Maximum Buy": ["अधिकतम खरीद भाव", "Maximum Buy"],
  About: ["जानकारी", "Jaankari"],
  "Main navigation": ["मुख्य नेविगेशन", "Main menu"],
  "Close navigation menu": ["मेनू बंद करें", "Menu band karein"],
  "Open navigation menu": ["मेनू खोलें", "Menu kholein"],
  "Made by": ["निर्माता", "Banaya hai"],
  "Made by Yogesh SM on Instagram (opens in a new tab)": [
    "निर्माता Yogesh SM का Instagram (नया टैब)",
    "Yogesh SM ka Instagram (new tab)",
  ],
  "Estimates use configured broker charges and Indian market/tax rules. Verify final amounts against your contract note and applicable tax rules.":
    [
      "ये अनुमान ब्रोकर शुल्क और भारतीय बाज़ार व कर नियमों पर आधारित हैं। अंतिम राशि अपने कॉन्ट्रैक्ट नोट और लागू कर नियमों से जाँचें।",
      "Ye estimates broker charges aur Indian tax rules par based hain. Final amount contract note aur tax rules se check karein.",
    ],
  "Trade smarter. Calculate clearer.": [
    "समझकर हिसाब लगाएँ।",
    "Samajhkar hisaab lagayein.",
  ],
  "SellBuyIt home": ["SellBuyIt मुख्य पेज", "SellBuyIt home"],
  Broker: ["ब्रोकर", "Broker"],
  "Choose the broker whose charges should be used. Brokerage and demat charges can differ between brokers.":
    [
      "जिस ब्रोकर से ट्रेड करेंगे उसे चुनें। ब्रोकरेज और डीमैट शुल्क अलग हो सकते हैं।",
      "Apna broker chunien. Brokerage aur demat charges alag ho sakte hain.",
    ],
  Exchange: ["एक्सचेंज", "Exchange"],
  "Choose where the shares are traded. NSE and BSE have different exchange transaction charges.":
    [
      "NSE या BSE चुनें। दोनों के लेनदेन शुल्क अलग हैं।",
      "NSE ya BSE chunien; dono ke transaction charges alag hain.",
    ],
  "BSE fee category": ["BSE शुल्क श्रेणी", "BSE fee category"],
  "Check the stock's BSE group and whether it is exclusive/non-exclusive in your broker or BSE scrip master.":
    [
      "ब्रोकर या BSE सूची में शेयर की श्रेणी और exclusive/non-exclusive स्थिति देखें।",
      "Broker ya BSE list mein stock group aur exclusive/non-exclusive status dekhein.",
    ],
  "BSE transaction charges depend on the stock's BSE group and, for E/F/FC/G/GC/I/W/T groups, whether the scrip is exclusive or non-exclusive. Choose the rate category that matches your stock. BSE's current master circular is the primary source for these categories and rates.":
    [
      "BSE शुल्क शेयर के समूह और कुछ समूहों में exclusive स्थिति पर निर्भर है। सही श्रेणी आधिकारिक BSE सर्कुलर से जाँचें।",
      "BSE charges group aur kuch groups ke exclusive status par depend karte hain. Official BSE circular se category check karein.",
    ],
  "Holding type": ["शेयर रखने की अवधि", "Holding period"],
  "For qualifying listed equity, long-term means held for more than 12 months. The optional purchase date checks a single holding, not FIFO or all tax conditions. Mixed holdings use one average buy price.":
    [
      "योग्य सूचीबद्ध शेयर 12 महीने से अधिक रखने पर दीर्घकालिक होते हैं। खरीद तारीख केवल एक खरीद की जाँच करती है; FIFO नहीं। मिश्रित शेयरों में एक औसत खरीद भाव लगता है।",
      "Eligible listed shares 12 months se zyada rakhe hon to long-term. Buy date sirf ek lot check karti hai, FIFO nahi. Mixed shares mein ek average buy price use hota hai.",
    ],
  "Short Term": ["अल्पकालिक", "Short Term"],
  "Long Term": ["दीर्घकालिक", "Long Term"],
  "Short + Long Term": ["दोनों अवधियाँ", "Short + Long Term"],
  "Short-term shares": ["अल्पकालिक शेयर", "Short-term shares"],
  "Enter how many shares in this sale are short-term. This matters because short-term and long-term gains use different tax rates.":
    [
      "बताएँ कितने शेयर अल्पकालिक हैं। दोनों अवधियों का कर अलग है।",
      "Kitne shares short-term hain? Dono holding types ka tax alag hai.",
    ],
  "Long-term shares": ["दीर्घकालिक शेयर", "Long-term shares"],
  "Enter the number of long-term shares sold. The annual qualifying LTCG allowance may apply.":
    [
      "बताएँ कितने शेयर दीर्घकालिक हैं। योग्य लाभ पर वार्षिक LTCG छूट लागू हो सकती है।",
      "Kitne shares long-term hain? Eligible gains par annual LTCG allowance lag sakta hai.",
    ],
  "Number of shares": ["शेयरों की संख्या", "Kitne shares"],
  "Enter the number of shares being sold. The quantity determines your total investment, sale value and the effect of fixed or minimum broker/demat charges. It is therefore required even when you are targeting a percentage profit.":
    [
      "कितने शेयर बेचेंगे? संख्या से कुल खर्च, बिक्री रकम और निश्चित शुल्क का असर पता चलता है। प्रतिशत लक्ष्य में भी यह ज़रूरी है।",
      "Kitne shares bechne hain? Quantity se total cost, sale value aur fixed fees ka effect pata chalta hai. Percentage target mein bhi zaroori hai.",
    ],
  "Average buy price": ["औसत खरीद भाव", "Average buy price"],
  "Enter the average amount you paid for one share. The calculator uses it to work out your investment and, on the Target Profit page, the rupee value of a percentage target.":
    [
      "एक शेयर के लिए औसतन कितना दिया? इससे निवेश और प्रतिशत लक्ष्य की रकम निकलती है।",
      "Ek share ke liye average kitna diya? Isse investment aur percentage target ki amount nikalti hai.",
    ],
  "Expected selling price": ["अनुमानित बिक्री भाव", "Expected sell price"],
  "Enter the price you expect to receive for one share. The Maximum Buy calculator works backwards from this value to find the highest buying price that can still meet your target net return.":
    [
      "एक शेयर का संभावित बिक्री भाव डालें। इससे लक्ष्य पूरा करने वाला अनुमानित अधिकतम खरीद भाव निकलेगा।",
      "Ek share ka expected sell price daalein. Isse target ke liye estimated maximum buy price niklega.",
    ],
  "Selling price": ["बिक्री भाव", "Sell price"],
  "Enter the price at which you expect to sell one share. The calculator estimates the final amount left after configured charges and transaction-level tax.":
    [
      "एक शेयर किस भाव पर बेचेंगे? शुल्क और अनुमानित कर के बाद बची रकम देखें।",
      "Ek share kis price par bechenge? Charges aur estimated tax ke baad bachi amount dekhein.",
    ],
  "Sale / expected sale date": ["बिक्री / संभावित बिक्री तारीख", "Sale date"],
  "Choose the sale date. Sale tariffs are configured from 1 March 2026. Earlier purchases can use actual purchase expenses in Advanced estimation inputs. Future rules may change.":
    [
      "बिक्री तारीख चुनें। बिक्री शुल्क 1 मार्च 2026 से उपलब्ध हैं। पुरानी खरीद के असली खर्च विस्तृत विकल्पों में भरें। आगे नियम बदल सकते हैं।",
      "Sale date chunien. Tariffs 1 March 2026 se configured hain. Purani buy ke actual charges advanced options mein daalein. Rules badal sakte hain.",
    ],
  "DP tariff category": ["DP शुल्क श्रेणी", "DP fee category"],
  "This matters only for brokers whose DP tariff differs by category.": [
    "केवल उन ब्रोकरों के लिए जहाँ श्रेणी से DP शुल्क बदलता है।",
    "Sirf un brokers ke liye jahan category se DP fee badalti hai.",
  ],
  "DP means the demat-account debit charge applied when shares are sold. Depending on the broker, it may be charged once per stock/day or once per sell transaction.":
    [
      "DP शुल्क डीमैट से शेयर निकलने पर लगता है। ब्रोकर के अनुसार प्रति शेयर प्रकार/दिन या प्रति बिक्री लग सकता है।",
      "DP fee demat se shares nikalne par lagti hai. Broker ke hisaab se per stock/day ya per sale.",
    ],
  Male: ["पुरुष", "Male"],
  Female: ["महिला", "Female"],
  "Advanced estimation inputs": ["विस्तृत अनुमान विकल्प", "Advanced inputs"],
  "Purchase date (optional)": ["खरीद तारीख (वैकल्पिक)", "Buy date (optional)"],
  "For a hypothetical purchase, choose a supported date on or after 1 Mar 2026.":
    [
      "काल्पनिक खरीद के लिए 1 मार्च 2026 या उसके बाद की समर्थित तारीख चुनें।",
      "Hypothetical buy ke liye 1 Mar 2026 ya uske baad ki supported date chunien.",
    ],
  "Checks single-lot holding period. Earlier than 1 Mar 2026? Enter actual purchase expenses below.":
    [
      "एक खरीद की अवधि जाँचता है। 1 मार्च 2026 से पुरानी खरीद? नीचे असली खर्च भरें।",
      "Ek lot ki holding check hoti hai. 1 Mar 2026 se pehle kharida? Actual expenses neeche daalein.",
    ],
  "Actual purchase expenses (₹)": [
    "असली खरीद खर्च (₹)",
    "Actual buy expenses (₹)",
  ],
  "All purchase charges, including STT. Leave blank to estimate using the selected tariff.":
    [
      "STT सहित सभी खरीद शुल्क। चुने गए शुल्क से अनुमान के लिए खाली छोड़ें।",
      "STT samet sab buy charges. Estimate ke liye blank chhodein.",
    ],
  Optional: ["वैकल्पिक", "Optional"],
  "Deductible purchase expenses (₹)": [
    "कर में मान्य खरीद खर्च (₹)",
    "Tax-deductible buy expenses (₹)",
  ],
  "The eligible part of actual expenses, excluding STT. Enter 0 if none. Check your statement.":
    [
      "असली खर्च का कर में मान्य हिस्सा, STT छोड़कर। नहीं है तो 0 भरें। स्टेटमेंट जाँचें।",
      "Actual expenses ka eligible part, STT chhodkar. Nahi hai to 0. Statement check karein.",
    ],
  "Order price tick size": ["ऑर्डर भाव की न्यूनतम चाल", "Order tick size"],
  "Check the stock's tick size with your broker. Unknown uses a ₹0.01 mathematical grid only.":
    [
      "ब्रोकर से शेयर का टिक आकार जाँचें। अज्ञात होने पर केवल गणितीय ₹0.01 अंतर लगेगा।",
      "Broker se tick size check karein. Unknown par sirf mathematical ₹0.01 grid use hogi.",
    ],
  Unknown: ["अज्ञात", "Pata nahi"],
  "Available short-term capital loss (₹)": [
    "उपलब्ध अल्पकालिक पूँजी घाटा (₹)",
    "Available short-term capital loss (₹)",
  ],
  "Only eligible, unused losses; offsets short-term gains first, then long-term gains.":
    [
      "केवल योग्य, अप्रयुक्त घाटा; पहले अल्पकालिक फिर दीर्घकालिक लाभ से घटेगा।",
      "Sirf eligible unused loss; pehle STCG phir LTCG se adjust hoga.",
    ],
  "Available long-term capital loss (₹)": [
    "उपलब्ध दीर्घकालिक पूँजी घाटा (₹)",
    "Available long-term capital loss (₹)",
  ],
  "Only eligible, unused losses; can offset long-term gains only.": [
    "केवल योग्य अप्रयुक्त घाटा, सिर्फ दीर्घकालिक लाभ से घटता है।",
    "Sirf eligible unused loss; keval LTCG se adjust hota hai.",
  ],
  "Unused basic exemption allocated to STCG (₹)": [
    "STCG के लिए बची मूल कर छूट (₹)",
    "Unused basic exemption for STCG (₹)",
  ],
  "Optional: only if eligible. Enter your already-determined unused amount, not the full slab threshold.":
    [
      "केवल पात्र होने पर बची हुई निर्धारित छूट डालें, पूरी स्लैब सीमा नहीं।",
      "Eligible hon to pehle se nikali unused amount daalein, full slab limit nahi.",
    ],
  "Unused basic exemption allocated to LTCG (₹)": [
    "LTCG के लिए बची मूल कर छूट (₹)",
    "Unused basic exemption for LTCG (₹)",
  ],
  "Do not allocate the same unused amount to both gain types. Ask your tax adviser if unsure.":
    [
      "एक ही बची छूट दोनों में न डालें। संदेह हो तो कर सलाहकार से पूछें।",
      "Same unused amount dono mein na daalein. Doubt ho to tax adviser se poochhein.",
    ],
  "Separate buy orders": ["अलग खरीद ऑर्डर", "Separate buy orders"],
  "Enter how many separate buy orders made up this purchase. Some broker fees are charged per executed order. Because the app does not have each order's individual value, it assumes the total buy value was split equally across these orders.":
    [
      "कितने अलग खरीद ऑर्डर थे? कुछ शुल्क प्रति ऑर्डर लगते हैं। अनुमान में सभी ऑर्डर बराबर रकम के माने जाते हैं।",
      "Kitne buy orders the? Kuch fees per order lagti hain. App sab orders ki value equal maanta hai.",
    ],
  "Separate sell orders": ["अलग बिक्री ऑर्डर", "Separate sell orders"],
  "Enter how many separate sell orders made up this sale. Some brokerage and DP charges are charged per transaction/order. The calculator assumes the total sell value was split equally across these orders.":
    [
      "कितने अलग बिक्री ऑर्डर हैं? कुछ ब्रोकरेज और DP शुल्क प्रति ऑर्डर लगते हैं। सभी ऑर्डर बराबर रकम के माने जाते हैं।",
      "Kitne sell orders hain? Kuch brokerage aur DP fees per order hoti hain. App equal order value maanta hai.",
    ],
  "LTCG exemption already used": [
    "पहले इस्तेमाल की गई LTCG छूट",
    "LTCG allowance already used",
  ],
  "Enter how much of the ₹1,25,000 annual qualifying LTCG threshold has already been used (Section 112A under the 1961 Act / Section 198 under the 2025 Act). Enter ₹0 when none has been used.":
    [
      "₹1,25,000 वार्षिक योग्य LTCG सीमा में से कितना इस्तेमाल हुआ? (1961 अधिनियम धारा 112A / 2025 अधिनियम धारा 198)। नहीं हुआ तो ₹0।",
      "₹1,25,000 annual eligible LTCG limit mein se kitna use hua? (1961 Act 112A / 2025 Act 198). Nahi hua to ₹0.",
    ],
  "Annual taxable income before this sale": [
    "इस बिक्री से पहले वार्षिक कर योग्य आय",
    "Annual taxable income before sale",
  ],
  "Optional: used only for the surcharge estimate, not full annual tax.": [
    "वैकल्पिक: केवल अधिभार के अनुमान के लिए, पूरी वार्षिक कर गणना नहीं।",
    "Optional: sirf surcharge estimate ke liye, poora annual tax nahi.",
  ],
  "Enter other taxable income for the same tax year, after other adjustments and excluding this sale and losses allocated here. Marginal relief and full annual liability are not calculated.":
    [
      "उसी कर वर्ष की अन्य कर योग्य आय, अन्य समायोजन के बाद और इस बिक्री व यहाँ दर्ज घाटे को छोड़कर। सीमांत राहत और पूरा वार्षिक कर नहीं निकाला जाता।",
      "Same tax year ki other taxable income, adjustments ke baad; is sale aur yahan allocated losses ke bina. Marginal relief aur full annual tax calculate nahi hota.",
    ],
  "Calculation output": ["गणना परिणाम", "Calculation result"],
  "Enter the required trade details to generate an estimate.": [
    "अनुमान के लिए ट्रेड की जानकारी भरें।",
    "Estimate ke liye trade details daalein.",
  ],
  "Final net profit / loss": [
    "अंतिम अनुमानित मुनाफ़ा / घाटा",
    "Final estimated profit / loss",
  ],
  "effective net return": ["शुद्ध रिटर्न", "net return"],
  "Estimated broker proceeds (before income tax)": [
    "ब्रोकर से अनुमानित बिक्री रकम (आयकर से पहले)",
    "Broker se estimated amount (income tax se pehle)",
  ],
  "Estimated income tax to reserve": [
    "आयकर के लिए अलग रखें (अनुमान)",
    "Estimated income tax alag rakhein",
  ],
  "Money left after tax reserve": [
    "कर के लिए अलग रखने के बाद बची रकम",
    "Tax reserve ke baad bachi amount",
  ],
  "Profit before tax": ["कर से पहले मुनाफ़ा", "Tax se pehle profit"],
  "Break-even selling price": [
    "बिना मुनाफ़े या घाटे का बिक्री भाव",
    "Break-even sell price",
  ],
  "Not found within supported range": [
    "समर्थित सीमा में नहीं मिला",
    "Supported range mein nahi mila",
  ],
  "Estimated target selling price": [
    "अनुमानित लक्ष्य बिक्री भाव",
    "Estimated target sell price",
  ],
  "Estimated upper buying price": [
    "अनुमानित अधिकतम खरीद भाव",
    "Estimated maximum buy price",
  ],
  "A checked price per share that meets your net-profit target": [
    "एक शेयर का जाँचा हुआ भाव जो आपके शुद्ध मुनाफ़े का लक्ष्य पूरा करता है",
    "Checked per-share price jo net profit target meet karta hai",
  ],
  "A checked buying price per share that meets your net-return target": [
    "एक शेयर का जाँचा हुआ खरीद भाव जो शुद्ध रिटर्न का लक्ष्य पूरा करता है",
    "Checked buy price jo net return target meet karta hai",
  ],
  "Estimated net profit at this price": [
    "इस भाव पर अनुमानित शुद्ध मुनाफ़ा",
    "Is price par estimated net profit",
  ],
  "Effective net return": ["शुद्ध रिटर्न", "Net return"],
  "Total charges": ["कुल शुल्क", "Total charges"],
  "Estimated tax": ["अनुमानित कर", "Estimated tax"],
  "Preparing trade insights…": [
    "नतीजे की व्याख्या तैयार हो रही है…",
    "Result samjha rahe hain…",
  ],
  "Calculation breakdown": ["पूरा हिसाब", "Poora hisaab"],
  "Charges use the separately configured purchase and sale assumptions and tax rules. Rates are shown for audit purposes; the final contract note can differ by paise-level rounding, order splitting and account-specific charges.":
    [
      "खरीद और बिक्री के अलग शुल्क और कर नियम लगे हैं। असली कॉन्ट्रैक्ट नोट में राउंडिंग, ऑर्डर और खाते के शुल्क से अंतर हो सकता है।",
      "Buy aur sell ke alag assumptions aur tax rules hain. Actual contract note rounding, orders aur account fees se alag ho sakta hai.",
    ],
  Component: ["मद", "Item"],
  Rate: ["दर", "Rate"],
  Base: ["आधार रकम", "Base amount"],
  Amount: ["रकम", "Amount"],
  "How this was calculated": ["यह हिसाब कैसे निकला", "Hisaab kaise nikla"],
  "Profit before tax equals gross profit less configured charges. The tax estimate then applies the selected short/long-term treatment, the available annual LTCG threshold, eligible user-entered adjustments and indicative surcharge. STT is not deducted from capital gains. Return uses total purchase cost including fees. Tax is not normally withheld from ordinary resident broker sale proceeds. This is not an annual income-tax return.":
    [
      "कच्चे मुनाफ़े से शुल्क घटाकर कर से पहले मुनाफ़ा निकलता है। कर अनुमान में चुनी अवधि, बची वार्षिक LTCG सीमा, योग्य समायोजन और अनुमानित अधिभार लगते हैं। STT पूँजी लाभ से नहीं घटता। रिटर्न में शुल्क सहित खरीद लागत लगती है। सामान्य निवासी बिक्री में ब्रोकर आयकर नहीं काटता। यह वार्षिक आयकर रिटर्न नहीं है।",
      "Gross profit se charges ghata kar pre-tax profit milta hai. Tax estimate mein holding type, remaining annual LTCG limit, eligible adjustments aur estimated surcharge hain. STT capital gains se deduct nahi hota. Return total buy cost with fees par hai. Normal resident sale mein broker usually income tax nahi kaatta. Ye annual ITR nahi hai.",
    ],
  "Sources, assumptions & verification dates": [
    "स्रोत, मान्यताएँ और जाँच तारीखें",
    "Sources, assumptions aur verification dates",
  ],
  "Sale rules:": ["बिक्री नियम:", "Sale rules:"],
  ". Purchase rules:": [". खरीद नियम:", ". Buy rules:"],
  ". Revision:": [". संस्करण:", ". Revision:"],
  "Grid: ₹": ["भाव अंतर: ₹", "Grid: ₹"],
  "- recorded review": ["- दर्ज जाँच", "- recorded check"],
  "Actual tick size not confirmed.": [
    "असली टिक आकार की पुष्टि नहीं है।",
    "Actual tick size confirm nahi hai.",
  ],
  "Independent estimates based on published rules; not government-certified, broker-certified or investment advice. Check your contract note and applicable tax law.":
    [
      "प्रकाशित नियमों पर स्वतंत्र अनुमान; सरकारी या ब्रोकर प्रमाणित नहीं और निवेश सलाह नहीं। कॉन्ट्रैक्ट नोट और कर कानून जाँचें।",
      "Published rules par independent estimate; government/broker certified nahi, investment advice nahi. Contract note aur tax law check karein.",
    ],
  TRANSACTION: ["लेनदेन", "TRANSACTION"],
  "Buy value": ["खरीद रकम", "Buy value"],
  "Sell value": ["बिक्री रकम", "Sell value"],
  "Gross profit / loss": [
    "शुल्क से पहले मुनाफ़ा / घाटा",
    "Gross profit / loss",
  ],
  "Total purchase cost (with fees)": [
    "कुल खरीद लागत (शुल्क सहित)",
    "Total buy cost (fees samet)",
  ],
  CHARGES: ["शुल्क", "CHARGES"],
  "Purchase charges": ["खरीद शुल्क", "Buy charges"],
  "Sale charges": ["बिक्री शुल्क", "Sell charges"],
  TAX: ["कर", "TAX"],
  "Short-term gain before adjustments": [
    "समायोजन से पहले अल्पकालिक लाभ",
    "STCG before adjustments",
  ],
  "Long-term gain before adjustments": [
    "समायोजन से पहले दीर्घकालिक लाभ",
    "LTCG before adjustments",
  ],
  "STCG taxable gain": ["कर योग्य STCG", "Taxable STCG"],
  "LTCG taxable gain after allowance": [
    "छूट के बाद कर योग्य LTCG",
    "Allowance ke baad taxable LTCG",
  ],
  Surcharge: ["अधिभार", "Surcharge"],
  "Health & Education Cess": [
    "स्वास्थ्य व शिक्षा उपकर",
    "Health & Education Cess",
  ],
  "LTCG allowance applied": ["लगी LTCG छूट", "LTCG allowance used"],
  "Short-term loss used against STCG": [
    "STCG से घटाया अल्पकालिक घाटा",
    "STCG se adjusted short-term loss",
  ],
  "Short-term loss used against LTCG": [
    "LTCG से घटाया अल्पकालिक घाटा",
    "LTCG se adjusted short-term loss",
  ],
  "Long-term loss used against LTCG": [
    "LTCG से घटाया दीर्घकालिक घाटा",
    "LTCG se adjusted long-term loss",
  ],
  "Basic exemption used against STCG": [
    "STCG में लगी मूल छूट",
    "STCG mein used basic exemption",
  ],
  "Basic exemption used against LTCG": [
    "LTCG में लगी मूल छूट",
    "LTCG mein used basic exemption",
  ],
  "Total estimated tax": ["कुल अनुमानित कर", "Total estimated tax"],
  "After estimated tax reserve": [
    "अनुमानित कर अलग रखने के बाद",
    "Tax reserve ke baad",
  ],
  "Stock Sale Calculator": ["शेयर बिक्री कैलकुलेटर", "Stock Sale Calculator"],
  "See your estimated charges, tax and final net result before you sell.": [
    "बेचने से पहले अनुमानित शुल्क, कर और अंतिम नतीजा देखें।",
    "Bechne se pehle estimated charges, tax aur final result dekhein.",
  ],
  "Target Profit Calculator": [
    "लक्ष्य मुनाफ़ा कैलकुलेटर",
    "Target Profit Calculator",
  ],
  "Find an estimated selling price needed to reach the net profit you want.": [
    "चाहे गए शुद्ध मुनाफ़े के लिए अनुमानित बिक्री भाव जानें।",
    "Desired net profit ke liye estimated sell price jaanein.",
  ],
  "Maximum Buy Price": ["अधिकतम खरीद भाव", "Maximum Buy Price"],
  "Find an estimated upper buying price that can meet your required net return.":
    [
      "चाहे गए शुद्ध रिटर्न के लिए अनुमानित अधिकतम खरीद भाव जानें।",
      "Desired net return ke liye estimated maximum buy price jaanein.",
    ],
  "Could not save changes on this device.": [
    "इस डिवाइस पर बदलाव सहेजे नहीं जा सके।",
    "Is device par changes save nahi hue.",
  ],
  "Storage is unavailable on this device. You can still calculate normally.": [
    "इस डिवाइस पर स्टोरेज उपलब्ध नहीं है। गणना फिर भी कर सकते हैं।",
    "Storage available nahi hai. Calculation kar sakte hain.",
  ],
  "Could not clear saved inputs. Clear SellBuyIt's site data in your browser.":
    [
      "सहेजी जानकारी मिट नहीं सकी। ब्राउज़र में SellBuyIt का साइट डेटा मिटाएँ।",
      "Saved inputs delete nahi hue. Browser mein SellBuyIt site data clear karein.",
    ],
  "INDIAN EQUITY - DELIVERY": [
    "भारतीय शेयर - डिलीवरी",
    "INDIAN EQUITY - DELIVERY",
  ],
  "Trade details": ["ट्रेड की जानकारी", "Trade details"],
  "Required inputs": ["ज़रूरी जानकारी", "Zaroori details"],
  "Review prefilled values (examples or saved inputs) before calculating. For an older purchase, enter actual expenses in Advanced estimation inputs.":
    [
      "गणना से पहले उदाहरण या सहेजी जानकारी जाँचें। पुरानी खरीद के असली खर्च विस्तृत विकल्पों में भरें।",
      "Calculate karne se pehle example/saved inputs check karein. Purani buy ke actual expenses advanced inputs mein daalein.",
    ],
  "Target profit type": ["मुनाफ़े के लक्ष्य का प्रकार", "Target profit type"],
  "Choose Percentage when you want a return relative to your investment. Choose Rupee amount when you have a specific net profit figure in mind. In both cases, the target is treated as profit after estimated charges and tax.":
    [
      "निवेश के अनुपात में रिटर्न के लिए प्रतिशत, निश्चित मुनाफ़े के लिए रुपये चुनें। दोनों में शुल्क और अनुमानित कर के बाद का लक्ष्य है।",
      "Investment ke relative return ke liye percentage, fixed profit ke liye rupee amount. Dono targets charges aur estimated tax ke baad hain.",
    ],
  Percentage: ["प्रतिशत", "Percentage"],
  "Rupee amount": ["रुपये की रकम", "Rupee amount"],
  "Target net profit %": ["शुद्ध मुनाफ़े का लक्ष्य %", "Target net profit %"],
  "Target net profit amount": [
    "शुद्ध मुनाफ़े की लक्ष्य रकम",
    "Target net profit amount",
  ],
  "Enter the net profit you want as a percentage of your total purchase cost including fees. The result accounts for estimated charges and tax, so it is not the same as a simple price change percentage.":
    [
      "शुल्क सहित कुल खरीद लागत के प्रतिशत में शुद्ध मुनाफ़ा भरें। यह सिर्फ भाव में प्रतिशत बदलाव नहीं है।",
      "Total buy cost including fees ka net profit percentage daalein. Ye sirf price change nahi hai.",
    ],
  "Enter the rupee amount of net profit you want to keep after estimated charges and tax.":
    [
      "शुल्क व अनुमानित कर के बाद कितना मुनाफ़ा चाहिए, रुपये में भरें।",
      "Charges aur estimated tax ke baad kitna profit chahiye, rupees mein daalein.",
    ],
  "Required net profit %": ["ज़रूरी शुद्ध मुनाफ़ा %", "Required net profit %"],
  "Enter the minimum net return you require as a percentage of your total purchase cost including fees. The result includes estimated charges and tax, so it is not simply the difference between buy and sell prices.":
    [
      "शुल्क सहित खरीद लागत पर न्यूनतम शुद्ध रिटर्न प्रतिशत भरें। अनुमानित शुल्क और कर भी जुड़ते हैं।",
      "Fees samet total buy cost par minimum net return percent daalein. Charges aur estimated tax bhi count honge.",
    ],
  "Remember trade inputs on this device": [
    "इस डिवाइस पर ट्रेड जानकारी याद रखें",
    "Is device par trade inputs yaad rakhein",
  ],
  "Saves broker, trade prices, quantities and order counts on this browser only. Use on a private device. Dates, tax details, targets and results are not saved. Review your entries before calculating. Uncheck to delete saved inputs.":
    [
      "केवल इस ब्राउज़र में ब्रोकर, भाव, संख्या और ऑर्डर सहेजता है। निजी डिवाइस पर उपयोग करें। तारीख, कर, लक्ष्य और नतीजे नहीं सहेजे जाते। हटाने के लिए विकल्प बंद करें।",
      "Sirf is browser mein broker, prices, quantities aur orders save honge. Private device par use karein. Dates, tax details, targets aur results save nahi hote. Uncheck karke delete karein.",
    ],
  "Calculating...": ["हिसाब लग रहा है…", "Calculate ho raha hai…"],
  Calculate: ["गणना करें", "Calculate karein"],
  "target price": ["लक्ष्य भाव", "target price"],
  "maximum buy price": ["अधिकतम खरीद भाव", "maximum buy price"],
  "sale outcome": ["बिक्री नतीजा", "sale result"],
  "How this calculator works": [
    "यह कैलकुलेटर कैसे काम करता है",
    "Calculator kaise kaam karta hai",
  ],
  "Enter the price you expect to sell at. The calculator shows what you keep after configured charges and an estimated transaction-level tax, plus the selling price where the trade reaches break-even.":
    [
      "बिक्री भाव भरें। शुल्क और अनुमानित कर के बाद बची रकम और बिना मुनाफ़े या घाटे वाला भाव देखें।",
      "Expected sell price daalein. Charges aur estimated tax ke baad bachi amount aur break-even price dekhein.",
    ],
  "Enter the amount or percentage of net profit you want. The calculator works backwards from your buy price and trade details to find a checked estimated selling price that meets that target after configured charges and estimated tax.":
    [
      "चाहा हुआ शुद्ध मुनाफ़ा रुपये या प्रतिशत में भरें। खरीद भाव से शुल्क और अनुमानित कर के बाद लक्ष्य पूरा करने वाला बिक्री भाव निकलेगा।",
      "Desired net profit amount ya percent daalein. Buy price se target meet karne wala estimated sell price niklega, charges aur tax ke baad.",
    ],
  "Enter the expected selling price and the net return you require. The calculator works backwards to find an estimated upper buying price that meets that target after configured charges and estimated tax.":
    [
      "अनुमानित बिक्री भाव और ज़रूरी शुद्ध रिटर्न भरें। शुल्क और अनुमानित कर के बाद लक्ष्य पूरा करने वाला अधिकतम खरीद भाव देखें।",
      "Expected sell price aur required net return daalein. Charges aur estimated tax ke baad target meet karne wala estimated maximum buy price dekhein.",
    ],
  "Find out what you keep after charges and tax.": [
    "शुल्क और कर के बाद बची रकम जानें।",
    "Charges aur tax ke baad bachi amount dekhein.",
  ],
  "Find the selling price you need for your goal.": [
    "लक्ष्य के लिए बिक्री भाव जानें।",
    "Goal ke liye sell price jaanein.",
  ],
  "Find the most you can pay for a share.": [
    "अनुमानित अधिकतम खरीद भाव जानें।",
    "Estimated maximum buy price jaanein.",
  ],
  "PAGE NOT FOUND": ["पेज नहीं मिला", "PAGE NOT FOUND"],
  "This page doesn’t add up.": ["यह पेज नहीं मिला।", "Ye page nahi mila."],
  "The page you’re looking for may have moved or the address may be incorrect. Your next calculation is just a click away.":
    [
      "पता गलत हो सकता है या पेज हट गया है। नीचे से कैलकुलेटर चुनें।",
      "Address galat ho sakta hai ya page move hua hai. Neeche calculator chunien.",
    ],
  "Available calculators": ["उपलब्ध कैलकुलेटर", "Available calculators"],
  "Loading page": ["पेज लोड हो रहा है", "Page load ho raha hai"],
  "Loading page…": ["पेज लोड हो रहा है…", "Page load ho raha hai…"],
  "Show help": ["मदद देखें", "Help dekhein"],
  "Reset inputs": ["जानकारी रीसेट करें", "Inputs reset karein"],
  "Load example": ["उदाहरण भरें", "Example bharein"],
  "Undo reset / example": [
    "पिछली जानकारी वापस लाएँ",
    "Pichhle inputs wapas laayein",
  ],
  "Simple mode assumes one buy and one sell order, the full unused LTCG allowance and no extra tax adjustments. Open advanced inputs to use your own values.":
    [
      "सरल मोड में एक खरीद और एक बिक्री ऑर्डर, पूरी अप्रयुक्त LTCG छूट और कोई अतिरिक्त कर समायोजन नहीं माना जाता है। अपनी जानकारी के लिए विस्तृत विकल्प खोलें।",
      "Simple mode mein ek buy aur ek sell order, poori bachi LTCG allowance aur koi extra tax adjustment nahi maana jata. Apni values ke liye advanced inputs kholein.",
    ],
  "Open quick calculator": [
    "साधारण कैलकुलेटर खोलें",
    "Quick calculator kholein",
  ],
  "Basic arithmetic only. Percent divides the displayed number by 100.": [
    "साधारण हिसाब। प्रतिशत बटन दिखाई गई संख्या को 100 से भाग देता है।",
    "Basic hisaab. Percent button displayed number ko 100 se divide karta hai.",
  ],
  "Invalid calculation": ["अमान्य गणना", "Invalid calculation"],
  "Clear calculator": ["कैलकुलेटर साफ़ करें", "Calculator clear karein"],
  "Delete digit": ["अंक हटाएँ", "Digit delete karein"],
  "Copy result": ["नतीजा कॉपी करें", "Result copy karein"],
  "Estimated selling price": ["अनुमानित बिक्री भाव", "Estimated sell price"],
  "Estimated maximum buying price": [
    "अनुमानित अधिकतम खरीद भाव",
    "Estimated maximum buy price",
  ],
  "You would make a loss": [
    "आपको अनुमानित घाटा होगा",
    "Aapko estimated loss hoga",
  ],
  "You would make a profit": [
    "आपको अनुमानित मुनाफ़ा होगा",
    "Aapko estimated profit hoga",
  ],
  "You would roughly break even": [
    "लगभग न मुनाफ़ा न घाटा",
    "Lagbhag na profit na loss",
  ],
  "What you paid for the shares": [
    "शेयरों के लिए दी गई रकम",
    "Shares ke liye di hui amount",
  ],
  "What the shares would sell for": [
    "शेयर बेचने से मिलने वाली कुल रकम",
    "Shares bechne ki total amount",
  ],
  "Buying and selling fees reduce your profit": [
    "खरीद और बिक्री शुल्क से मुनाफ़ा घटता है",
    "Buy aur sell charges se profit kam hota hai",
  ],
  "What the broker would pay before income tax": [
    "आयकर से पहले ब्रोकर से मिलने वाली अनुमानित रकम",
    "Income tax se pehle broker se estimated amount",
  ],
  "Keep this estimated amount aside for income tax; it is usually not taken by the broker on an ordinary resident sale.":
    [
      "आयकर के लिए यह अनुमानित रकम अलग रखें। सामान्य निवासी बिक्री में ब्रोकर इसे आम तौर पर नहीं काटता।",
      "Income tax ke liye ye estimated amount alag rakhein. Normal resident sale mein broker usually ise nahi kaatta.",
    ],
  "Money left after the estimated tax reserve": [
    "अनुमानित कर अलग रखने के बाद बची रकम",
    "Estimated tax alag rakhne ke baad bachi amount",
  ],
  "After recovering your full purchase cost including fees, this is your estimated profit or loss.":
    [
      "शुल्क सहित पूरी खरीद लागत वापस निकालने के बाद यह अनुमानित मुनाफ़ा या घाटा है।",
      "Fees samet poori buy cost recover karne ke baad ye estimated profit ya loss hai.",
    ],
  "Trade insights": ["ट्रेड का आसान हिसाब", "Trade ka aasaan hisaab"],
  "TRADE INSIGHTS": ["ट्रेड का आसान हिसाब", "TRADE INSIGHTS"],
  "Your broker's profit and the money you keep can be different. These are estimates, not advice to buy or sell.":
    [
      "ब्रोकर का दिखाया मुनाफ़ा और आपके पास बची रकम अलग हो सकती हैं। ये अनुमान हैं, खरीदने या बेचने की सलाह नहीं।",
      "Broker ka dikhaya profit aur aapke paas bachi amount alag ho sakti hai. Ye estimates hain, buy/sell advice nahi.",
    ],
  "Explain my result": ["मेरा नतीजा समझाएँ", "Mera result samjhaayein"],
  "This price was checked against your target after estimated fees and tax. It is not a market prediction or a guaranteed best price.":
    [
      "इस भाव को अनुमानित शुल्क और कर के बाद लक्ष्य के लिए जाँचा गया। यह बाज़ार का पूर्वानुमान या सर्वोत्तम भाव की गारंटी नहीं है।",
      "Ye price estimated fees aur tax ke baad target ke liye check hua hai. Market prediction ya guaranteed best price nahi hai.",
    ],
  "Net return on your full purchase cost": [
    "कुल खरीद लागत पर शुद्ध रिटर्न",
    "Total buy cost par net return",
  ],
  "Estimated price per share to recover your costs without a loss": [
    "बिना घाटे लागत वापस पाने का अनुमानित प्रति शेयर भाव",
    "Bina loss costs recover karne ka estimated per-share price",
  ],
  "Your actual annual income tax may be different. Check your broker statement and tax rules.":
    [
      "आपका असली वार्षिक आयकर अलग हो सकता है। ब्रोकर स्टेटमेंट और कर नियम जाँचें।",
      "Actual annual income tax alag ho sakta hai. Broker statement aur tax rules check karein.",
    ],
  "Resident individual, qualifying listed equity delivery only. One security; equal order values; one sell day; no corporate action or special account adjustments.":
    [
      "केवल निवासी व्यक्ति की योग्य सूचीबद्ध शेयर डिलीवरी। एक शेयर प्रकार, बराबर ऑर्डर रकम, एक बिक्री दिन; कॉर्पोरेट कार्रवाई या विशेष खाते का समायोजन नहीं।",
      "Sirf resident individual ki eligible listed equity delivery. Ek security, equal order values, ek sell day; corporate action ya special account adjustments nahi.",
    ],
  "Income tax is an estimate, not normally withheld by the broker on an ordinary resident sale. Annual tax, surcharge marginal relief, rebates, exemptions and loss eligibility require independent verification.":
    [
      "आयकर अनुमान है, सामान्य निवासी बिक्री में ब्रोकर आम तौर पर नहीं काटता। वार्षिक कर, सीमांत राहत, रिबेट, छूट व घाटे की पात्रता अलग जाँचें।",
      "Income tax estimate hai, normal resident sale mein broker usually nahi kaatta. Annual tax, marginal relief, rebates, exemptions aur loss eligibility alag verify karein.",
    ],
  "Purchase date/actual expenses not supplied: purchase fees use the sale-date tariff as an approximation, not reconstructed historical costs.":
    [
      "खरीद तारीख या असली खर्च नहीं दिए: बिक्री तारीख के शुल्क से खरीद का अनुमान है, ऐतिहासिक लागत नहीं।",
      "Buy date/actual expenses nahi diye: buy fees sale-date tariff se estimate hain, historical costs nahi.",
    ],
  "Purchase and sale use the same selected broker/exchange/category; enter actual purchase expenses if these differed.":
    [
      "खरीद और बिक्री में वही चुना ब्रोकर/एक्सचेंज/श्रेणी है; अलग होने पर असली खरीद खर्च डालें।",
      "Buy aur sell mein same selected broker/exchange/category hai; alag the to actual buy expenses daalein.",
    ],
  "Mixed quantities share one average buy price and allocated fees. This is not FIFO or a lot-level tax calculation.":
    [
      "मिश्रित शेयरों में एक औसत खरीद भाव और बाँटे गए शुल्क हैं। यह FIFO या हर खरीद की कर गणना नहीं है।",
      "Mixed quantities mein ek average buy price aur allocated fees hain. Ye FIFO ya lot-level tax nahi hai.",
    ],
  "Annual taxable income not supplied: surcharge uses this sale's net gains only; actual surcharge may differ.":
    [
      "वार्षिक कर योग्य आय नहीं दी: अधिभार केवल इस बिक्री के शुद्ध लाभ पर अनुमानित है; असली अलग हो सकता है।",
      "Annual taxable income nahi di: surcharge sirf is sale ke net gains par estimate hai; actual alag ho sakta hai.",
    ],
  "BSE tariff must be confirmed from the scrip/category and settlement mechanism. Special settlement offsets and odd-lot exceptions are not modelled.":
    [
      "BSE शुल्क शेयर श्रेणी और सेटलमेंट से जाँचें। विशेष सेटलमेंट समायोजन व odd-lot अपवाद शामिल नहीं हैं।",
      "BSE tariff scrip/category aur settlement se confirm karein. Special settlement offsets aur odd-lot exceptions model nahi kiye hain.",
    ],
  "Sale date is later than the last targeted rule review; later tariff/law changes are not known to this version.":
    [
      "बिक्री तारीख अंतिम नियम जाँच के बाद है। बाद के शुल्क/कानून बदलाव इस संस्करण को ज्ञात नहीं हैं।",
      "Sale date last rule review ke baad hai. Baad ke tariff/law changes is version ko pata nahi hain.",
    ],
  "Verified on the selected price grid. Fee/tax discontinuities may permit a better price outside the bounded search. Confirm the security's actual tick size and order restrictions.":
    [
      "चुने भाव अंतर पर जाँचा गया। शुल्क/कर की सीमाओं से खोज के बाहर बेहतर भाव संभव है। असली टिक आकार व ऑर्डर प्रतिबंध जाँचें।",
      "Selected price grid par verify hua. Fee/tax thresholds se search range ke bahar better price mumkin hai. Actual tick size aur order restrictions check karein.",
    ],
  "Please correct the highlighted fields.": [
    "चिह्नित जानकारी सही करें।",
    "Highlighted fields sahi karein.",
  ],
  "The calculator service returned an unexpected response. Please try again.": [
    "कैलकुलेटर से अनपेक्षित जवाब मिला। फिर कोशिश करें।",
    "Calculator se unexpected response aaya. Phir try karein.",
  ],
  "The calculation could not be completed. Please check the highlighted fields.":
    [
      "गणना पूरी नहीं हुई। चिह्नित जानकारी जाँचें।",
      "Calculation complete nahi hui. Highlighted fields check karein.",
    ],
  "You're offline. Reconnect to the internet and try again. Your current inputs are still here.":
    [
      "इंटरनेट बंद है। फिर कनेक्ट करके कोशिश करें। आपकी जानकारी अभी मौजूद है।",
      "Aap offline hain. Internet reconnect karke try karein. Inputs abhi yahin hain.",
    ],
  "We couldn't reach the calculator service. Please check your connection and try again.":
    [
      "कैलकुलेटर सेवा से संपर्क नहीं हुआ। कनेक्शन जाँचकर फिर कोशिश करें।",
      "Calculator service connect nahi hui. Connection check karke try karein.",
    ],
  "Enter the number of separate buy orders as a positive whole number.": [
    "खरीद ऑर्डर की धनात्मक पूर्ण संख्या डालें।",
    "Buy orders ki positive whole number daalein.",
  ],
  "Enter the number of separate sell orders as a positive whole number.": [
    "बिक्री ऑर्डर की धनात्मक पूर्ण संख्या डालें।",
    "Sell orders ki positive whole number daalein.",
  ],
  "Choose the transaction date.": [
    "लेनदेन तारीख चुनें।",
    "Transaction date chunien.",
  ],
  "Choose the BSE fee category for your stock.": [
    "शेयर की BSE शुल्क श्रेणी चुनें।",
    "Stock ki BSE fee category chunien.",
  ],
  "Enter the number of short-term shares.": [
    "अल्पकालिक शेयरों की संख्या डालें।",
    "Short-term shares ki quantity daalein.",
  ],
  "Enter the number of long-term shares.": [
    "दीर्घकालिक शेयरों की संख्या डालें।",
    "Long-term shares ki quantity daalein.",
  ],
  "Enter the number of shares as a positive whole number.": [
    "शेयरों की धनात्मक पूर्ण संख्या डालें।",
    "Shares ki positive whole number daalein.",
  ],
  "Enter your average buy price as a number greater than zero.": [
    "औसत खरीद भाव शून्य से अधिक डालें।",
    "Average buy price zero se zyada daalein.",
  ],
  "Enter the selling price as a number greater than zero.": [
    "बिक्री भाव शून्य से अधिक डालें।",
    "Sell price zero se zyada daalein.",
  ],
  "Enter the expected selling price as a number greater than zero.": [
    "अनुमानित बिक्री भाव शून्य से अधिक डालें।",
    "Expected sell price zero se zyada daalein.",
  ],
  "Enter a non-negative LTCG allowance amount.": [
    "LTCG छूट रकम शून्य या अधिक डालें।",
    "LTCG allowance zero ya zyada daalein.",
  ],
  "This amount cannot be more than ₹1,25,000.": [
    "रकम ₹1,25,000 से अधिक नहीं हो सकती।",
    "Amount ₹1,25,000 se zyada nahi ho sakti.",
  ],
  "Enter a non-negative annual taxable income amount.": [
    "वार्षिक कर योग्य आय शून्य या अधिक डालें।",
    "Annual taxable income zero ya zyada daalein.",
  ],
  "Choose a purchase date no later than the sale date.": [
    "खरीद तारीख बिक्री के बाद नहीं हो सकती।",
    "Buy date sale date ke baad nahi ho sakti.",
  ],
  "Enter at most 10 lakh shares.": [
    "अधिकतम 10 लाख शेयर डालें।",
    "Maximum 10 lakh shares daalein.",
  ],
  "Enter at most 10,000 orders and no more orders than shares.": [
    "अधिकतम 10,000 ऑर्डर, और शेयरों की संख्या से अधिक नहीं।",
    "Maximum 10,000 orders aur shares se zyada nahi.",
  ],
  "Enter a price from ₹0.01 to ₹1 crore.": [
    "₹0.01 से ₹1 करोड़ तक का भाव डालें।",
    "₹0.01 se ₹1 crore tak price daalein.",
  ],
  "Enter a valid non-negative rupee amount.": [
    "सही शून्य या अधिक रुपये की रकम डालें।",
    "Valid non-negative rupee amount daalein.",
  ],
  "Enter both total and deductible purchase expenses, including zero if applicable.":
    [
      "कुल और कर में मान्य खरीद खर्च दोनों डालें, लागू होने पर शून्य।",
      "Total aur deductible buy expenses dono daalein, applicable ho to zero.",
    ],
  "Deductible expenses cannot exceed total expenses.": [
    "कर में मान्य खर्च कुल खर्च से अधिक नहीं हो सकता।",
    "Deductible expenses total expenses se zyada nahi ho sakte.",
  ],
  "Combined unused basic exemption cannot exceed ₹5 lakh; enter only the amount actually available.":
    [
      "कुल बची मूल छूट ₹5 लाख से अधिक नहीं हो सकती; केवल उपलब्ध रकम डालें।",
      "Combined unused basic exemption ₹5 lakh se zyada nahi; sirf available amount daalein.",
    ],
  "Enter the net-profit target you want to achieve.": [
    "चाहा गया शुद्ध मुनाफ़ा लक्ष्य डालें।",
    "Desired net profit target daalein.",
  ],
  "Enter the net-profit percentage you require.": [
    "चाहा गया शुद्ध मुनाफ़ा प्रतिशत डालें।",
    "Required net profit percentage daalein.",
  ],
  "Choose whether your target is a percentage or a rupee amount.": [
    "लक्ष्य प्रतिशत है या रुपये की रकम, चुनें।",
    "Target percentage hai ya rupee amount, chunien.",
  ],
  "₹375/crore: A/B and non-exclusive E/F/FC/G/GC/I/W/T scrips": [
    "₹375/करोड़: A/B और non-exclusive E/F/FC/G/GC/I/W/T",
    "₹375/crore: A/B aur non-exclusive E/F/FC/G/GC/I/W/T",
  ],
  "₹275/crore: M/MT/TS/MS/IF/IT/R and exclusive E/F/FC/G/GC/I/W/T scrips": [
    "₹275/करोड़: M/MT/TS/MS/IF/IT/R और exclusive E/F/FC/G/GC/I/W/T",
    "₹275/crore: M/MT/TS/MS/IF/IT/R aur exclusive E/F/FC/G/GC/I/W/T",
  ],
  "₹10,000/crore: X/XT/Z scrips": [
    "₹10,000/करोड़: X/XT/Z शेयर",
    "₹10,000/crore: X/XT/Z shares",
  ],
  "₹1,00,000/crore: only if confirmed (special settlement exceptions excluded)":
    [
      "₹1,00,000/करोड़: पुष्टि होने पर ही (विशेष सेटलमेंट अपवाद शामिल नहीं)",
      "₹1,00,000/crore: sirf confirm hone par (special settlement exceptions nahi)",
    ],
  "Stamp duty": ["स्टाम्प शुल्क", "Stamp duty"],
  "DP charges": ["DP शुल्क", "DP charges"],
  "Actual purchase expenses (deductible)": [
    "असली खरीद खर्च (कर में मान्य)",
    "Actual buy expenses (deductible)",
  ],
  "Actual purchase expenses (non-deductible)": [
    "असली खरीद खर्च (कर में अमान्य)",
    "Actual buy expenses (non-deductible)",
  ],
  Flat: ["निश्चित", "Fixed"],
  "Something went wrong.": ["कुछ गड़बड़ हुई।", "Kuch gadbad hui."],
  "Reload the page to get back to your calculation.": [
    "गणना पर वापस जाने के लिए पेज फिर लोड करें।",
    "Calculation par wapas jaane ke liye page reload karein.",
  ],
  "Reload page": ["पेज फिर लोड करें", "Page reload karein"],
  "Go to Stock Sale Calculator": [
    "शेयर बिक्री कैलकुलेटर खोलें",
    "Stock Sale Calculator kholein",
  ],
  "Brokerage - buy": ["ब्रोकरेज - खरीद", "Brokerage - buy"],
  "Brokerage - sell": ["ब्रोकरेज - बिक्री", "Brokerage - sell"],
  "STT - buy": ["STT - खरीद", "STT - buy"],
  "STT - sell": ["STT - बिक्री", "STT - sell"],
  "Exchange transaction charges - buy": [
    "एक्सचेंज लेनदेन शुल्क - खरीद",
    "Exchange transaction charges - buy",
  ],
  "Exchange transaction charges - sell": [
    "एक्सचेंज लेनदेन शुल्क - बिक्री",
    "Exchange transaction charges - sell",
  ],
  "SEBI turnover fees - buy": ["SEBI शुल्क - खरीद", "SEBI turnover fees - buy"],
  "SEBI turnover fees - sell": [
    "SEBI शुल्क - बिक्री",
    "SEBI turnover fees - sell",
  ],
  "IPFT - buy": ["IPFT - खरीद", "IPFT - buy"],
  "IPFT - sell": ["IPFT - बिक्री", "IPFT - sell"],
  "GST - buy": ["GST - खरीद", "GST - buy"],
  "GST - sell": ["GST - बिक्री", "GST - sell"],
  "Maximum Buy Price Calculator": [
    "अधिकतम खरीद भाव कैलकुलेटर",
    "Maximum Buy Price Calculator",
  ],
  "Page not found": ["पेज नहीं मिला", "Page nahi mila"],
  "Find the right SellBuyIt calculator.": [
    "सही SellBuyIt कैलकुलेटर चुनें।",
    "Sahi SellBuyIt calculator chunien.",
  ],
  "Estimate Indian stock sale charges, taxes and the amount you keep after selling.":
    [
      "भारतीय शेयर बिक्री के शुल्क, कर और बची रकम का अनुमान।",
      "Indian stock sale ke charges, tax aur bachi amount ka estimate.",
    ],
  "Find the selling price needed to reach your desired net profit after estimated Indian equity trading charges and tax.":
    [
      "अनुमानित भारतीय शेयर शुल्क और कर के बाद लक्ष्य मुनाफ़े का बिक्री भाव जानें।",
      "Estimated Indian equity charges aur tax ke baad desired profit ka sell price jaanein.",
    ],
  "Find the highest price you can pay for a share while meeting your target net return after estimated charges and tax.":
    [
      "अनुमानित शुल्क और कर के बाद लक्ष्य रिटर्न वाला खरीद भाव जानें।",
      "Estimated charges aur tax ke baad target return ka buy price jaanein.",
    ],
  Copied: ["कॉपी हो गया", "Copy ho gaya"],
  "Select and copy the displayed number manually.": [
    "दिखाई गई संख्या चुनकर कॉपी करें।",
    "Displayed number select karke manually copy karein.",
  ],
  "Purchase charge difference": [
    "खरीद शुल्क का अंतर",
    "Buy charges ka difference",
  ],
  "Sale charge difference": [
    "बिक्री शुल्क का अंतर",
    "Sell charges ka difference",
  ],
};
