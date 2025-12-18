
import React, { useState, useCallback, useEffect } from 'react';
import type { Recipe, LanguageCode } from './types.ts';
import { generateRecipe, generateDishImage, generateRecipeVariation } from './services/geminiService.ts';
import { IngredientInput } from './components/IngredientInput.tsx';
import { RecipeCard } from './components/RecipeCard.tsx';
import SavedRecipes from './components/SavedRecipes.tsx';
import Loader from './components/Loader.tsx';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import { SparklesIcon, ChefHatIcon, BookmarkIcon } from './components/icons.tsx';

type ViewMode = 'generate' | 'saved';
type Theme = 'light' | 'dark';

const CUISINES = [
  'Italian', 'Mexican', 'Japanese', 'Indian', 'Thai', 'Mediterranean', 
  'French', 'Korean', 'Vietnamese', 'Middle Eastern', 'Caribbean',
  'American Comfort Food', 'Fusion', 'Vegetarian Gourmet'
];

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<string>('');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [cookingTime, setCookingTime] = useState<string>('Any');
  const [language, setLanguage] = useState<LanguageCode>('en');
  
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('generate');

  // Theme State
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as Theme;
      if (savedTheme) return savedTheme;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const saved = localStorage.getItem('ai-recipes-saved');
    if (saved) {
      try {
        setSavedRecipes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved recipes", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-recipes-saved', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  const processRecipeGeneration = async (inputIngredients: string) => {
    setIsLoading(true);
    setError(null);
    setRecipe(null);
    setViewMode('generate');

    try {
      const generatedRecipe = await generateRecipe(inputIngredients, preferences, cookingTime, language);
      setRecipe(generatedRecipe);
      
      try {
        const imageUrl = await generateDishImage(generatedRecipe.recipeName, generatedRecipe.description);
        if (imageUrl) {
            setRecipe(prev => prev ? { ...prev, imageUrl } : null);
        }
      } catch (imgError) {
        console.warn("Image generation failed.", imgError);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Sorry, I couldn\'t generate a recipe. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateRecipe = useCallback(() => {
    if (!ingredients.trim()) {
      setError('Please enter some ingredients.');
      return;
    }
    processRecipeGeneration(ingredients);
  }, [ingredients, preferences, cookingTime, language]);

  const handleSurpriseMe = useCallback(() => {
     const randomCuisine = CUISINES[Math.floor(Math.random() * CUISINES.length)];
     const surprisePrompt = `Surprise me with a delicious ${randomCuisine} dish.`;
     setIngredients(surprisePrompt);
     processRecipeGeneration(surprisePrompt);
  }, [preferences, cookingTime, language]);

  const handleGenerateVariation = async (variationType: string) => {
    if (!recipe) return;
    setIsLoading(true);
    setError(null);
    setViewMode('generate');

    try {
        const newRecipe = await generateRecipeVariation(recipe, variationType);
        setRecipe(newRecipe);
        try {
            const imageUrl = await generateDishImage(newRecipe.recipeName, newRecipe.description);
             if (imageUrl) {
                setRecipe(prev => prev ? { ...prev, imageUrl } : null);
            }
        } catch (imgError) {
             console.warn("Image variation failed.", imgError);
        }
    } catch (err: any) {
        console.error(err);
        setError("Failed to generate variation.");
    } finally {
        setIsLoading(false);
    }
  };

  const toggleSaveRecipe = (targetRecipe: Recipe) => {
    const exists = savedRecipes.find(r => r.id === targetRecipe.id);
    if (exists) {
      setSavedRecipes(prev => prev.filter(r => r.id !== targetRecipe.id));
    } else {
      setSavedRecipes(prev => [targetRecipe, ...prev]);
    }
  };

  const deleteSavedRecipe = (id: string) => {
    setSavedRecipes(prev => prev.filter(r => r.id !== id));
  };

  const handleRate = (targetRecipe: Recipe, rating: number) => {
      const updatedRecipe = { ...targetRecipe, rating };
      if (recipe && recipe.id === targetRecipe.id) setRecipe(updatedRecipe);
      setSavedRecipes(prev => prev.map(r => r.id === targetRecipe.id ? updatedRecipe : r));
  };

  const handleCategoryChange = (targetRecipe: Recipe, category: string) => {
      const updatedRecipe = { ...targetRecipe, category };
      if (recipe && recipe.id === targetRecipe.id) setRecipe(updatedRecipe);
      setSavedRecipes(prev => prev.map(r => r.id === targetRecipe.id ? updatedRecipe : r));
  };

  const handleNoteChange = (targetRecipe: Recipe, note: string) => {
      const updatedRecipe = { ...targetRecipe, note };
      if (recipe && recipe.id === targetRecipe.id) setRecipe(updatedRecipe);
      setSavedRecipes(prev => prev.map(r => r.id === targetRecipe.id ? updatedRecipe : r));
  };

  const handleTipsChange = (targetRecipe: Recipe, tips: string[]) => {
      // Fix: proTips is the correct property name
      const updatedRecipe = { ...targetRecipe, proTips: tips };
      if (recipe && recipe.id === targetRecipe.id) setRecipe(updatedRecipe);
      setSavedRecipes(prev => prev.map(r => r.id === targetRecipe.id ? updatedRecipe : r));
  };

  const isCurrentRecipeSaved = recipe ? savedRecipes.some(r => r.id === recipe.id) : false;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500/30 flex flex-col transition-colors duration-300">
        <Header theme={theme} toggleTheme={toggleTheme} />

        <div className="flex flex-col items-center p-3 sm:p-6 lg:p-8 flex-grow">
          <header className="w-full max-w-4xl text-center mb-6 sm:mb-10 mt-2 sm:mt-4">
             <div className="flex items-center justify-center gap-3 mb-4 animate-bounce-slow">
                <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-teal-500/20 rounded-xl border border-cyan-500/30">
                    <ChefHatIcon className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-700 dark:text-cyan-400" />
                </div>
            </div>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-700 via-teal-700 to-emerald-700 dark:from-cyan-400 dark:via-teal-400 dark:to-emerald-400 tracking-tight mb-3">
              AI Recipe Generator
            </h1>
            <p className="text-slate-700 dark:text-slate-200 text-sm sm:text-lg sm:text-xl max-w-2xl mx-auto mb-6 sm:mb-8 px-2 leading-relaxed font-medium">
              Reduce food waste and cook like a pro. Enter your <span className="text-cyan-700 dark:text-cyan-300 font-bold underline decoration-cyan-500/30">leftover ingredients</span> and let our AI Chef create a personalized <span className="text-teal-700 dark:text-teal-300 font-bold underline decoration-teal-500/30">gourmet recipe</span>.
            </p>

            <nav className="flex justify-center mb-8" role="tablist">
                <div className="bg-white/90 dark:bg-slate-800/90 p-1.5 rounded-2xl flex gap-1 shadow-xl border border-slate-200 dark:border-slate-700 backdrop-blur-md">
                    <button 
                        onClick={() => setViewMode('generate')}
                        role="tab"
                        aria-selected={viewMode === 'generate'}
                        className={`flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                            viewMode === 'generate' 
                            ? 'bg-slate-900 text-white shadow-lg dark:bg-slate-100 dark:text-slate-900' 
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-700'
                        }`}
                    >
                        <SparklesIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        Generator
                    </button>
                    <button 
                        onClick={() => setViewMode('saved')}
                        role="tab"
                        aria-selected={viewMode === 'saved'}
                        className={`flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                            viewMode === 'saved' 
                            ? 'bg-slate-900 text-white shadow-lg dark:bg-slate-100 dark:text-slate-900' 
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-700'
                        }`}
                    >
                        <BookmarkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        Cookbook
                        {savedRecipes.length > 0 && (
                            <span className="ml-1 text-[10px] bg-cyan-500 text-white px-1.5 py-0.5 rounded-full font-black">
                                {savedRecipes.length}
                            </span>
                        )}
                    </button>
                </div>
            </nav>
          </header>

          <main className="w-full max-w-3xl flex-grow flex flex-col gap-6 sm:gap-8">
            {viewMode === 'generate' ? (
                <>
                    <IngredientInput
                      ingredients={ingredients}
                      onIngredientsChange={setIngredients}
                      onSubmit={handleGenerateRecipe}
                      onSurprise={handleSurpriseMe}
                      isLoading={isLoading}
                      preferences={preferences}
                      onPreferencesChange={setPreferences}
                      cookingTime={cookingTime}
                      onCookingTimeChange={setCookingTime}
                      language={language}
                      onLanguageChange={setLanguage}
                    />

                    <section aria-live="polite" className="w-full min-h-[100px] mb-12">
                      {isLoading && <Loader />}
                      {error && (
                        <div role="alert" className="bg-red-50 border-2 border-red-200 text-red-900 dark:bg-red-950/30 dark:border-red-500/50 dark:text-red-100 px-6 py-4 rounded-2xl text-center shadow-xl animate-fade-in">
                          <span className="block font-black text-lg mb-1 uppercase tracking-tighter">Kitchen Error</span>
                          {error}
                        </div>
                      )}
                      {recipe && !isLoading && (
                        <RecipeCard 
                            recipe={recipe} 
                            isSaved={isCurrentRecipeSaved}
                            onToggleSave={toggleSaveRecipe}
                            onRate={(rating) => handleRate(recipe, rating)}
                            onCategoryChange={(cat) => handleCategoryChange(recipe, cat)}
                            onNoteChange={(note) => handleNoteChange(recipe, note)}
                            onTipsChange={(tips) => handleTipsChange(recipe, tips)}
                            onGenerateVariation={handleGenerateVariation}
                        />
                      )}
                      {!recipe && !isLoading && !error && (
                         <div className="text-center p-8 sm:p-16 bg-white/50 dark:bg-slate-800/30 rounded-[2.5rem] border border-slate-200 dark:border-slate-700/50 border-dashed shadow-sm">
                            <div className="w-20 h-20 bg-slate-100/80 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <SparklesIcon className="w-10 h-10 text-cyan-600 dark:text-cyan-400 opacity-90" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-950 dark:text-white mb-3 uppercase tracking-tighter">Ready to cook?</h2>
                            <p className="text-base text-slate-700 dark:text-slate-300 max-w-md mx-auto leading-relaxed font-medium">
                                Enter your ingredients above and let our Michelin-Star AI Assistant handle the prep work.
                            </p>
                        </div>
                      )}
                    </section>
                </>
            ) : (
                <SavedRecipes 
                    recipes={savedRecipes} 
                    onDelete={deleteSavedRecipe}
                    onToggleSave={toggleSaveRecipe}
                    onRate={handleRate}
                    onCategoryChange={handleCategoryChange}
                    onNoteChange={handleNoteChange}
                    onTipsChange={handleTipsChange}
                />
            )}
          </main>
          <Footer />
        </div>
    </div>
  );
};

export default App;
