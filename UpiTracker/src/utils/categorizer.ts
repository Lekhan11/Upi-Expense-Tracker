import { Category } from '../types';

const CATEGORY_RULES: Record<Category, string[]> = {
  Food: [
    'swiggy', 'zomato', 'dominos', 'pizza', 'mcdonalds', 'kfc',
    'uber eats', 'food', 'restaurant', 'cafe', 'starbucks', 'chipotle',
    'subway', 'burger', 'biryani', 'dosa',
  ],
  Travel: [
    'uber', 'ola', 'rapido', 'redbus', 'makemytrip', 'irctc',
    'cleartrip', 'goibibo', 'flight', 'railway', 'metro', 'fuel',
    'petrol', 'train', 'bus', 'cab',
  ],
  Bills: [
    'electricity', 'water', 'gas', 'wifi', 'broadband', 'jio',
    'airtel', 'vodafone', 'recharge', 'bill', 'postpaid', 'prepaid',
    'dth', 'bsnl', 'tata power', 'adani',
  ],
  Shopping: [
    'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho',
    'snapdeal', 'shopping', 'bigbasket', 'blinkit', 'zepto',
    'instamart', 'dmart', 'reliance',
  ],
  Entertainment: [
    'netflix', 'hotstar', 'spotify', 'prime video', 'bookmyshow',
    'pvr', 'inox', 'cinema', 'youtube premium', 'games', 'xbox',
  ],
  Others: [],
};

export function categorize(text: string, receiver: string): Category {
  const combined = `${text} ${receiver}`.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
    if (category === 'Others') continue;
    if (keywords.some(kw => combined.includes(kw))) {
      return category as Category;
    }
  }
  return 'Others';
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#EF4444',
  Travel: '#3B82F6',
  Bills: '#F59E0B',
  Shopping: '#8B5CF6',
  Entertainment: '#EC4899',
  Others: '#94A3B8',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: 'utensils',
  Travel: 'car',
  Bills: 'receipt',
  Shopping: 'shopping-bag',
  Entertainment: 'film',
  Others: 'more-horizontal',
};
