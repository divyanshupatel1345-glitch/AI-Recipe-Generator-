
export interface NutritionalInfo {
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
}

export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'it' | 'jp' | 'pt' | 'hi' | 'bn' | 'ta' | 'te' | 'zh' | 'ru' | 'ar' | 'ko' | 'id' | 'tr' | 'vi' | 'th' | 'nl' | 'pl' | 'sv' | 'el' | 'he';

export interface Recipe {
  id: string;
  language: LanguageCode;
  createdAt: number;
  recipeName: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  proTips: string[]; // New: Detailed chef-level advice
  prepTime: string;
  cookTime: string;
  imageUrl?: string;
  nutritionalInfo: NutritionalInfo;
  rating?: number;
  category?: string;
  note?: string;
}
