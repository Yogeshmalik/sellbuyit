// Educational content. Examples are hypothetical, not a second financial engine.
// Each text tuple is English, Hindi, Hinglish. Keep financial meanings equivalent.
export const local = (language, tuple) =>
  tuple[language === "hi" ? 1 : language === "hinglish" ? 2 : 0];
export const guideCards = [
  {
    "to": "/calculator",
    "title": "Stock Sale",
    "text": [
      "Enter your buy price, sell price and quantity. See estimated fees, tax and profit or loss.",
      "खरीद भाव, बिक्री भाव और शेयरों की संख्या भरें। अनुमानित शुल्क, टैक्स और मुनाफ़ा या नुकसान देखें।",
      "Buy price, sell price aur quantity daalein. Estimated fees, tax aur profit ya loss dekhein."
    ]
  },
  {
    "to": "/target-profit",
    "title": "Target Profit",
    "text": [
      "Enter your purchase details and profit goal in rupees or percent. See an estimated sale price after fees and tax.",
      "खरीद की जानकारी और रुपये या प्रतिशत में मुनाफ़े का लक्ष्य भरें। शुल्क और टैक्स के बाद अनुमानित बिक्री भाव देखें।",
      "Buy details aur profit goal rupees ya percent mein daalein. Fees aur tax ke baad estimated sell price dekhein."
    ]
  },
  {
    "to": "/maximum-buy-price",
    "title": "Maximum Buy",
    "text": [
      "Enter your expected sale price and required return. See an estimated maximum buy price; the future price is your assumption.",
      "अनुमानित बिक्री भाव और ज़रूरी रिटर्न भरें। अनुमानित अधिकतम खरीद भाव देखें; भविष्य का भाव आपका अनुमान है।",
      "Expected sell price aur required return daalein. Estimated maximum buy price dekhein; future price aapka assumption hai."
    ]
  }
];
export const journey = [
  [
    "Buy",
    "खरीदें",
    "Buy karein"
  ],
  [
    "Share value plus buying fees is your total purchase cost. For older buys, enter actual fees if rates are unavailable.",
    "शेयरों की रकम और खरीद शुल्क मिलकर कुल खरीद लागत बनाते हैं। पुराने शुल्क उपलब्ध न हों तो असली शुल्क भरें।",
    "Share value plus buy fees total buy cost hai. Purani rates na hon to actual fees daalein."
  ],
  [
    "Hold",
    "होल्ड करें",
    "Hold karein"
  ],
  [
    "Holding time affects tax. Use Trade Planning for FIFO when shares were bought in separate lots.",
    "होल्डिंग अवधि से टैक्स बदलता है। अलग-अलग खरीद का FIFO निकालने के लिए Trade Planning देखें।",
    "Holding time se tax badalta hai. Alag buy lots ke FIFO ke liye Trade Planning dekhein."
  ],
  [
    "Sell",
    "बेचें",
    "Sell karein"
  ],
  [
    "Selling fees reduce the money you receive. DP fees may appear separately in your funds statement.",
    "बिक्री शुल्क मिलने वाली रकम घटाते हैं। DP शुल्क फंड स्टेटमेंट में अलग दिख सकते हैं।",
    "Selling fees milne wali amount kam karti hain. DP fees funds statement mein alag aa sakti hain."
  ],
  [
    "Settle and withdraw",
    "सेटलमेंट और निकासी",
    "Settlement aur withdrawal"
  ],
  [
    "Settlement is usually the next trading day (T+1); some trades qualify for T+0. Bank withdrawal also depends on broker rules and holidays.",
    "सेटलमेंट आम तौर पर अगले कारोबारी दिन (T+1) होता है; कुछ ट्रेड T+0 के योग्य हैं। बैंक निकासी ब्रोकर नियम और छुट्टियों पर भी निर्भर है।",
    "Settlement usually next trading day (T+1) hai; kuch trades T+0 ke eligible hain. Bank withdrawal broker rules aur holidays par bhi depend hai."
  ],
  [
    "Reserve and pay tax",
    "टैक्स के लिए रकम रखें और भुगतान करें",
    "Tax reserve aur payment"
  ],
  [
    "Resident investors normally pay capital gains tax separately. Check annual gains, losses, advance tax and filing rules.",
    "निवासी निवेशक आम तौर पर पूंजीगत लाभ टैक्स अलग देते हैं। सालाना लाभ, नुकसान, अग्रिम टैक्स और रिटर्न नियम जाँचें।",
    "Resident investors normally capital gains tax alag pay karte hain. Annual gains, losses, advance tax aur filing rules check karein."
  ]
];
export const charges = [
  [
    [
      "Brokerage",
      "ब्रोकरेज",
      "Brokerage"
    ],
    [
      "Broker",
      "ब्रोकर",
      "Broker"
    ],
    [
      "Executed buy/sell orders",
      "खरीद/बिक्री के पूरे हुए ऑर्डर",
      "Executed buy/sell orders"
    ],
    [
      "Depends on plan, order value and order count. Included for supported standard plans.",
      "प्लान, ऑर्डर रकम और संख्या पर निर्भर। समर्थित सामान्य प्लान में शामिल।",
      "Plan, order value aur count par depend; supported standard plans mein included."
    ],
    "brokers"
  ],
  [
    [
      "STT",
      "एसटीटी",
      "STT"
    ],
    [
      "Government",
      "सरकार",
      "Government"
    ],
    [
      "Eligible buy and sell",
      "योग्य खरीद और बिक्री",
      "Eligible buy/sell"
    ],
    [
      "Securities transaction tax; a cash expense, not a deductible capital-gain expense in this model.",
      "प्रतिभूति लेनदेन कर; नकद खर्च है, इस मॉडल में पूंजीगत लाभ से घटने वाला खर्च नहीं।",
      "Securities transaction tax; cash expense hai, model mein capital gains se deductible nahi."
    ],
    "levies"
  ],
  [
    [
      "Stamp duty",
      "स्टाम्प शुल्क",
      "Stamp duty"
    ],
    [
      "Government",
      "सरकार",
      "Government"
    ],
    [
      "Delivery buy",
      "डिलीवरी खरीद",
      "Delivery buy"
    ],
    [
      "Included on purchase, not delivery sale.",
      "खरीद में शामिल, डिलीवरी बिक्री में नहीं।",
      "Purchase mein included, delivery sale mein nahi."
    ],
    "levies"
  ],
  [
    [
      "Exchange transaction fee",
      "एक्सचेंज शुल्क",
      "Exchange fee"
    ],
    [
      "NSE / BSE",
      "NSE / BSE",
      "NSE / BSE"
    ],
    [
      "Buy and sell",
      "खरीद और बिक्री",
      "Buy aur sell"
    ],
    [
      "Depends on exchange turnover and BSE category. Special settlement exceptions are not fully supported.",
      "एक्सचेंज टर्नओवर और BSE श्रेणी पर निर्भर। विशेष सेटलमेंट अपवाद पूरी तरह समर्थित नहीं।",
      "Exchange turnover aur BSE category par depend. Special settlement exceptions fully supported nahi."
    ],
    "exchange"
  ],
  [
    [
      "SEBI turnover fee",
      "सेबी टर्नओवर शुल्क",
      "SEBI turnover fee"
    ],
    [
      "SEBI",
      "सेबी",
      "SEBI"
    ],
    [
      "Buy and sell",
      "खरीद और बिक्री",
      "Buy aur sell"
    ],
    [
      "Regulatory turnover charge included in the estimate.",
      "अनुमान में शामिल नियामकीय टर्नओवर शुल्क।",
      "Estimate mein regulatory turnover charge included."
    ],
    "levies"
  ],
  [
    [
      "GST",
      "जीएसटी",
      "GST"
    ],
    [
      "Government",
      "सरकार",
      "Government"
    ],
    [
      "Taxable services",
      "कर योग्य सेवाएँ",
      "Taxable services"
    ],
    [
      "Applies to eligible service fees, not the entire share value.",
      "योग्य सेवा शुल्क पर लगता है, शेयरों की पूरी कीमत पर नहीं।",
      "Eligible service fees par lagta hai, poori share value par nahi."
    ],
    "gst"
  ],
  [
    [
      "DP fee",
      "डीपी शुल्क",
      "DP fee"
    ],
    [
      "Depository / participant",
      "डिपॉजिटरी / प्रतिभागी",
      "Depository / participant"
    ],
    [
      "Applicable demat debit",
      "लागू डीमैट डेबिट",
      "Applicable demat debit"
    ],
    [
      "Depends on broker, security, day or transaction and account tariff. May appear outside the contract note.",
      "ब्रोकर, शेयर, दिन या लेनदेन और खाते की दर पर निर्भर। कॉन्ट्रैक्ट नोट से अलग दिख सकता है।",
      "Broker, scrip, day ya transaction aur account tariff par depend. Contract note se alag aa sakta hai."
    ],
    "dp"
  ],
  [
    [
      "IPFT / IPF",
      "निवेशक संरक्षण निधि",
      "IPFT / IPF"
    ],
    [
      "Investor protection fund",
      "निवेशक संरक्षण निधि",
      "Investor protection fund"
    ],
    [
      "Applicable turnover",
      "लागू टर्नओवर",
      "Applicable turnover"
    ],
    [
      "NSE contribution is modelled separately; configured BSE fees include IPF.",
      "NSE योगदान अलग गिना जाता है; निर्धारित BSE शुल्क में IPF शामिल है।",
      "NSE contribution separately modelled hai; configured BSE fees mein IPF included hai."
    ],
    "exchange"
  ],
  [
    [
      "Capital gains tax",
      "पूंजीगत लाभ टैक्स",
      "Capital gains tax"
    ],
    [
      "Income Tax Department",
      "आयकर विभाग",
      "Income Tax Department"
    ],
    [
      "Annual tax obligations",
      "सालाना टैक्स दायित्व",
      "Annual tax obligations"
    ],
    [
      "Estimated separately from settlement; final liability depends on annual circumstances.",
      "सेटलमेंट से अलग अनुमान; अंतिम टैक्स सालाना स्थिति पर निर्भर।",
      "Settlement se separate estimate; final tax annual situation par depend."
    ],
    "tax"
  ],
  [
    [
      "Cess and surcharge",
      "उपकर और अधिभार",
      "Cess aur surcharge"
    ],
    [
      "Government",
      "सरकार",
      "Government"
    ],
    [
      "Applicable income tax",
      "लागू आयकर",
      "Applicable income tax"
    ],
    [
      "Cess and configured surcharge estimates are included; complete marginal relief and annual tax are not calculated.",
      "उपकर और निर्धारित अधिभार का अनुमान शामिल; पूरा मार्जिनल रिलीफ और सालाना टैक्स नहीं गिना जाता।",
      "Cess aur configured surcharge estimate included; full marginal relief aur annual tax calculate nahi hote."
    ],
    "tax"
  ],
  [
    [
      "Deposit / withdrawal fee",
      "जमा / निकासी शुल्क",
      "Deposit / withdrawal fee"
    ],
    [
      "Broker / payment provider / bank",
      "ब्रोकर / भुगतान सेवा / बैंक",
      "Broker / payment provider / bank"
    ],
    [
      "When transferring funds",
      "पैसे ट्रांसफर करते समय",
      "Funds transfer ke waqt"
    ],
    [
      "Method, plan and provider dependent; not included in current trade calculations. Check the actual tariff.",
      "तरीके, प्लान और सेवा पर निर्भर; अभी ट्रेड गणना में शामिल नहीं। वास्तविक दर जाँचें।",
      "Method, plan aur provider par depend; current trade calculations mein included nahi. Actual tariff check karein."
    ],
    "brokers"
  ],
  [
    [
      "Account opening / AMC / subscription",
      "खाता खोलना / रखरखाव / सदस्यता",
      "Account opening / AMC / subscription"
    ],
    [
      "Broker / participant",
      "ब्रोकर / प्रतिभागी",
      "Broker / participant"
    ],
    [
      "Account or billing cycle",
      "खाता या बिलिंग अवधि",
      "Account ya billing cycle"
    ],
    [
      "Separate from individual trade fees; not included.",
      "अलग ट्रेड शुल्क नहीं; गणना में शामिल नहीं।",
      "Individual trade fee se alag; included nahi."
    ],
    "brokers"
  ],
  [
    [
      "Pledge / MTF / off-market transfer",
      "प्लेज / MTF / ऑफ-मार्केट ट्रांसफर",
      "Pledge / MTF / off-market transfer"
    ],
    [
      "Broker / participant",
      "ब्रोकर / प्रतिभागी",
      "Broker / participant"
    ],
    [
      "Only if used",
      "केवल इस्तेमाल होने पर",
      "Sirf use karne par"
    ],
    [
      "Special services and financing charges are outside current scope.",
      "विशेष सेवाएँ और फाइनेंसिंग शुल्क वर्तमान दायरे से बाहर हैं।",
      "Special services aur financing charges current scope se bahar hain."
    ],
    "brokers"
  ]
];
export const faqs = [
  {
    "id": "profit",
    "q": [
      "Why is my actual profit smaller than my broker’s P&L?",
      "मेरा वास्तविक मुनाफ़ा ब्रोकर के P&L से कम क्यों है?",
      "Actual profit broker ke P&L se kam kyun hai?"
    ],
    "a": [
      "Broker profit may exclude fees and tax. Example: buy ₹1,000, sell ₹1,200, pay ₹30 fees and set aside ₹20 tax. Profit is ₹150, not ₹200. These are example amounts.",
      "ब्रोकर का मुनाफ़ा शुल्क और टैक्स से पहले का हो सकता है। उदाहरण: ₹1,000 की खरीद, ₹1,200 की बिक्री, ₹30 शुल्क और टैक्स के लिए ₹20। मुनाफ़ा ₹150 है, ₹200 नहीं। ये उदाहरण की रकम हैं।",
      "Broker profit fees aur tax se pehle ka ho sakta hai. Example: ₹1,000 buy, ₹1,200 sell, ₹30 fees aur ₹20 tax ke liye. Profit ₹150 hai, ₹200 nahi. Ye example amounts hain."
    ],
    "source": "levies"
  },
  {
    "id": "withholding",
    "q": [
      "Does my broker deduct income tax on every sale?",
      "क्या ब्रोकर हर बिक्री पर आयकर काटता है?",
      "Kya broker har sale par income tax kaatta hai?"
    ],
    "a": [
      "Usually no, for resident delivery investors. Trading fees reduce the sale money; capital gains tax is paid separately. Advance tax may apply when qualifying annual tax payable reaches ₹10,000, subject to exceptions.",
      "निवासी डिलीवरी निवेशकों के लिए आम तौर पर नहीं। ट्रेड शुल्क बिक्री रकम घटाते हैं; लाभ का टैक्स अलग देना होता है। योग्य सालाना देय टैक्स ₹10,000 तक पहुँचे तो अपवादों के अधीन अग्रिम टैक्स लग सकता है।",
      "Resident delivery investors ke liye usually nahi. Trading fees sale amount kam karti hain; capital gains tax alag pay hota hai. Eligible annual tax payable ₹10,000 ho to exceptions ke saath advance tax lag sakta hai."
    ],
    "source": "advance"
  },
  {
    "id": "stcg",
    "q": [
      "What is STCG?",
      "STCG क्या है?",
      "STCG kya hai?"
    ],
    "a": [
      "Short-term capital gain (STCG) is the taxable gain from a qualifying listed share held for 12 months or less. The gain is not always just the price difference.",
      "12 महीने या कम रखे योग्य सूचीबद्ध शेयर का कर योग्य लाभ STCG है। लाभ हमेशा केवल भाव का अंतर नहीं होता।",
      "12 months ya kam held eligible listed share ka taxable gain STCG hai. Gain hamesha sirf price difference nahi hota."
    ],
    "source": "tax"
  },
  {
    "id": "ltcg",
    "q": [
      "What is LTCG?",
      "LTCG क्या है?",
      "LTCG kya hai?"
    ],
    "a": [
      "Long-term capital gain (LTCG) generally requires eligible listed shares held for more than 12 months, not exactly 12. Other tax conditions must also be met.",
      "LTCG के लिए योग्य सूचीबद्ध शेयर आम तौर पर 12 महीने से अधिक रखने होते हैं, ठीक 12 नहीं। बाकी टैक्स शर्तें भी पूरी हों।",
      "LTCG ke liye eligible listed shares generally 12 months se zyada hold karne hain, exactly 12 nahi. Baaki tax conditions bhi poori honi chahiye."
    ],
    "source": "tax"
  },
  {
    "id": "threshold",
    "q": [
      "Is the LTCG allowance separate for each stock or broker?",
      "क्या LTCG की छूट हर शेयर या ब्रोकर के लिए अलग है?",
      "Kya LTCG allowance har stock ya broker ke liye alag hai?"
    ],
    "a": [
      "No. The annual qualifying LTCG limit is shared across all eligible gains and accounts. Enter what you have already used; do not claim it again per trade.",
      "नहीं। सालाना योग्य LTCG सीमा सभी खातों और योग्य लाभों पर कुल मिलाकर है। पहले इस्तेमाल हुई रकम भरें; हर ट्रेड में दोबारा न लें।",
      "Nahi. Annual eligible LTCG limit sab accounts aur eligible gains par combined hai. Already used amount daalein; har trade mein dobara claim na karein."
    ],
    "source": "tax"
  },
  {
    "id": "loss",
    "q": [
      "What happens if I sell at a loss?",
      "नुकसान पर बेचने से क्या होता है?",
      "Loss par sell karne se kya hota hai?"
    ],
    "a": [
      "Fees may still apply. Eligible short-term losses can offset short- or long-term gains; long-term losses offset long-term gains only. Carry-forward depends on filing rules. The app is not a full annual tax return.",
      "शुल्क फिर भी लग सकते हैं। योग्य शॉर्ट टर्म नुकसान शॉर्ट या लॉन्ग टर्म लाभ से घट सकते हैं; लॉन्ग टर्म नुकसान केवल लॉन्ग टर्म लाभ से। आगे ले जाने पर रिटर्न नियम लागू हैं। ऐप पूरा सालाना टैक्स नहीं गिनता।",
      "Fees phir bhi lag sakti hain. Eligible short-term loss short ya long-term gain se offset ho sakta hai; long-term loss sirf long-term gain se. Carry-forward filing rules par depend hai. App full annual tax return nahi hai."
    ],
    "source": "loss"
  },
  {
    "id": "fifo",
    "q": [
      "Which shares are treated as sold first (FIFO)?",
      "कौन से शेयर पहले बिके माने जाते हैं (FIFO)?",
      "Kaun se shares pehle sold maane jaate hain (FIFO)?"
    ],
    "a": [
      "FIFO means first in, first out. If you buy 10 shares, then 10 more, selling 12 generally counts the first 10 and then 2 newer shares. Trade Planning uses remaining lots for one stock in one demat account. Stock Sale uses the quantities you enter.",
      "FIFO में पहले आए शेयर पहले बिके माने जाते हैं। पहले 10, फिर 10 शेयर खरीदे और 12 बेचे, तो आम तौर पर पुराने 10 और नए 2 गिने जाते हैं। Trade Planning एक शेयर और एक डीमैट खाते की बची लॉट से FIFO निकालता है। Stock Sale में संख्या खुद भरें।",
      "FIFO mein pehle aaye shares pehle sold count hote hain. Pehle 10, phir 10 buy kiye aur 12 sell kiye, to normally old 10 aur new 2 count honge. Trade Planning ek stock aur ek demat account ke remaining lots use karta hai. Stock Sale mein quantity khud daalein."
    ],
    "source": "tax"
  },
  {
    "id": "dp",
    "q": [
      "Why do I pay DP fees even with zero brokerage?",
      "शून्य ब्रोकरेज होने पर भी डीपी शुल्क क्यों?",
      "Zero brokerage par bhi DP fees kyun?"
    ],
    "a": [
      "DP is a separate fee for shares leaving your demat account, even with zero brokerage. Zerodha shows it in the funds statement, not the contract note. Check your broker.",
      "शून्य ब्रोकरेज पर भी डीमैट से शेयर निकलने का अलग DP शुल्क लग सकता है। Zerodha इसे कॉन्ट्रैक्ट नोट की जगह फंड स्टेटमेंट में दिखाता है। अपने ब्रोकर से जाँचें।",
      "Zero brokerage par bhi demat se shares nikalne ki separate DP fee lag sakti hai. Zerodha ise contract note nahi, funds statement mein dikhata hai. Apne broker se check karein."
    ],
    "source": "dp"
  },
  {
    "id": "exchange",
    "q": [
      "Why do NSE and BSE charges differ?",
      "NSE और BSE शुल्क अलग क्यों हैं?",
      "NSE aur BSE charges alag kyun hain?"
    ],
    "a": [
      "NSE and BSE use different rates. BSE also charges by stock category; confirm yours instead of guessing. Special settlement exceptions are not fully supported.",
      "NSE और BSE की दरें अलग हैं। BSE में शेयर श्रेणी से भी शुल्क बदलता है; सही श्रेणी जाँचें। विशेष सेटलमेंट अपवाद पूरी तरह समर्थित नहीं हैं।",
      "NSE aur BSE rates alag hain. BSE mein stock category se bhi fees badalti hain; apni category verify karein. Special settlement exceptions fully supported nahi."
    ],
    "source": "exchange"
  },
  {
    "id": "breakeven",
    "q": [
      "What is a break-even selling price?",
      "ब्रेक-ईवन बिक्री भाव क्या है?",
      "Break-even selling price kya hai?"
    ],
    "a": [
      "Break-even is the estimated selling price that recovers your costs. Confirm the stock’s minimum price step; the market may not offer that price.",
      "ब्रेक-ईवन वह अनुमानित बिक्री भाव है जिससे लागत वापस आती है। शेयर का न्यूनतम भाव अंतर जाँचें; बाजार में वह भाव मिलना तय नहीं।",
      "Break-even estimated sell price hai jahan cost recover hoti hai. Stock ka minimum price step check karein; market mein woh price milna zaroori nahi."
    ],
    "source": "tick"
  },
  {
    "id": "withdrawal",
    "q": [
      "When can I withdraw sale proceeds?",
      "बिक्री की रकम कब निकाल सकता हूँ?",
      "Sale proceeds kab withdraw kar sakta hoon?"
    ],
    "a": [
      "Usually after T+1 settlement, when your broker shows a withdrawable balance. Eligible T+0 trades differ. Holidays and bank or broker processing may delay credit; no exact arrival time is promised.",
      "आम तौर पर T+1 के बाद, जब ब्रोकर निकासी योग्य रकम दिखाए। योग्य T+0 ट्रेड अलग हैं। छुट्टियाँ और बैंक या ब्रोकर प्रोसेसिंग से देरी हो सकती है; पक्का समय नहीं बताया जाता।",
      "Usually T+1 ke baad, jab broker withdrawable balance dikhaye. Eligible T+0 trades alag hain. Holidays aur bank/broker processing se delay ho sakta hai; exact time promised nahi."
    ],
    "source": "settlement"
  },
  {
    "id": "wait",
    "q": [
      "Should I sell today or wait until LTCG eligibility?",
      "आज बेचूँ या LTCG के योग्य होने तक रुकूँ?",
      "Aaj sell karun ya LTCG eligibility tak wait?"
    ],
    "a": [
      "Use Sell Today or Wait to compare estimated outcomes at your own assumed future price. Tax treatment, market price and annual tax circumstances may change. The tool does not predict prices or recommend when to sell.",
      "अपने अनुमानित भविष्य भाव पर नतीजे की तुलना के लिए Sell Today or Wait इस्तेमाल करें। टैक्स, बाजार भाव और सालाना कर स्थिति बदल सकती है। यह भाव की भविष्यवाणी या बेचने का समय नहीं बताता।",
      "Apne assumed future price par outcome compare karne ke liye Sell Today or Wait use karein. Tax treatment, market price aur annual tax situation badal sakti hai. Tool price predict ya sell date recommend nahi karta."
    ],
    "source": "tax"
  },
  {
    "id": "statement",
    "q": [
      "Why does my contract note differ from the estimate?",
      "कॉन्ट्रैक्ट नोट अनुमान से अलग क्यों है?",
      "Contract note estimate se alag kyun hai?"
    ],
    "a": [
      "Actual fees can differ because of tariff plans, older purchases, order grouping, rounding or separate DP fees. Compare your contract note and funds statement. A difference does not prove overcharging.",
      "प्लान, पुरानी खरीद, ऑर्डर, राउंडिंग या अलग DP शुल्क से असली खर्च बदल सकते हैं। कॉन्ट्रैक्ट नोट और फंड स्टेटमेंट मिलाएँ। अंतर अधिक शुल्क वसूली का प्रमाण नहीं।",
      "Plans, old buys, orders, rounding ya separate DP fees se actual cost differ kar sakti hai. Contract note aur funds statement compare karein. Difference overcharging ka proof nahi."
    ],
    "source": "dp"
  },
  {
    "id": "privacy",
    "q": [
      "Are my financial inputs saved?",
      "क्या मेरी वित्तीय जानकारी सेव होती है?",
      "Kya meri financial inputs save hoti hain?"
    ],
    "a": [
      "Inputs go to the app’s API for calculation. Optional memory keeps selected trade fields in this browser, not dates, annual tax details, targets or results. Turn it off or clear site data. See Privacy for hosting details.",
      "गणना के लिए जानकारी ऐप के API को जाती है। वैकल्पिक मेमोरी कुछ ट्रेड फ़ील्ड इसी ब्राउज़र में रखती है, तारीखें, सालाना टैक्स, लक्ष्य और नतीजे नहीं। बंद करें या साइट डेटा मिटाएँ। होस्टिंग के लिए Privacy देखें।",
      "Inputs calculation ke liye app API ko jaate hain. Optional memory selected trade fields isi browser mein rakhti hai, dates, annual tax, targets ya results nahi. Off karein ya site data clear karein. Hosting details Privacy mein dekhein."
    ],
    "source": "privacy"
  },
  {
    "id": "advice",
    "q": [
      "Is SellBuyIt a SEBI-approved advisory service?",
      "क्या SellBuyIt सेबी से अनुमोदित सलाह सेवा है?",
      "Kya SellBuyIt SEBI-approved advisory service hai?"
    ],
    "a": [
      "No SEBI approval is claimed. SellBuyIt estimates costs and taxes; it does not place orders, predict prices, advise on securities or certify tax. Check important figures and seek qualified advice when needed.",
      "SEBI अनुमोदन का दावा नहीं है। SellBuyIt खर्च और टैक्स का अनुमान देता है; ऑर्डर, भाव की भविष्यवाणी, शेयर सलाह या टैक्स प्रमाणन नहीं करता। ज़रूरी रकम जाँचें और जरूरत पर योग्य सलाह लें।",
      "SEBI approval ka claim nahi hai. SellBuyIt costs aur tax estimate karta hai; orders, price prediction, stock advice ya tax certification nahi. Important figures verify karein aur zaroorat par qualified advice lein."
    ],
    "source": "terms"
  }
];
export const example = {
  "question": [
    "You buy for ₹1,000 and pay ₹10 purchase fees. You sell for ₹1,200 and pay ₹20 selling fees. You reserve ₹20 for estimated tax. How much profit remains?",
    "आप ₹1,000 की खरीद पर ₹10 शुल्क देते हैं। ₹1,200 की बिक्री पर ₹20 शुल्क देते हैं और टैक्स के लिए ₹20 रखते हैं। कितना मुनाफ़ा बचता है?",
    "₹1,000 ki buy par ₹10 fees, ₹1,200 ki sale par ₹20 fees aur ₹20 tax reserve. Kitna profit bachega?"
  ],
  "options": [
    "₹200",
    "₹180",
    "₹150"
  ],
  "correct": 2,
  "explanation": [
    "₹1,010 total acquisition cost; ₹1,180 estimated broker proceeds; ₹1,160 after tax reserve. ₹1,160 − ₹1,010 = ₹150 profit. The amounts are illustrative, not calculated tariffs.",
    "कुल खरीद लागत ₹1,010; ब्रोकर से अनुमानित ₹1,180; टैक्स रखने के बाद ₹1,160। ₹1,160 − ₹1,010 = ₹150 मुनाफ़ा। ये केवल उदाहरण की रकम हैं, गणना की गई दरें नहीं।",
    "Total acquisition cost ₹1,010; estimated broker proceeds ₹1,180; tax reserve ke baad ₹1,160. ₹1,160 − ₹1,010 = ₹150 profit. Ye example amounts hain, calculated tariffs nahi."
  ]
};
