
import React, { useState, useRef, memo } from 'react';
import { SparklesIcon, GlobeIcon, GiftIcon, ClockIcon, MicrophoneIcon } from './icons.tsx';
import type { LanguageCode } from '../types.ts';

interface IngredientInputProps {
  ingredients: string;
  onIngredientsChange: (value: string) => void;
  onSubmit: () => void;
  onSurprise: () => void;
  isLoading: boolean;
  preferences: string[];
  onPreferencesChange: (prefs: string[]) => void;
  cookingTime: string;
  onCookingTimeChange: (value: string) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

const AVAILABLE_PREFERENCES = [
    "Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Low Carb",
    "Keto", "Paleo", "Pescatarian", "Nut-Free", "Soy-Free",
    "Sugar-Free", "Low Sodium", "Low Fat", "High Protein", "Halal",
    "Kosher", "Whole30", "FODMAP Friendly"
];

const COOKING_TIMES = [
    "Any", "Under 15 mins", "Under 30 mins", "Under 45 mins", "Under 1 hour", "Slow Cooker"
];

const LANGUAGES: { code: LanguageCode; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇺🇸' }, { code: 'es', label: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', label: 'French', flag: '🇫🇷' }, { code: 'de', label: 'German', flag: '🇩🇪' },
    { code: 'it', label: 'Italian', flag: '🇮🇹' }, { code: 'jp', label: 'Japanese', flag: '🇯🇵' },
    { code: 'zh', label: 'Chinese', flag: '🇨🇳' }, { code: 'pt', label: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', label: 'Russian', flag: '🇷🇺' }, { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
    { code: 'ar', label: 'Arabic', flag: '🇸🇦' }, { code: 'ko', label: 'Korean', flag: '🇰🇷' },
    { code: 'bn', label: 'Bengali', flag: '🇧🇩' }, { code: 'ta', label: 'Tamil', flag: '🇮🇳' },
    { code: 'te', label: 'Telugu', flag: '🇮🇳' }, { code: 'id', label: 'Indonesian', flag: '🇮🇩' },
    { code: 'tr', label: 'Turkish', flag: '🇹🇷' }, { code: 'vi', label: 'Vietnamese', flag: '🇻🇳' },
    { code: 'th', label: 'Thai', flag: '🇹🇭' }, { code: 'nl', label: 'Dutch', flag: '🇳🇱' },
    { code: 'pl', label: 'Polish', flag: '🇵🇱' }, { code: 'sv', label: 'Swedish', flag: '🇸🇪' },
    { code: 'el', label: 'Greek', flag: '🇬🇷' }, { code: 'he', label: 'Hebrew', flag: '🇮🇱' }
];

const LOCALE_MAP: Record<string, string> = {
    'en': 'en-US', 'es': 'es-ES', 'fr': 'fr-FR', 'de': 'de-DE', 'it': 'it-IT',
    'jp': 'ja-JP', 'zh': 'zh-CN', 'pt': 'pt-BR', 'ru': 'ru-RU', 'hi': 'hi-IN',
    'ar': 'ar-SA', 'ko': 'ko-KR'
};

const IngredientInputComponent: React.FC<IngredientInputProps> = ({ 
    ingredients, onIngredientsChange, onSubmit, onSurprise, isLoading,
    preferences, onPreferencesChange, cookingTime, onCookingTimeChange,
    language, onLanguageChange
}) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const togglePreference = (pref: string) => {
      if (preferences.includes(pref)) {
          onPreferencesChange(preferences.filter(p => p !== pref));
      } else {
          onPreferencesChange([...preferences, pref]);
      }
  };

  const handleToggleVoice = async () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      const recognition = new SpeechRecognition();
      recognition.lang = LOCALE_MAP[language] || language;
      recognition.interimResults = false;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) onIngredientsChange(ingredients + (ingredients ? ', ' : '') + transcript);
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (e) {
        console.error("Voice start failed", e);
        setIsListening(false);
      }
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-800/80 p-6 sm:p-10 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-700 backdrop-blur-xl animate-fade-in relative transition-all duration-500">
      <div className="space-y-8">
        <div>
          <label htmlFor="ingredients" className="block text-sm font-black text-slate-950 dark:text-slate-100 mb-3 uppercase tracking-[0.15em]">
            Ingredients Inventory
          </label>
          <div className="relative group/input">
            <textarea
                id="ingredients"
                value={ingredients}
                onChange={(e) => onIngredientsChange(e.target.value)}
                placeholder="List your items (e.g. eggs, flour, spinach)..."
                className="w-full h-40 px-5 py-4 pr-14 bg-slate-50 border-2 border-slate-200 text-slate-950 placeholder-slate-500 focus:border-cyan-600 outline-none transition-all resize-none shadow-sm rounded-[1.5rem] dark:bg-slate-900/50 dark:border-slate-700 dark:text-white dark:placeholder-slate-400 font-bold text-lg"
            />
            <button
                type="button"
                onClick={handleToggleVoice}
                className={`absolute bottom-4 right-4 p-3 rounded-2xl transition-all shadow-md z-10 ${isListening ? 'bg-red-600 text-white animate-pulse shadow-red-500/20' : 'bg-white text-slate-500 dark:bg-slate-800 dark:text-slate-300 hover:text-cyan-600'}`}
                title="Voice Input"
            >
                <MicrophoneIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
                 <label className="block text-xs font-black text-slate-800 dark:text-slate-300 mb-3 uppercase tracking-widest flex items-center gap-2">
                    <ClockIcon className="w-4 h-4 text-cyan-700 dark:text-cyan-400" /> Time Constraint
                 </label>
                 <select 
                    value={cookingTime}
                    onChange={(e) => onCookingTimeChange(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-3 text-base font-black text-slate-950 focus:border-cyan-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white transition-colors cursor-pointer"
                 >
                    {COOKING_TIMES.map(time => (<option key={time} value={time}>{time}</option>))}
                 </select>
            </div>
             <div>
                 <label className="block text-xs font-black text-slate-800 dark:text-slate-300 mb-3 uppercase tracking-widest flex items-center gap-2">
                    <GlobeIcon className="w-4 h-4 text-cyan-700 dark:text-cyan-400" /> Language
                 </label>
                 <select 
                    value={language}
                    onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-3 text-base font-black text-slate-950 focus:border-cyan-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white transition-colors cursor-pointer"
                 >
                    {LANGUAGES.map(lang => (<option key={lang.code} value={lang.code}>{lang.flag} {lang.label}</option>))}
                 </select>
            </div>
        </div>

        <div>
            <label className="block text-xs font-black text-slate-800 dark:text-slate-300 mb-4 uppercase tracking-widest">
                Dietary Profiles
            </label>
            <div className="flex flex-wrap gap-3">
                {AVAILABLE_PREFERENCES.map(pref => {
                    const isSelected = preferences.includes(pref);
                    return (
                        <button
                            key={pref}
                            onClick={() => togglePreference(pref)}
                            className={`px-4 py-2 rounded-2xl text-[10px] font-black transition-all border-2 uppercase tracking-tighter ${isSelected ? 'bg-cyan-600 text-white border-cyan-600 shadow-lg shadow-cyan-600/20' : 'bg-slate-100/50 text-slate-700 border-slate-200 dark:bg-slate-900/50 dark:text-slate-300 dark:border-slate-700 hover:border-slate-400'}`}
                        >
                            {pref}
                        </button>
                    );
                })}
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button
            onClick={onSubmit}
            disabled={isLoading || !ingredients.trim()}
            className="flex-3 bg-slate-950 dark:bg-slate-100 dark:text-slate-950 text-white font-black py-4 px-8 rounded-2xl transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
          >
            {isLoading ? (
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Thinking...
                </div>
            ) : "Engage AI Chef"}
          </button>
          <button
            onClick={onSurprise}
            disabled={isLoading}
            className="flex-1 bg-white dark:bg-slate-800 text-slate-950 dark:text-white font-black py-4 px-8 rounded-2xl transition-all border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center gap-3 uppercase tracking-widest text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            <GiftIcon className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            Surprise
          </button>
        </div>
      </div>
    </div>
  );
};

export const IngredientInput = memo(IngredientInputComponent);
