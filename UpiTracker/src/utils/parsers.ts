// Regex patterns for parsing Indian bank UPI SMS and notifications

export const BANK_SMS_PATTERNS = [
  /debited.*(?:UPI|IMPS|NEFT)/i,
  /sent.*Rs\.?\s*[\d,]+/i,
  /payment.*(?:debited|sent)/i,
  /UPI.*(?:dr|cr).*Rs/i,
  /your account.*(?:debited|credited)/i,
  /paid\s+Rs\.?\s*[\d,]+/i,
];

export const extractAmount = (text: string): number | null => {
  const patterns = [
    /(?:Rs\.?|₹|INR)\s*([\d,]+\.?\d*)/,
    /amount\s*(?:is|:)?\s*([\d,]+\.?\d*)/i,
    /(?:debited|credited|paid|spent)\s+(?:Rs\.?|₹|INR)?\s*([\d,]+\.?\d*)/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      if (amount > 0) return amount;
    }
  }
  return null;
};

export const extractReceiver = (text: string): string => {
  const patterns = [
    /(?:to|paid to|sent to|trf to|transfer to)\s+([A-Za-z0-9\s&.'-]+)/i,
    /(?:vpa|at)\s+([A-Za-z0-9@._-]+)/i,
    /(?:from|received from)\s+([A-Za-z0-9\s&.'-]+)/i,
    /(?:for|ref|towards)\s+([A-Za-z0-9\s&.'-]+)/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().substring(0, 50);
    }
  }
  return 'Unknown';
};

export const extractDate = (text: string): string | null => {
  const patterns = [
    /(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/,
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4})/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
};

export const isBankOrUpiMessage = (text: string): boolean => {
  return BANK_SMS_PATTERNS.some(pattern => pattern.test(text));
};

export const detectSourceApp = (text: string, packageName?: string): string => {
  if (packageName) {
    if (/google/i.test(packageName)) return 'GPay';
    if (/phonepe/i.test(packageName)) return 'PhonePe';
    if (/paytm/i.test(packageName)) return 'Paytm';
  }

  const appPatterns: Record<string, RegExp> = {
    GPay: /google\s*pay|gpay/i,
    PhonePe: /phonepe|phone\s*pe/i,
    Paytm: /paytm/i,
    SBI: /sbi/i,
    HDFC: /hdfc/i,
    ICICI: /icici/i,
    Axis: /axis/i,
  };

  for (const [app, pattern] of Object.entries(appPatterns)) {
    if (pattern.test(text)) return app;
  }
  return 'Unknown';
};

export const parseSmsMessage = (text: string): {
  amount: number | null;
  receiver: string;
  date: string | null;
  isUpi: boolean;
  bankApp: string;
} => {
  return {
    amount: extractAmount(text),
    receiver: extractReceiver(text),
    date: extractDate(text),
    isUpi: isBankOrUpiMessage(text),
    bankApp: detectSourceApp(text),
  };
};