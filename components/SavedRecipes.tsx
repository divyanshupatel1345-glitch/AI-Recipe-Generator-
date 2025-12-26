
import React, { useState } from 'react';
import type { Recipe } from '../types.ts';
import { RecipeCard } from './RecipeCard.tsx';
// Removed unused TagIcon import
import { BookmarkIcon, SearchIcon, XMarkIcon } from './icons.tsx';

interface SavedRecipesProps {
  recipes: Recipe[];
  onDelete: (id: string) => void;
  onToggleSave: (recipe: Recipe) => void;
  onRate: (recipe: Recipe, rating: number) => void;
  onCategoryChange: (recipe: Recipe, category: string) => void;
  onNoteChange: (recipe: Recipe, note: string) => void;
  onTipsChange: (recipe: Recipe, tips: string[]) => void;
}

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Quick Meal', 'Holiday', 'Beverage'];

const SavedRecipes: React.FC<SavedRecipesProps> = ({ recipes, onDelete, onToggleSave, onRate, onCategoryChange, onNoteChange, onTipsChange }) => {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (recipes.length === 0) {
    return (
      <div className="text-center p-12 sm:p-20 bg-white dark:bg-slate-800/30 rounded-[3rem] border-2 border-slate-200 dark:border-slate-700/50 border-dashed animate-fade-in shadow-sm">
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
          <BookmarkIcon className="w-10 h-10 sm:w-12 sm:h-12 text-slate-400 dark:text-slate-600" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white mb-4 uppercase tracking-tighter">Cookbook Empty</h2>
        <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
          When you generate a recipe you love, click the heart icon to save it here for later.
        </p>
      </div>
    );
  }

  const filteredRecipes = recipes.filter(r => {
    const matchesCategory = filter === 'All' || r.category === filter;
    const query = searchQuery.toLowerCase().trim();
    
    if (!query) return matchesCategory;

    const matchesSearch = 
        r.recipeName.toLowerCase().includes(query) ||
        r.ingredients.some(ing => ing.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex flex-col gap-8 mb-10 pb-10 border-b-2 border-slate-200 dark:border-slate-800">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
             <div className="flex items-center gap-4">
                 <BookmarkIcon className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-700 dark:text-cyan-400" />
                 <h2 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white uppercase tracking-tighter">Your Intelligence Hub <span className="text-cyan-700 dark:text-cyan-400">({recipes.length})</span></h2>
             </div>
             
             <div className="relative w-full sm:w-80 group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <SearchIcon className="h-5 w-5 text-slate-500 dark:text-slate-400 group-focus-within:text-cyan-600 transition-colors" />
                </div>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search your database..."
                    aria-label="Search saved recipes"
                    className="block w-full pl-12 pr-12 py-3.5 border-2 border-slate-200 dark:border-slate-700 rounded-2xl leading-5 bg-white dark:bg-slate-900/50 text-slate-950 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-600 text-base font-bold transition-all"
                />
                {searchQuery && (
                    <button
                        onClick={() => setSearchQuery('')}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                        aria-label="Clear search"
                        title="Clear search"
                    >
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                )}
             </div>
         </div>
         
         <div className="flex gap-3 overflow-x-auto pb-4 sm:pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Category Filters">
            {CATEGORIES.map(cat => (
                <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    role="tab"
                    aria-selected={filter === cat}
                    className={`whitespace-nowrap px-5 py-2.5 rounded-2xl text-xs font-black transition-all duration-300 border-2 uppercase tracking-widest ${
                        filter === cat
                        ? 'bg-slate-950 text-white border-slate-950 shadow-xl dark:bg-white dark:text-slate-950 dark:border-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                >
                    {cat}
                </button>
            ))}
         </div>
      </div>
      
      {filteredRecipes.length === 0 ? (
          <div className="text-center py-24 text-slate-500" role="status">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                 <SearchIcon className="w-10 h-10 opacity-40 text-slate-500" />
              </div>
              <p className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tighter">Null Search Results</p>
              <p className="text-base mt-2 text-slate-700 dark:text-slate-400 font-bold">Try adjusting your query parameters.</p>
          </div>
      ) : (
          <div className="grid grid-cols-1 gap-10 sm:gap-14">
            {filteredRecipes.map((recipe) => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe} 
                isSaved={true} 
                onToggleSave={onToggleSave}
                onDelete={onDelete}
                onRate={(rating) => onRate(recipe, rating)}
                onCategoryChange={(cat) => onCategoryChange(recipe, cat)}
                onNoteChange={(note) => onNoteChange(recipe, note)}
                onTipsChange={(tips) => onTipsChange(recipe, tips)}
              />
            ))}
          </div>
      )}
    </div>
  );
};

export default SavedRecipes;
