
import React, { useState, useCallback, useEffect } from 'react';
import type { Recipe, LanguageCode } from './types.ts';
import { generateRecipe, generateDishImage, generateRecipeVariation } from './services/geminiService.ts';
import { IngredientInput } from './components/IngredientInput.tsx';
import { RecipeCard } from './components/RecipeCard.tsx';
import SavedRecipes from './components/SavedRecipes.tsx';
import Loader from './components/Loader.tsx';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import { SparklesIcon, BookmarkIcon } from './components/icons.tsx';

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
      setError(err.message || 'Error generating recipe. Please try again.');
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
      const updatedRecipe = { ...targetRecipe, proTips: tips };
      if (recipe && recipe.id === targetRecipe.id) setRecipe(updatedRecipe);
      setSavedRecipes(prev => prev.map(r => r.id === targetRecipe.id ? updatedRecipe : r));
  };

  const isCurrentRecipeSaved = recipe ? savedRecipes.some(r => r.id === recipe.id) : false;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500/30 flex flex-col">
        <Header theme={theme} toggleTheme={toggleTheme} />

        <div className="flex flex-col items-center p-4 sm:p-8 flex-grow">
          <header className="w-full max-w-4xl text-center mb-8">
            <h1 className="text-4xl sm:text-6xl font-black text-slate-950 dark:text-white tracking-tight mb-4">
              AI Recipe Generator
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-lg max-w-2xl mx-auto mb-8 font-medium">
              Turn your ingredients into professional gourmet recipes instantly.
            </p>

            <nav className="flex justify-center" role="tablist">
                <div className="bg-white/80 dark:bg-slate-800/80 p-1 rounded-2xl flex gap-1 shadow-lg border border-slate-200 dark:border-slate-700">
                    <button 
                        onClick={() => setViewMode('generate')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                            viewMode === 'generate' 
                            ? 'bg-slate-950 text-white dark:bg-slate-100 dark:text-slate-900' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                    >
                        <SparklesIcon className="w-4 h-4" />
                        Generator
                    </button>
                    <button 
                        onClick={() => setViewMode('saved')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                            viewMode === 'saved' 
                            ? 'bg-slate-950 text-white dark:bg-slate-100 dark:text-slate-900' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                    >
                        <BookmarkIcon className="w-4 h-4" />
                        Cookbook
                        {savedRecipes.length > 0 && (
                            <span className="ml-1 text-[10px] bg-cyan-600 text-white px-2 py-0.5 rounded-full font-black">
                                {savedRecipes.length}
                            </span>
                        )}
                    </button>
                </div>
            </nav>
          </header>

          <main className="w-full max-w-3xl flex-grow flex flex-col gap-8">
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

                    <section className="w-full relative">
                      {isLoading && <Loader />}
                      {error && (
                        <div className="bg-red-50 border-2 border-red-200 text-red-900 dark:bg-red-950/30 dark:border-red-900/50 dark:text-red-100 px-6 py-4 rounded-3xl text-center shadow-lg animate-fade-in">
                          <span className="block font-black uppercase tracking-widest text-xs mb-1">Error</span>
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
