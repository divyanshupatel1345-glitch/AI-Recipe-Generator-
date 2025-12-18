
import { GoogleGenAI, Type } from "@google/genai";
import type { Recipe, LanguageCode } from '../types.ts';

// Initialize AI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    recipeName: {
      type: Type.STRING,
      description: "A professional, enticing name for the dish.",
    },
    description: {
      type: Type.STRING,
      description: "A mouth-watering description highlighting flavors and textures.",
    },
    prepTime: {
        type: Type.STRING,
        description: "Exact prep time (e.g., '12 mins')."
    },
    cookTime: {
        type: Type.STRING,
        description: "Exact cook time (e.g., '25 mins')."
    },
    nutritionalInfo: {
        type: Type.OBJECT,
        description: "Nutritional profile per serving.",
        properties: {
            calories: { type: Type.STRING, description: "e.g. '420 kcal'" },
            protein: { type: Type.STRING, description: "e.g. '28g'" },
            carbs: { type: Type.STRING, description: "e.g. '35g'" },
            fats: { type: Type.STRING, description: "e.g. '18g'" },
        },
        required: ["calories", "protein", "carbs", "fats"]
    },
    ingredients: {
      type: Type.ARRAY,
      description: "List of ingredients with exact measurements and prep details (e.g., '2 cloves garlic, finely julienned').",
      items: {
        type: Type.STRING,
      },
    },
    instructions: {
      type: Type.ARRAY,
      description: "EXTREME DETAIL REQUIRED. Each step should include heat level, sensory cues (smell, color, sound), and precise technique. Mention 'until golden brown', 'until fragrant', 'simmer for exactly X minutes' etc. Do not skip any minor steps.",
      items: {
        type: Type.STRING,
      },
    },
    proTips: {
      type: Type.ARRAY,
      description: "3-4 secret chef tips for elevating the dish even further, including plating advice.",
      items: {
        type: Type.STRING,
      },
    }
  },
  required: ["recipeName", "description", "prepTime", "cookTime", "nutritionalInfo", "ingredients", "instructions", "proTips"],
};

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
    en: "English", es: "Spanish", fr: "French", de: "German", it: "Italian",
    jp: "Japanese", pt: "Portuguese", hi: "Hindi", bn: "Bengali", ta: "Tamil",
    te: "Telugu", zh: "Chinese (Simplified)", ru: "Russian", ar: "Arabic",
    ko: "Korean", id: "Indonesian", tr: "Turkish", vi: "Vietnamese", th: "Thai",
    nl: "Dutch", pl: "Polish", sv: "Swedish", el: "Greek", he: "Hebrew"
};

export async function generateRecipe(
    ingredients: string, 
    preferences: string[] = [], 
    cookingTime: string = 'Any',
    language: LanguageCode = 'en'
): Promise<Recipe> {
  const dietaryContext = preferences.length > 0 ? `Dietary: ${preferences.join(', ')}.` : '';
  const timeConstraint = cookingTime !== 'Any' ? `Time Limit: ${cookingTime}.` : '';
  const languageName = LANGUAGE_NAMES[language] || "English";

  const prompt = `
    Role: World-Class Michelin Star Chef.
    Task: Create an original gourmet recipe using: ${ingredients}.
    Language: ${languageName}.
    Guidelines:
    - ${dietaryContext}
    - ${timeConstraint}
    - INSTRUCTIONS MUST BE EXTREMELY DETAILED. Focus on nuances: exact pan heat, oil shimmering, vegetable crispness, and resting times.
    - Mention specific culinary techniques (e.g., deglazing, tempering, emulsifying).
    - Ensure every minor step is documented to guarantee a professional result.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        thinkingConfig: { thinkingBudget: 0 } // Flash speed, no budget for latency
      },
    });

    const jsonTextRaw = response.text;
    if (!jsonTextRaw) throw new Error("Chef is unavailable. Please try again.");

    let jsonText = jsonTextRaw.trim().replace(/^```json\s*/, '').replace(/\s*```$/, '');
    const parsedRecipe = JSON.parse(jsonText);
    
    return {
        ...parsedRecipe,
        id: Math.random().toString(36).substr(2, 9),
        language,
        createdAt: Date.now()
    };
  } catch (error: any) {
    console.error("Recipe Generation Error:", error);
    throw new Error("Failed to curate recipe. Check your ingredients and try again.");
  }
}

export async function generateRecipeVariation(originalRecipe: Recipe, variationType: string): Promise<Recipe> {
    const prompt = `Remix this into a ${variationType} variant. Maintain the extreme professional detail. Language: ${LANGUAGE_NAMES[originalRecipe.language]}. Original recipe: ${originalRecipe.recipeName}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: recipeSchema,
          thinkingConfig: { thinkingBudget: 0 }
        },
      });

      let jsonText = response.text.trim().replace(/^```json\s*/, '').replace(/\s*```$/, '');
      return {
          ...JSON.parse(jsonText),
          id: Math.random().toString(36).substr(2, 9),
          language: originalRecipe.language,
          createdAt: Date.now()
      };
    } catch (error: any) {
        throw new Error("Variation failed. Let's stick to the original!");
    }
}

export async function generateDishImage(recipeName: string, description: string): Promise<string | undefined> {
    try {
        const prompt = `Gourmet food photography: ${recipeName}. ${description}. Restaurant-quality plating, macro shot, 4k high resolution, cinematic soft lighting, steaming hot, vibrant fresh ingredients, neutral background.`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
            config: { imageConfig: { aspectRatio: "16:9" } },
        });

        // Thorough part checking for image data
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
              return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    } catch (error) {
        console.error("Image Service Error:", error);
        return undefined;
    }
    return undefined;
}
