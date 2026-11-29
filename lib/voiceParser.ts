import type { ExpenseInput, Product, SaleInput } from './types';

export type VoiceIntent =
  | {
      type: 'sale';
      amount: number;
      productName?: string;
      qty: number;
      customerName?: string;
    }
  | { type: 'credit'; amount: number; customerName: string }
  | { type: 'payment'; amount: number; customerName: string }
  | {
      type: 'expense';
      amount: number;
      description: string;
      category: string;
    }
  | { type: 'stock'; qty: number; productName: string }
  | { type: 'query_sales' }
  | { type: 'query_pending' }
  | { type: 'unknown'; reason: 'no_amount' | 'no_intent' };

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const UNITS: Record<string, number> = {
  ek: 1, eak: 1, ik: 1, एक: 1,
  do: 2, दो: 2,
  teen: 3, tin: 3, तीन: 3,
  char: 4, chaar: 4, चार: 4,
  paanch: 5, panch: 5, panchh: 5, पांच: 5, पाँच: 5,
  chhe: 6, chhah: 6, che: 6, छह: 6, छे: 6,
  saat: 7, sat: 7, सात: 7,
  aath: 8, ath: 8, आठ: 8,
  nau: 9, नौ: 9,
  das: 10, dus: 10, दस: 10,
  gyarah: 11, ग्यारह: 11,
  barah: 12, बारह: 12,
  terah: 13, तेरह: 13,
  chaudah: 14, चौदह: 14,
  pandrah: 15, पंद्रह: 15,
  solah: 16, सोलह: 16,
  satrah: 17, सत्रह: 17,
  atharah: 18, अठारह: 18,
  unnis: 19, उन्नीस: 19,
  bees: 20, bis: 20, बीस: 20,
  pachees: 25, pachchis: 25, पच्चीस: 25,
  tees: 30, तीस: 30,
  chalees: 40, चालीस: 40,
  pachas: 50, pachaas: 50, पचास: 50,
  saath: 60, साठ: 60,
  sattar: 70, सत्तर: 70,
  assi: 80, अस्सी: 80,
  nabbe: 90, नब्बे: 90,
  sau: 100, so: 100, सौ: 100,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};

const MULTIPLIERS: Record<string, number> = {  hazar: 1000, hazaar: 1000, hajar: 1000, thousand: 1000, हज़ार: 1000, हजार: 1000,
  lakh: 100000, lac: 100000, lakhs: 100000, लाख: 100000,
};

const CURRENCY = /(?:₹|rs\.?|rupaye|rupaya|rupay|rupees|rupee|रुपये|रुपए|रुपया)/i;

const STOP_NAME_WORDS = new Set([
  'aaj', 'kal', 'parso', 'abhi', 'total', 'mujhe', 'mere', 'mera', 'please',
  'aur', 'ki', 'ka', 'ke', 'the', 'today', 'yesterday', 'now', 'add', 'sale',
  'sales', 'udhaar', 'udhar', 'payment', 'wapas', 'diye', 'diya', 'liye',
  'liya', 'rupaye', 'rupay', 'rupees', 'rs', 'ne', 'ko', 'se', 'mein', 'me',
  'on', 'credit', 'cash', 'paid', 'owes', 'becha', 'bechi', 'sold',
  'आज', 'कल', 'मुझे', 'कुल', 'और', 'की', 'का', 'के', 'ने', 'को', 'से', 'में',
]);

const PRODUCT_UNITS = new RegExp(
  '\\b(?:packets?|packs?|pcs|pieces?|kilos?|kg|grams?|gms?|litres?|liters?|ltr|bottles?|dozens?|boxes?|box|units?|unit|stock|inventory|add|karo|kar|do|de|mein|me|jodo|jod|badhao|badha|update|of|the|please)\\b',
  'gi'
);

const PRODUCT_UNITS_HI = /(?:पैकेट|पैक|किलो|ग्राम|लीटर|बोतल|दर्जन|डिब्बा|यूनिट|स्टॉक|जोड़ो|जोड़|करो|कर|में|मे|बढ़ाओ|बढ़ा|का|की|के|और)/g;

const VERB_BEFORE_DO = new Set([
  'bech', 'becha', 'bechi', 'kar', 'karo', 'de', 'le', 'lo', 'bata', 'batao',
  'kharid', 'jod', 'jodo', 'badha', 'badhao', 'likh', 'likho', 'add', 'sell',
  'बेच', 'कर', 'करो', 'ले', 'लो', 'बता', 'बताओ', 'खरीद', 'जोड़', 'जोड़ो',
  'बढ़ा', 'बढ़ाओ', 'लिख', 'लिखो', 'दिया', 'दिए',
]);

function normalizeDigits(text: string): string {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] ?? d);
}

function normalize(text: string): string {
  return normalizeDigits(text)
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/[₹]/g, ' ₹ ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function scanNumbers(input: string): number[] {
  const text = normalizeDigits(input.toLowerCase()).replace(/,/g, '');
  const tokens = text.split(/[^a-z\u0900-\u097F0-9.]+/i).filter(Boolean);
  const numbers: number[] = [];
  let total = 0;
  let current = 0;
  let inPhrase = false;

  const flush = () => {
    if (inPhrase) {
      numbers.push(total + current);
      total = 0;
      current = 0;
      inPhrase = false;
    }
  };

  let prevToken = '';

  for (const token of tokens) {
    if (/^\d+(?:\.\d+)?$/.test(token)) {
      if (!inPhrase) {
        total = 0;
        current = 0;
      }
      current += Number(token);
      inPhrase = true;
      prevToken = token;
      continue;
    }
    if (
      (token === 'do' || token === 'दो' || token === 'de' || token === 'दे') &&
      VERB_BEFORE_DO.has(prevToken)
    ) {
      flush();
      prevToken = token;
      continue;
    }
    const unit = UNITS[token];
    if (unit !== undefined) {
      current += unit;
      inPhrase = true;
      prevToken = token;
      continue;
    }
    const mult = MULTIPLIERS[token];
    if (mult !== undefined) {
      total += (current || 1) * mult;
      current = 0;
      inPhrase = true;
      prevToken = token;
      continue;
    }
    if (token === 'aur' || token === 'and') continue;
    flush();
    prevToken = token;
  }
  flush();
  return numbers.filter((n) => Number.isFinite(n) && n > 0);
}

function extractAmount(text: string): number | null {
  const normalized = normalize(text);
  const direct =
    normalized.match(
      /(\d+(?:\.\d+)?)\s*(?:₹|rs\.?|rupaye|rupaya|rupay|rupees|rupee|रुपये|रुपए|रुपया)/i
    ) ?? normalized.match(/(?:₹|rs\.?)\s*(\d+(?:\.\d+)?)/i);
  if (direct) {
    const value = Number(direct[1]);
    if (Number.isFinite(value) && value > 0) return value;
  }
  const numbers = scanNumbers(normalized);
  return numbers.length ? Math.max(...numbers) : null;
}

function extractQty(text: string): number | null {
  const normalized = normalize(text);
  const direct = normalized.match(/(\d+(?:\.\d+)?)/);
  if (direct) {
    const value = Number(direct[1]);
    if (Number.isFinite(value) && value > 0) return value;
  }
  const numbers = scanNumbers(normalized);
  return numbers.length ? numbers[0] : null;
}

function cleanName(raw: string): string {
  const words = raw
    .replace(/[^\p{L}\p{M}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  while (words.length && STOP_NAME_WORDS.has(words[0].toLowerCase())) {
    words.shift();
  }
  while (words.length && STOP_NAME_WORDS.has(words[words.length - 1].toLowerCase())) {
    words.pop();
  }
  const name = words.slice(-2).join(' ').trim();
  if (!name || name.length < 2) return '';
  return name
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function extractCustomerName(raw: string): string {
  const patterns: RegExp[] = [
    /([\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)?)\s+(?:ne|ने)(?=\s|$)/iu,
    /([\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)?)\s+(?:ko|को)(?=\s|$)/iu,
    /(?:from|to|by)\s+([\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)?)/iu,
    /([\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)?)\s+(?:borrowed|paid|owes|took|liye|liya|diye|diya|लिए|लिया|दिए|दिया)(?=\s|$)/iu,
  ];
  for (const pattern of patterns) {
    const match = raw.match(pattern);
    if (match?.[1]) {
      const name = cleanName(match[1]);
      if (name) return name;
    }
  }
  return '';
}

function cleanProductPhrase(raw: string): string {
  const cleaned = raw
    .replace(/[\d,₹]/g, ' ')
    .replace(PRODUCT_UNITS, ' ')
    .replace(PRODUCT_UNITS_HI, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned;
}

function extractStockProduct(raw: string, qty: number | null): string {
  const lower = raw.toLowerCase();
  const stockIndex = lower.search(/stock|स्टॉक|inventory/);
  let phrase = '';
  if (stockIndex >= 0) {
    phrase = raw.slice(0, stockIndex);
  }
  let cleaned = cleanProductPhrase(phrase);
  if (cleaned.length < 2 && stockIndex >= 0) {
    cleaned = cleanProductPhrase(raw.slice(stockIndex));
  }
  if (!cleaned && qty) {
    cleaned = '';
  }
  return cleaned;
}

function extractSaleProduct(raw: string): string {
  const patterns: RegExp[] = [
    /([\p{L}\p{M}\d\s,]{3,30}?)\s+(?:ki|ka)\s+sale/iu,
    /(?:sale of|sold|sell)\s+([\p{L}\p{M}\d\s,]{3,30})/iu,
    /([\p{L}\p{M}\d\s,]{3,30}?)\s+(?:becha|bechi|bech diya|bech di)/iu,
    /([\p{L}\p{M}\d\s,]{3,30}?)\s+(?:bech|बेच)(?=\s|$)/iu,
  ];
  for (const pattern of patterns) {
    const match = raw.match(pattern);
    if (match?.[1]) {
      const cleaned = cleanProductPhrase(match[1]);
      if (cleaned.length >= 2) return cleaned;
    }
  }
  return '';
}

function guessExpenseCategory(text: string): string {
  const lower = text.toLowerCase();
  if (/(rent|kiraya|किराया)/.test(lower)) return 'Rent';
  if (/(bijli|electric|बिजली)/.test(lower)) return 'Electricity';
  if (/(salary|tankha|वेतन|तनख्वाह|helper)/.test(lower)) return 'Salary';
  if (/(transport|tempo|auto|petrol|diesel|परिवहन|टेम्पो)/.test(lower)) return 'Transport';
  if (/(chai|tea|snack|nashta|नाश्ता|चाय)/.test(lower)) return 'Tea & Snacks';
  if (/(stock|saman|maal|खरीद|माल|स्टॉक)/.test(lower)) return 'Stock Purchase';
  return 'Misc';
}

const QUERY_VERB =
  /(batao|bata\s*do|bata\s*de|bataye|batado|kitna|kitni|kitne|how\s+much|how\s+many|show|dikhao|dikha|summary|report|बताओ|बताइए|बता\s*दो|कितना|कितनी|कितने|दिखाओ|रिपोर्ट)/i;
const PENDING_WORD =
  /(udhaar|udhar|उधार|pending|baki|बाकी|dues|outstanding|owes)/i;
const SALE_WORD =
  /(sale|sales|बिक्री|bikri|bikray|bech|sold|revenue|turnover)/i;
const ACTION_WORD =
  /(add|karo|kar\s*do|becha|bechi|sold|sell|liye|liya|diye|diya|kharcha|kharch|expense|borrowed|paid|jodo|badhao|जोड़ो|बढ़ाओ|करो|लिए|लिया|दिए|दिया|खर्च)/i;

export function parseVoiceCommand(raw: string): VoiceIntent {
  const text = raw.trim();
  if (!text) return { type: 'unknown', reason: 'no_intent' };
  const lower = normalize(text).toLowerCase();

  const hasQuery = QUERY_VERB.test(lower);
  const hasPending = PENDING_WORD.test(lower);
  const hasSale = SALE_WORD.test(lower);

  if (hasQuery && hasPending) return { type: 'query_pending' };
  if (hasQuery && hasSale) return { type: 'query_sales' };
  if (!ACTION_WORD.test(lower) && hasSale && /(today|aaj|आज)/i.test(lower)) {
    return { type: 'query_sales' };
  }

  const amount = extractAmount(text);

  if (/(stock|स्टॉक|inventory)/i.test(lower)) {
    const qty = extractQty(text);
    if (!qty) return { type: 'unknown', reason: 'no_amount' };
    return {
      type: 'stock',
      qty,
      productName: extractStockProduct(text, qty),
    };
  }

  const hasCreditWord =
    /(udhaar|udhar|उधार|borrow|borrowed|credit|liye|liya|लिए|लिया)/i.test(lower);

  if (hasCreditWord) {
    if (!amount) return { type: 'unknown', reason: 'no_amount' };
    return {
      type: 'credit',
      amount,
      customerName: extractCustomerName(text),
    };
  }

  const isPayment =
    /(wapas|वापस|paid|payment|jama|जमा|received|mila|मिला|return|diye|diya|दिए|दिया)/i.test(
      lower
    ) && !/(payment\s*pending|pending\s*payment)/i.test(lower);

  if (isPayment) {
    if (!amount) return { type: 'unknown', reason: 'no_amount' };
    return {
      type: 'payment',
      amount,
      customerName: extractCustomerName(text),
    };
  }

  if (/(kharcha|kharch|expense|खर्च|खर्चा|spent|spend)/i.test(lower)) {
    if (!amount) return { type: 'unknown', reason: 'no_amount' };
    return {
      type: 'expense',
      amount,
      description: text,
      category: guessExpenseCategory(text),
    };
  }

  if (hasSale || /(बिक्री|बेच|bech)/i.test(lower)) {
    if (!amount) return { type: 'unknown', reason: 'no_amount' };
    const numbers = scanNumbers(text);
    const qty =
      numbers.length > 1 && amount !== numbers[0] ? numbers[0] : 1;
    return {
      type: 'sale',
      amount,
      qty: Math.max(1, Math.round(qty)),
      productName: extractSaleProduct(text) || undefined,
      customerName: extractCustomerName(text) || undefined,
    };
  }

  if (hasPending) return { type: 'query_pending' };
  if (hasSale) return { type: 'query_sales' };

  return { type: 'unknown', reason: 'no_intent' };
}


const HINDI_TO_ENGLISH: Record<string, string> = {
  'बिस्किट': 'biscuit', 'बिस्किट्स': 'biscuit', 'नमक': 'salt', 'आटा': 'atta',
  'तेल': 'oil', 'मैगी': 'maggi', 'दूध': 'milk', 'साबुन': 'soap', 'चावल': 'rice',
  'चीनी': 'sugar', 'चिप्स': 'chips', 'मक्खन': 'butter', 'बटर': 'butter',
  'कोलगेट': 'colgate', 'सर्फ': 'surf', 'रिन': 'rin', 'कोक': 'coke',
  'पारले': 'parle', 'नूडल्स': 'noodles', 'चाय': 'tea', 'पानी': 'water',
  'शैम्पू': 'shampoo', 'पेस्ट': 'paste', 'दाल': 'dal', 'मसाला': 'masala',
  'ब्रेड': 'bread', 'बादाम': 'badam', 'केला': 'banana', 'अंडा': 'egg',
  'रमेश': 'ramesh', 'सुरेश': 'suresh', 'सुनीता': 'sunita', 'मोहन': 'mohan',
  'अनीता': 'anita', 'अनिता': 'anita', 'विक्रम': 'vikram', 'पूजा': 'pooja',
  'इमरान': 'imran', 'कुमार': 'kumar', 'देवी': 'devi', 'शर्मा': 'sharma',
};

function transliterate(text: string): string {
  return text
    .split(/\s+/)
    .map((word) => HINDI_TO_ENGLISH[word] ?? word)
    .join(' ');
}

export function matchProduct(
  name: string | undefined,
  products: Product[]
): Product | undefined {
  if (!name) return undefined;
  const needle = transliterate(name.toLowerCase().trim());
  if (!needle) return undefined;
  const exact = products.find((p) => p.name.toLowerCase() === needle);
  if (exact) return exact;
  const contains = products.find(
    (p) =>
      p.name.toLowerCase().includes(needle) ||
      needle.includes(p.name.toLowerCase())
  );
  if (contains) return contains;
  const tokens = needle.split(/\s+/).filter((t) => t.length > 2);
  let best: Product | undefined;
  let bestScore = 0;
  for (const product of products) {
    const productName = product.name.toLowerCase();
    const score = tokens.filter((t) => productName.includes(t)).length;
    if (score > bestScore) {
      bestScore = score;
      best = product;
    }
  }
  return bestScore > 0 ? best : undefined;
}

export function matchCustomer(
  name: string | undefined,
  customers: { id: string; name: string }[]
): { id: string; name: string } | undefined {
  if (!name) return undefined;
  const needle = transliterate(name.toLowerCase().trim());
  if (!needle) return undefined;
  const exact = customers.find((c) => c.name.toLowerCase() === needle);
  if (exact) return exact;
  const firstWord = needle.split(/\s+/)[0];
  return customers.find((c) => c.name.toLowerCase().startsWith(firstWord));
}

export function voiceIntentToSale(
  intent: Extract<VoiceIntent, { type: 'sale' }>,
  products: Product[],
  date: string
): SaleInput {
  const product = matchProduct(intent.productName, products);
  const qty = Math.max(1, Math.round(intent.qty || 1));
  const price = product
    ? product.sellingPrice
    : Math.round((intent.amount / qty) * 100) / 100;
  return {
    items: [
      {
        productId: product?.id,
        name: product?.name ?? intent.productName ?? 'Shop Sale',
        qty,
        price,
      },
    ],
    paymentMode: 'cash',
    date,
  };
}

export function voiceIntentToExpense(
  intent: Extract<VoiceIntent, { type: 'expense' }>,
  date: string
): ExpenseInput {
  return {
    category: intent.category,
    amount: intent.amount,
    description: intent.description,
    date,
  };
}

export const VOICE_EXAMPLES: { hi: string; en: string }[] = [
  { hi: 'आज 2000 रुपये की सेल हुई', en: 'Add 2000 rupees sales' },
  { hi: 'रमेश ने 500 रुपये उधार लिए', en: 'Ramesh borrowed 500 rupees' },
  { hi: 'रमेश ने 200 रुपये वापस दिए', en: 'Ramesh paid back 200 rupees' },
  { hi: '10 पैकेट बिस्किट स्टॉक में जोड़ो', en: 'Add 10 packets biscuit to stock' },
  { hi: 'आज 300 रुपये खर्चा हुआ', en: 'Add 300 rupees expense today' },
  { hi: 'आज की कुल सेल बताओ', en: "Show today's sales" },
];
