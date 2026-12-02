import { plainLanguageMessages } from "./plainLanguageMessages.js";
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
  ...Object.fromEntries(
    Object.entries(plainLanguageMessages).map(([key, [, hi, hinglish]]) => [
      key, [hi, hinglish],
    ]),
  ),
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
  "SellBuyIt home": ["SellBuyIt मुख्य पेज", "SellBuyIt home"],
  Broker: ["ब्रोकर", "Broker"],
  Exchange: ["एक्सचेंज", "Exchange"],
  "BSE fee category": ["BSE शुल्क श्रेणी", "BSE fee category"],
  "Check the stock's BSE group and whether it is exclusive/non-exclusive in your broker or BSE scrip master.":
    [
      "ब्रोकर या BSE सूची में शेयर की श्रेणी और exclusive/non-exclusive स्थिति देखें।",
      "Broker ya BSE list mein stock group aur exclusive/non-exclusive status dekhein.",
    ],
  "Holding type": ["शेयर रखने की अवधि", "Holding period"],
  "Short Term": ["अल्पकालिक", "Short Term"],
  "Long Term": ["दीर्घकालिक", "Long Term"],
  "Short + Long Term": ["दोनों अवधियाँ", "Short + Long Term"],
  "Short-term shares": ["अल्पकालिक शेयर", "Short-term shares"],
  "Long-term shares": ["दीर्घकालिक शेयर", "Long-term shares"],
  "Number of shares": ["शेयरों की संख्या", "Kitne shares"],
  "Average buy price": ["औसत खरीद भाव", "Average buy price"],
  "Expected selling price": ["अनुमानित बिक्री भाव", "Expected sell price"],
  "Selling price": ["बिक्री भाव", "Sell price"],
  "Sale / expected sale date": ["बिक्री / संभावित बिक्री तारीख", "Sale date"],
  "This matters only for brokers whose DP tariff differs by category.": [
    "केवल उन ब्रोकरों के लिए जहाँ श्रेणी से DP शुल्क बदलता है।",
    "Sirf un brokers ke liye jahan category se DP fee badalti hai.",
  ],
  Male: ["पुरुष", "Male"],
  Female: ["महिला", "Female"],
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
  "Separate sell orders": ["अलग बिक्री ऑर्डर", "Separate sell orders"],
  "Annual taxable income before this sale": [
    "इस बिक्री से पहले वार्षिक कर योग्य आय",
    "Annual taxable income before sale",
  ],
  "Optional: used only for the surcharge estimate, not full annual tax.": [
    "वैकल्पिक: केवल अधिभार के अनुमान के लिए, पूरी वार्षिक कर गणना नहीं।",
    "Optional: sirf surcharge estimate ke liye, poora annual tax nahi.",
  ],
  "Calculation output": ["गणना परिणाम", "Calculation result"],
  "Enter the required trade details to generate an estimate.": [
    "अनुमान के लिए ट्रेड की जानकारी भरें।",
    "Estimate ke liye trade details daalein.",
  ],
  "Estimated net profit / loss": [
    "अंतिम अनुमानित मुनाफ़ा / घाटा",
    "Final estimated profit / loss",
  ],
  "effective net return": ["शुद्ध रिटर्न", "net return"],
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
  "Calculation breakdown": ["पूरा हिसाब", "Poora hisaab"],
  Component: ["मद", "Item"],
  Rate: ["दर", "Rate"],
  Base: ["आधार रकम", "Base amount"],
  Amount: ["रकम", "Amount"],
  "How this was calculated": ["यह हिसाब कैसे निकला", "Hisaab kaise nikla"],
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
  TRANSACTION: ["लेनदेन", "TRANSACTION"],
  "Buy value": ["खरीद रकम", "Buy value"],
  "Sell value": ["बिक्री रकम", "Sell value"],
  "Gross profit / loss": [
    "शुल्क से पहले मुनाफ़ा / घाटा",
    "Gross profit / loss",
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
  "Target profit type": ["मुनाफ़े के लक्ष्य का प्रकार", "Target profit type"],
  Percentage: ["प्रतिशत", "Percentage"],
  "Rupee amount": ["रुपये की रकम", "Rupee amount"],
  "Target net profit %": ["शुद्ध मुनाफ़े का लक्ष्य %", "Target net profit %"],
  "Target net profit amount": [
    "शुद्ध मुनाफ़े की लक्ष्य रकम",
    "Target net profit amount",
  ],
  "Enter the rupee amount of net profit you want to keep after estimated charges and tax.":
    [
      "शुल्क व अनुमानित कर के बाद कितना मुनाफ़ा चाहिए, रुपये में भरें।",
      "Charges aur estimated tax ke baad kitna profit chahiye, rupees mein daalein.",
    ],
  "Required net profit %": ["ज़रूरी शुद्ध मुनाफ़ा %", "Required net profit %"],
  "Remember trade inputs on this device": [
    "इस डिवाइस पर ट्रेड जानकारी याद रखें",
    "Is device par trade inputs yaad rakhein",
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
  "Find out what you keep after charges and tax.": [
    "शुल्क और कर के बाद बची रकम जानें।",
    "Charges aur tax ke baad bachi amount dekhein.",
  ],
  "Find the selling price you need for your goal.": [
    "लक्ष्य के लिए बिक्री भाव जानें।",
    "Goal ke liye sell price jaanein.",
  ],
  "Estimate a buying price for your return goal.": [
    "अनुमानित अधिकतम खरीद भाव जानें।",
    "Estimated maximum buy price jaanein.",
  ],
  "PAGE NOT FOUND": ["पेज नहीं मिला", "PAGE NOT FOUND"],
  "This page doesn’t add up.": ["यह पेज नहीं मिला।", "Ye page nahi mila."],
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
  "Explain my result": ["मेरा नतीजा समझाएँ", "Mera result samjhaayein"],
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
  "Estimate a maximum buying price for your target return after charges and tax.":
    [
      "अनुमानित शुल्क और कर के बाद लक्ष्य रिटर्न वाला खरीद भाव जानें।",
      "Estimated charges aur tax ke baad target return ka buy price jaanein.",
    ],
  Copied: ["कॉपी हो गया", "Copy ho gaya"],
  "Select and copy the displayed number manually.": [
    "दिखाई गई संख्या चुनकर कॉपी करें।",
    "Displayed number select karke manually copy karein.",
  ],
  "Purchase charge difference": ["खरीद शुल्क का अंतर", "Buy charges ka difference"],
  "Sale charge difference": ["बिक्री शुल्क का अंतर", "Sell charges ka difference"],
};
