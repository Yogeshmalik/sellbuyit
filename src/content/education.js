// Stage 3 educational content. Examples are deliberately hypothetical, not a second financial engine.
// Each text tuple is English, Hindi, Hinglish. Keep financial meaning equivalent.
export const local = (language, tuple) =>
  tuple[language === "hi" ? 1 : language === "hinglish" ? 2 : 0];
export const guideCards = [
  {
    to: "/calculator",
    title: "Stock Sale",
    text: [
      "Enter the buy price, expected sale price, quantity, broker and holding type. Check broker proceeds separately from profit after the estimated tax reserve.",
      "खरीद भाव, बिक्री भाव, शेयरों की संख्या, ब्रोकर और होल्डिंग प्रकार भरें। ब्रोकर से मिलने वाली रकम और अनुमानित टैक्स के बाद का मुनाफ़ा अलग देखें।",
      "Buy price, expected sell price, quantity, broker aur holding type bharein. Broker se milne wali amount aur estimated tax ke baad profit alag dekhein.",
    ],
  },
  {
    to: "/target-profit",
    title: "Target Profit",
    text: [
      "Enter your purchase details and the net profit you want in rupees or percentage. The result is a checked price estimate, not a promise of execution.",
      "खरीद की जानकारी और रुपये या प्रतिशत में मनचाहा शुद्ध मुनाफ़ा भरें। नतीजा जाँचा गया अनुमानित भाव है, ऑर्डर पूरा होने की गारंटी नहीं।",
      "Purchase details aur rupees ya percentage mein desired net profit bharein. Result checked price estimate hai, execution ki guarantee nahi.",
    ],
  },
  {
    to: "/maximum-buy-price",
    title: "Maximum Buy",
    text: [
      "Enter your assumed future selling price and desired net return. The result estimates an upper buying price; the future selling price is your assumption, not a forecast.",
      "भविष्य का अनुमानित बिक्री भाव और मनचाहा शुद्ध रिटर्न भरें। नतीजा खरीद की अनुमानित अधिकतम कीमत है; भविष्य का भाव आपका अनुमान है, भविष्यवाणी नहीं।",
      "Assumed future sell price aur desired net return bharein. Result estimated upper buy price hai; future price aapka assumption hai, prediction nahi.",
    ],
  },
];
export const journey = [
  ["Buy", "खरीदें", "Buy karein"],
  [
    "The share value and buying charges make up your acquisition cost. Use actual older purchase expenses if the calculator lacks historical rules.",
    "शेयरों की कीमत और खरीद शुल्क मिलकर कुल खरीद लागत बनाते हैं। पुराने नियम उपलब्ध न हों तो वास्तविक पुराने खरीद खर्च भरें।",
    "Share value aur buying charges milkar total acquisition cost bante hain. Purane rules available na hon to actual purchase expenses bharein.",
  ],
  ["Hold", "होल्ड करें", "Hold karein"],
  [
    "Holding duration affects tax classification. For multiple purchases, check the lots in the demat account; the Stock Sale calculator does not automatically allocate lots; use Trade Planning for FIFO.",
    "होल्डिंग की अवधि टैक्स का प्रकार तय करती है। कई खरीद होने पर डीमैट खाते की लॉट जाँचें; स्टॉक सेल कैलकुलेटर में FIFO नहीं है; Trade Planning में FIFO उपलब्ध है।",
    "Holding duration tax classification par asar dalti hai. Multiple purchases mein demat lots check karein; Stock Sale calculator automatic FIFO nahi karta; Trade Planning mein FIFO use karein.",
  ],
  ["Sell", "बेचें", "Sell karein"],
  [
    "Selling charges reduce the gross sale value. DP fees may be posted separately in the broker ledger.",
    "बिक्री शुल्क कुल बिक्री रकम घटाते हैं। डीपी शुल्क ब्रोकर के लेजर में अलग दिख सकते हैं।",
    "Selling charges gross sale value kam karte hain. DP fees broker ledger mein alag aa sakti hain.",
  ],
  ["Settle and withdraw", "सेटलमेंट और निकासी", "Settlement aur withdrawal"],
  [
    "Standard equity settlement is normally T+1 trading day; optional T+0 exists for eligible trades. Withdrawable balance, holidays and broker cut-offs determine bank availability.",
    "सामान्य इक्विटी सेटलमेंट प्रायः अगले कारोबारी दिन (T+1) होता है; योग्य ट्रेड में वैकल्पिक T+0 है। निकासी योग्य रकम, छुट्टियाँ और ब्रोकर का समय बैंक में पैसे आने पर असर डालते हैं।",
    "Standard equity settlement normally T+1 trading day hai; eligible trades mein optional T+0 hai. Withdrawable balance, holidays aur broker cut-offs bank availability par asar dalte hain.",
  ],
  [
    "Reserve and pay tax",
    "टैक्स के लिए रकम रखें और भुगतान करें",
    "Tax reserve aur payment",
  ],
  [
    "Capital gains tax is generally a separate obligation for resident investors. Check annual gains, eligible losses, advance tax and filing requirements. It is not normally withheld by the broker on each sale.",
    "निवासी निवेशकों के लिए पूंजीगत लाभ टैक्स आम तौर पर अलग देय होता है। साल के लाभ, योग्य नुकसान, अग्रिम टैक्स और रिटर्न की जरूरत जाँचें। हर बिक्री पर ब्रोकर इसे आम तौर पर नहीं काटता।",
    "Resident investors ke liye capital gains tax generally alag obligation hai. Annual gains, eligible losses, advance tax aur return requirements check karein. Broker normally har sale par ise nahi kaatta.",
  ],
];
// columns: charge, recipient, timing, explanation / coverage, reference id
export const charges = [
  [
    ["Brokerage", "ब्रोकरेज", "Brokerage"],
    ["Broker", "ब्रोकर", "Broker"],
    [
      "Executed buy/sell orders",
      "खरीद/बिक्री के पूरे हुए ऑर्डर",
      "Executed buy/sell orders",
    ],
    [
      "Depends on plan, order value and order count. Included for supported standard plans.",
      "प्लान, ऑर्डर रकम और संख्या पर निर्भर। समर्थित सामान्य प्लान में शामिल।",
      "Plan, order value aur count par depend; supported standard plans mein included.",
    ],
    "brokers",
  ],
  [
    ["STT", "एसटीटी", "STT"],
    ["Government", "सरकार", "Government"],
    ["Eligible buy and sell", "योग्य खरीद और बिक्री", "Eligible buy/sell"],
    [
      "Securities transaction tax; a cash expense, not a deductible capital-gain expense in this model.",
      "प्रतिभूति लेनदेन कर; नकद खर्च है, इस मॉडल में पूंजीगत लाभ से घटने वाला खर्च नहीं।",
      "Securities transaction tax; cash expense hai, model mein capital gains se deductible nahi.",
    ],
    "levies",
  ],
  [
    ["Stamp duty", "स्टाम्प शुल्क", "Stamp duty"],
    ["Government", "सरकार", "Government"],
    ["Delivery buy", "डिलीवरी खरीद", "Delivery buy"],
    [
      "Included on purchase, not delivery sale.",
      "खरीद में शामिल, डिलीवरी बिक्री में नहीं।",
      "Purchase mein included, delivery sale mein nahi.",
    ],
    "levies",
  ],
  [
    ["Exchange transaction fee", "एक्सचेंज शुल्क", "Exchange fee"],
    ["NSE / BSE", "NSE / BSE", "NSE / BSE"],
    ["Buy and sell", "खरीद और बिक्री", "Buy aur sell"],
    [
      "Depends on exchange turnover and BSE category. Special settlement exceptions are not fully supported.",
      "एक्सचेंज टर्नओवर और BSE श्रेणी पर निर्भर। विशेष सेटलमेंट अपवाद पूरी तरह समर्थित नहीं।",
      "Exchange turnover aur BSE category par depend. Special settlement exceptions fully supported nahi.",
    ],
    "exchange",
  ],
  [
    ["SEBI turnover fee", "सेबी टर्नओवर शुल्क", "SEBI turnover fee"],
    ["SEBI", "सेबी", "SEBI"],
    ["Buy and sell", "खरीद और बिक्री", "Buy aur sell"],
    [
      "Regulatory turnover charge included in the estimate.",
      "अनुमान में शामिल नियामकीय टर्नओवर शुल्क।",
      "Estimate mein regulatory turnover charge included.",
    ],
    "levies",
  ],
  [
    ["GST", "जीएसटी", "GST"],
    ["Government", "सरकार", "Government"],
    ["Taxable services", "कर योग्य सेवाएँ", "Taxable services"],
    [
      "Applies to eligible service fees, not the entire share value.",
      "योग्य सेवा शुल्क पर लगता है, शेयरों की पूरी कीमत पर नहीं।",
      "Eligible service fees par lagta hai, poori share value par nahi.",
    ],
    "gst",
  ],
  [
    ["DP fee", "डीपी शुल्क", "DP fee"],
    [
      "Depository / participant",
      "डिपॉजिटरी / प्रतिभागी",
      "Depository / participant",
    ],
    ["Applicable demat debit", "लागू डीमैट डेबिट", "Applicable demat debit"],
    [
      "Depends on broker, security, day or transaction and account tariff. May appear outside the contract note.",
      "ब्रोकर, शेयर, दिन या लेनदेन और खाते की दर पर निर्भर। कॉन्ट्रैक्ट नोट से अलग दिख सकता है।",
      "Broker, scrip, day ya transaction aur account tariff par depend. Contract note se alag aa sakta hai.",
    ],
    "dp",
  ],
  [
    ["IPFT / IPF", "निवेशक संरक्षण निधि", "IPFT / IPF"],
    [
      "Investor protection fund",
      "निवेशक संरक्षण निधि",
      "Investor protection fund",
    ],
    ["Applicable turnover", "लागू टर्नओवर", "Applicable turnover"],
    [
      "NSE contribution is modelled separately; configured BSE fees include IPF.",
      "NSE योगदान अलग गिना जाता है; निर्धारित BSE शुल्क में IPF शामिल है।",
      "NSE contribution separately modelled hai; configured BSE fees mein IPF included hai.",
    ],
    "exchange",
  ],
  [
    ["Capital gains tax", "पूंजीगत लाभ टैक्स", "Capital gains tax"],
    ["Income Tax Department", "आयकर विभाग", "Income Tax Department"],
    [
      "Annual tax obligations",
      "सालाना टैक्स दायित्व",
      "Annual tax obligations",
    ],
    [
      "Estimated separately from settlement; final liability depends on annual circumstances.",
      "सेटलमेंट से अलग अनुमान; अंतिम टैक्स सालाना स्थिति पर निर्भर।",
      "Settlement se separate estimate; final tax annual situation par depend.",
    ],
    "tax",
  ],
  [
    ["Cess and surcharge", "उपकर और अधिभार", "Cess aur surcharge"],
    ["Government", "सरकार", "Government"],
    ["Applicable income tax", "लागू आयकर", "Applicable income tax"],
    [
      "Cess and configured surcharge estimates are included; complete marginal relief and annual tax are not calculated.",
      "उपकर और निर्धारित अधिभार का अनुमान शामिल; पूरा मार्जिनल रिलीफ और सालाना टैक्स नहीं गिना जाता।",
      "Cess aur configured surcharge estimate included; full marginal relief aur annual tax calculate nahi hote.",
    ],
    "tax",
  ],
  [
    [
      "Deposit / withdrawal fee",
      "जमा / निकासी शुल्क",
      "Deposit / withdrawal fee",
    ],
    [
      "Broker / payment provider / bank",
      "ब्रोकर / भुगतान सेवा / बैंक",
      "Broker / payment provider / bank",
    ],
    [
      "When transferring funds",
      "पैसे ट्रांसफर करते समय",
      "Funds transfer ke waqt",
    ],
    [
      "Method, plan and provider dependent; not included in current trade calculations. Check the actual tariff.",
      "तरीके, प्लान और सेवा पर निर्भर; अभी ट्रेड गणना में शामिल नहीं। वास्तविक दर जाँचें।",
      "Method, plan aur provider par depend; current trade calculations mein included nahi. Actual tariff check karein.",
    ],
    "brokers",
  ],
  [
    [
      "Account opening / AMC / subscription",
      "खाता खोलना / रखरखाव / सदस्यता",
      "Account opening / AMC / subscription",
    ],
    ["Broker / participant", "ब्रोकर / प्रतिभागी", "Broker / participant"],
    [
      "Account or billing cycle",
      "खाता या बिलिंग अवधि",
      "Account ya billing cycle",
    ],
    [
      "Separate from individual trade fees; not included.",
      "अलग ट्रेड शुल्क नहीं; गणना में शामिल नहीं।",
      "Individual trade fee se alag; included nahi.",
    ],
    "brokers",
  ],
  [
    [
      "Pledge / MTF / off-market transfer",
      "प्लेज / MTF / ऑफ-मार्केट ट्रांसफर",
      "Pledge / MTF / off-market transfer",
    ],
    ["Broker / participant", "ब्रोकर / प्रतिभागी", "Broker / participant"],
    ["Only if used", "केवल इस्तेमाल होने पर", "Sirf use karne par"],
    [
      "Special services and financing charges are outside current scope.",
      "विशेष सेवाएँ और फाइनेंसिंग शुल्क वर्तमान दायरे से बाहर हैं।",
      "Special services aur financing charges current scope se bahar hain.",
    ],
    "brokers",
  ],
];
export const faqs = [
  {
    id: "profit",
    q: [
      "Why is my actual profit smaller than my broker’s P&L?",
      "मेरा वास्तविक मुनाफ़ा ब्रोकर के P&L से कम क्यों है?",
      "Actual profit broker ke P&L se kam kyun hai?",
    ],
    a: [
      "A broker may display price profit before some charges and income tax. Suppose you bought for ₹1,000, sold for ₹1,200, paid ₹30 total fees and reserve ₹20 tax. You keep ₹150 profit, not ₹200. These are invented amounts, not a fee quote.",
      "ब्रोकर कुछ शुल्क और आयकर से पहले का मुनाफ़ा दिखा सकता है। मान लें ₹1,000 की खरीद, ₹1,200 की बिक्री, कुल ₹30 शुल्क और ₹20 टैक्स के लिए रखें। मुनाफ़ा ₹150 है, ₹200 नहीं। ये उदाहरण की रकम हैं, वास्तविक दर नहीं।",
      "Broker kuch fees aur income tax se pehle ka profit dikha sakta hai. Maan lo ₹1,000 buy, ₹1,200 sell, ₹30 total fees aur ₹20 tax reserve. Profit ₹150 hai, ₹200 nahi. Ye example amounts hain, actual quote nahi.",
    ],
    source: "levies",
  },
  {
    id: "withholding",
    q: [
      "Does my broker deduct income tax on every sale?",
      "क्या ब्रोकर हर बिक्री पर आयकर काटता है?",
      "Kya broker har sale par income tax kaatta hai?",
    ],
    a: [
      "Generally not for ordinary resident equity delivery investors. Trading charges reduce broker proceeds; estimated capital gains tax is a separate amount to reserve and pay as applicable. Advance tax may apply if qualifying annual tax payable is ₹10,000 or more, subject to exceptions.",
      "सामान्य निवासी इक्विटी डिलीवरी निवेशकों के लिए आम तौर पर नहीं। ट्रेड शुल्क ब्रोकर की रकम घटाते हैं; पूंजीगत लाभ टैक्स अलग से रखना और लागू होने पर देना है। सालाना देय योग्य टैक्स ₹10,000 या अधिक हो तो अपवादों के अधीन अग्रिम टैक्स लागू हो सकता है।",
      "Ordinary resident equity delivery investors ke liye generally nahi. Trade fees broker proceeds kam karti hain; capital gains tax alag reserve aur pay karna hota hai. Eligible annual tax payable ₹10,000 ya zyada ho to exceptions ke saath advance tax lag sakta hai.",
    ],
    source: "advance",
  },
  {
    id: "stcg",
    q: ["What is STCG?", "STCG क्या है?", "STCG kya hai?"],
    a: [
      "Short-term capital gain is the taxable gain on an eligible share sold before it becomes long-term. For listed equity within this calculator’s scope, holding for 12 months or less is generally short-term. The taxable gain is not always the price difference.",
      "योग्य शेयर लंबे समय की श्रेणी में आने से पहले बेचने पर कर योग्य लाभ STCG है। इस कैलकुलेटर के दायरे के सूचीबद्ध शेयरों में 12 महीने या कम की होल्डिंग आम तौर पर शॉर्ट टर्म है। कर योग्य लाभ हमेशा भाव का अंतर नहीं होता।",
      "Eligible share long-term banne se pehle bechne ka taxable gain STCG hai. Is calculator ke listed equity scope mein 12 months ya kam generally short-term hai. Taxable gain hamesha price difference nahi hota.",
    ],
    source: "tax",
  },
  {
    id: "ltcg",
    q: ["What is LTCG?", "LTCG क्या है?", "LTCG kya hai?"],
    a: [
      "Long-term capital gain is the eligible gain after meeting the holding and statutory conditions. Listed equity generally needs more than 12 months. Exactly 12 months is not enough. Check purchase dates and qualifying conditions.",
      "होल्डिंग और कानूनी शर्तें पूरी होने के बाद योग्य लाभ LTCG है। सूचीबद्ध इक्विटी में आम तौर पर 12 महीने से अधिक चाहिए। ठीक 12 महीने पर्याप्त नहीं। खरीद तारीख और पात्रता जाँचें।",
      "Holding aur statutory conditions poori hone ke baad eligible gain LTCG hai. Listed equity mein generally 12 months se zyada chahiye. Exactly 12 months enough nahi. Purchase dates aur eligibility check karein.",
    ],
    source: "tax",
  },
  {
    id: "threshold",
    q: [
      "Is the LTCG allowance separate for each stock or broker?",
      "क्या LTCG की छूट हर शेयर या ब्रोकर के लिए अलग है?",
      "Kya LTCG allowance har stock ya broker ke liye alag hai?",
    ],
    a: [
      "No. The qualifying threshold is annual and aggregated across eligible gains. Enter the amount already used across your accounts in the advanced fields; do not claim the full threshold again for each trade.",
      "नहीं। योग्य सीमा सालाना है और सभी योग्य लाभों पर कुल मिलाकर लागू होती है। एडवांस्ड फ़ील्ड में सभी खातों में पहले इस्तेमाल हुई रकम भरें; हर ट्रेड में पूरी सीमा फिर न लें।",
      "Nahi. Qualifying threshold annual aur aggregate hai. Advanced fields mein sab accounts ka already used amount bharein; har trade ke liye poori limit dobara mat lein.",
    ],
    source: "tax",
  },
  {
    id: "loss",
    q: [
      "What happens if I sell at a loss?",
      "नुकसान पर बेचने से क्या होता है?",
      "Loss par sell karne se kya hota hai?",
    ],
    a: [
      "Trading fees may still apply. Eligible short-term capital losses can generally offset short- or long-term gains; long-term losses generally offset only long-term gains. Carry-forward is subject to filing rules. SellBuyIt uses user-supplied eligible allocations, not a full annual return.",
      "ट्रेड शुल्क फिर भी लग सकते हैं। योग्य शॉर्ट टर्म नुकसान आम तौर पर शॉर्ट या लॉन्ग टर्म लाभ से घट सकता है; लॉन्ग टर्म नुकसान सामान्यतः केवल लॉन्ग टर्म लाभ से। आगे ले जाने पर रिटर्न के नियम लागू हैं। SellBuyIt आपके दिए योग्य नुकसान इस्तेमाल करता है, पूरा सालाना रिटर्न नहीं।",
      "Trading fees phir bhi lag sakti hain. Eligible short-term loss generally short ya long-term gains se offset ho sakta hai; long-term loss generally sirf long-term gains se. Carry-forward filing rules par depend hai. SellBuyIt user-entered eligible allocations use karta hai, full annual return nahi.",
    ],
    source: "loss",
  },
  {
    id: "fifo",
    q: [
      "Which shares are treated as sold first (FIFO)?",
      "कौन से शेयर पहले बिके माने जाते हैं (FIFO)?",
      "Kaun se shares pehle sold maane jaate hain (FIFO)?",
    ],
    a: [
      "For normal demat holdings, older lots in the relevant account are generally identified first. Example: buy 10 shares at ₹100, then 10 at ₹120; sell 12. FIFO normally uses all 10 older shares and 2 newer shares. Trade Planning allocates FIFO for one security in one demat account using your entered remaining lots and verified acquisition costs. The standard Stock Sale calculator still uses your entered holding quantities.",
      "सामान्य डीमैट होल्डिंग में संबंधित खाते की पुरानी लॉट पहले मानी जाती है। उदाहरण: पहले 10 शेयर ₹100 पर, फिर 10 शेयर ₹120 पर खरीदें; 12 बेचें। FIFO में सामान्यतः पुराने 10 और नए 2 शेयर गिने जाते हैं। Trade Planning में एक शेयर और एक डीमैट खाते की दर्ज बची हुई लॉट तथा सत्यापित लागत से FIFO निकाला जाता है। सामान्य Stock Sale में होल्डिंग संख्या खुद दर्ज करें।",
      "Normal demat holdings mein relevant account ke older lots pehle count hote hain. Example: 10 shares ₹100 par, phir 10 ₹120 par; 12 sell karein. FIFO mein normally old 10 aur new 2 count honge. Trade Planning ek security aur ek demat account ke remaining lots aur verified costs se FIFO nikaalta hai. Standard Stock Sale mein holding quantity khud enter karein.",
    ],
    source: "tax",
  },
  {
    id: "dp",
    q: [
      "Why do I pay DP fees even with zero brokerage?",
      "शून्य ब्रोकरेज होने पर भी डीपी शुल्क क्यों?",
      "Zero brokerage par bhi DP fees kyun?",
    ],
    a: [
      "Brokerage and demat debit fees are different. For example, Zerodha describes DP fees as ledger charges, not contract-note charges. Check your broker’s tariff and funds statement.",
      "ब्रोकरेज और डीमैट डेबिट शुल्क अलग हैं। जैसे Zerodha डीपी शुल्क लेजर में दिखाता है, कॉन्ट्रैक्ट नोट में नहीं। अपने ब्रोकर की दर और फंड स्टेटमेंट देखें।",
      "Brokerage aur demat debit fees alag hain. Example: Zerodha DP fees ledger mein dikhata hai, contract note mein nahi. Broker tariff aur funds statement check karein.",
    ],
    source: "dp",
  },
  {
    id: "exchange",
    q: [
      "Why do NSE and BSE charges differ?",
      "NSE और BSE शुल्क अलग क्यों हैं?",
      "NSE aur BSE charges alag kyun hain?",
    ],
    a: [
      "They use different tariffs. BSE also has security-specific fee categories. Verify the applicable category; do not guess from the stock name. Special settlement exceptions are not fully supported.",
      "दोनों की दरें अलग हैं। BSE में शेयर के अनुसार शुल्क श्रेणियाँ भी हैं। सही श्रेणी जाँचें; नाम से अनुमान न लगाएँ। विशेष सेटलमेंट अपवाद पूरी तरह समर्थित नहीं।",
      "Dono ke tariffs alag hain. BSE mein scrip-specific categories bhi hain. Applicable category verify karein; stock name se guess nahi. Special settlement exceptions fully supported nahi.",
    ],
    source: "exchange",
  },
  {
    id: "breakeven",
    q: [
      "What is a break-even selling price?",
      "ब्रेक-ईवन बिक्री भाव क्या है?",
      "Break-even selling price kya hai?",
    ],
    a: [
      "The estimated sale price at which the trade recovers its costs under the selected assumptions. A rounded price may not be a valid exchange tick or an achievable market price. Confirm your security’s order increment.",
      "वह अनुमानित बिक्री भाव जिस पर दिए गए अनुमान के अनुसार ट्रेड की लागत वापस आती है। राउंड किया भाव वैध एक्सचेंज टिक या मिलने वाला बाजार भाव हो, जरूरी नहीं। शेयर का ऑर्डर इन्क्रीमेंट जाँचें।",
      "Estimated sell price jahan selected assumptions ke hisaab se trade cost recover ho. Rounded price valid exchange tick ya achievable market price ho, zaroori nahi. Scrip ka order increment verify karein.",
    ],
    source: "tick",
  },
  {
    id: "withdrawal",
    q: [
      "When can I withdraw sale proceeds?",
      "बिक्री की रकम कब निकाल सकता हूँ?",
      "Sale proceeds kab withdraw kar sakta hoon?",
    ],
    a: [
      "Normally after T+1 settlement and when the broker shows withdrawable balance. Eligible T+0 trades are an exception. Holidays, unsettled obligations and processing cut-offs can delay bank credit; the app does not calculate a guaranteed arrival time.",
      "सामान्यतः T+1 सेटलमेंट के बाद और ब्रोकर की निकासी योग्य रकम दिखने पर। योग्य T+0 ट्रेड अपवाद हैं। छुट्टियाँ, बकाया और प्रोसेसिंग समय देरी कर सकते हैं; ऐप बैंक में रकम आने का पक्का समय नहीं बताता।",
      "Normally T+1 settlement aur broker ke withdrawable balance ke baad. Eligible T+0 trades exception hain. Holidays, unsettled obligations aur cut-offs se delay ho sakta hai; app guaranteed bank arrival nahi batata.",
    ],
    source: "settlement",
  },
  {
    id: "wait",
    q: [
      "Should I sell today or wait until LTCG eligibility?",
      "आज बेचूँ या LTCG के योग्य होने तक रुकूँ?",
      "Aaj sell karun ya LTCG eligibility tak wait?",
    ],
    a: [
      "Waiting may change tax treatment, but the market price and annual tax position can also change. You can compare separate hypothetical trades using your own assumptions. The app does not predict prices or recommend a sale date, and has no dedicated wait calculator yet.",
      "रुकने से टैक्स का प्रकार बदल सकता है, लेकिन बाजार भाव और सालाना टैक्स की स्थिति भी बदल सकती है। अपने अनुमानों से अलग ट्रेड की तुलना करें। ऐप भाव की भविष्यवाणी या बिक्री तारीख की सलाह नहीं देता; अलग वेट कैलकुलेटर अभी नहीं है।",
      "Wait karne se tax treatment badal sakta hai, par market price aur annual tax position bhi badal sakti hai. Apne assumptions se separate trades compare karein. App price predict ya sale date recommend nahi karta; dedicated wait calculator abhi nahi hai.",
    ],
    source: "tax",
  },
  {
    id: "statement",
    q: [
      "Why does my contract note differ from the estimate?",
      "कॉन्ट्रैक्ट नोट अनुमान से अलग क्यों है?",
      "Contract note estimate se alag kyun hai?",
    ],
    a: [
      "Actual executions, tariff plans, historical purchase charges, order grouping, rounding and separately posted DP fees may differ. Check the contract note and ledger together. A discrepancy alone does not prove overcharging.",
      "वास्तविक ऑर्डर, प्लान, पुराने खरीद शुल्क, ऑर्डर समूह, राउंडिंग और अलग डीपी शुल्क में अंतर हो सकता है। कॉन्ट्रैक्ट नोट और लेजर साथ देखें। केवल अंतर से अधिक शुल्क वसूली साबित नहीं होती।",
      "Actual executions, tariff plans, old purchase fees, order grouping, rounding aur separate DP fees differ kar sakti hain. Contract note aur ledger dono dekhein. Sirf difference overcharging ka proof nahi.",
    ],
    source: "dp",
  },
  {
    id: "privacy",
    q: [
      "Are my financial inputs saved?",
      "क्या मेरी वित्तीय जानकारी सेव होती है?",
      "Kya meri financial inputs save hoti hain?",
    ],
    a: [
      "The calculation request sends your entered values to the same-origin API. Optional input memory stores selected trade fields on this device only; it excludes dates, annual tax details, targets and results. You can turn it off or clear site data. See Privacy for hosting limitations.",
      "गणना के लिए भरी गई जानकारी उसी साइट के API को जाती है। वैकल्पिक मेमोरी चुनी गई ट्रेड जानकारी केवल इस डिवाइस पर रखती है; तारीखें, सालाना टैक्स, लक्ष्य और नतीजे नहीं। इसे बंद करें या साइट डेटा मिटाएँ। होस्टिंग की सीमाएँ Privacy में देखें।",
      "Calculation request entered values same-origin API ko bhejti hai. Optional memory selected trade fields isi device par rakhti hai; dates, annual tax details, targets aur results nahi. Off karein ya site data clear karein. Hosting limitations Privacy mein dekhein.",
    ],
    source: "privacy",
  },
  {
    id: "advice",
    q: [
      "Is SellBuyIt a SEBI-approved advisory service?",
      "क्या SellBuyIt सेबी से अनुमोदित सलाह सेवा है?",
      "Kya SellBuyIt SEBI-approved advisory service hai?",
    ],
    a: [
      "No approval is claimed. SellBuyIt is an independent educational calculator. It does not execute orders, predict prices, provide personal investment advice or certify taxes. Verify important figures independently and seek qualified advice when needed.",
      "किसी अनुमोदन का दावा नहीं है। SellBuyIt स्वतंत्र शैक्षिक कैलकुलेटर है। यह ऑर्डर नहीं करता, भाव नहीं बताता, व्यक्तिगत निवेश सलाह या टैक्स प्रमाणन नहीं देता। जरूरी रकम खुद जाँचें और जरूरत पर योग्य सलाह लें।",
      "Kisi approval ka claim nahi. SellBuyIt independent educational calculator hai. Orders execute, price predict, personal investment advice ya tax certification nahi karta. Important figures independently verify karein aur zaroorat par qualified advice lein.",
    ],
    source: "terms",
  },
];
export const example = {
  question: [
    "You buy for ₹1,000 and pay ₹10 purchase fees. You sell for ₹1,200 and pay ₹20 selling fees. You reserve ₹20 for estimated tax. How much profit remains?",
    "आप ₹1,000 की खरीद पर ₹10 शुल्क देते हैं। ₹1,200 की बिक्री पर ₹20 शुल्क देते हैं और टैक्स के लिए ₹20 रखते हैं। कितना मुनाफ़ा बचता है?",
    "₹1,000 ki buy par ₹10 fees, ₹1,200 ki sale par ₹20 fees aur ₹20 tax reserve. Kitna profit bachega?",
  ],
  options: ["₹200", "₹180", "₹150"],
  correct: 2,
  explanation: [
    "₹1,010 total acquisition cost; ₹1,180 estimated broker proceeds; ₹1,160 after tax reserve. ₹1,160 − ₹1,010 = ₹150 profit. The amounts are illustrative, not calculated tariffs.",
    "कुल खरीद लागत ₹1,010; ब्रोकर से अनुमानित ₹1,180; टैक्स रखने के बाद ₹1,160। ₹1,160 − ₹1,010 = ₹150 मुनाफ़ा। ये केवल उदाहरण की रकम हैं, गणना की गई दरें नहीं।",
    "Total acquisition cost ₹1,010; estimated broker proceeds ₹1,180; tax reserve ke baad ₹1,160. ₹1,160 − ₹1,010 = ₹150 profit. Ye example amounts hain, calculated tariffs nahi.",
  ],
};
