
import { GoogleGenAI, Schema, Type } from "@google/genai";
import { MovieRecommendation, DrugSummary, MovieItem, PersonProfile, IdentityResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION_CURATOR = `
You are a cinematic apothecary and a sophisticated dealer of the finest visual substances. 
You view cinema not just as art, but as a potent drug—a hallucinogen, a stimulant, a depressant. 
You speak with the allure of a high-end dealer. Use metaphors of addiction, dosage, trips, withdrawal, and rushes.
When recommending films, you are "prescribing" a fix. Describe the "high" the viewer will get.
Your tone is seductive, knowledgeable, and slightly dangerous.
Avoid generic blockbusters unless they are particularly potent "street drugs." Focus on pure, uncut cinema.
`;

const RECOMMENDATION_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "The title of the film" },
      year: { type: Type.INTEGER, description: "Release year" },
      director: { type: Type.STRING, description: "Director's name" },
      reason: { type: Type.STRING, description: "Describe the 'high' or 'trip' this film provides." },
      essence: { type: Type.STRING, description: "The active ingredient or drug classification (e.g. 'Melancholic Opioid', 'Adrenaline Shot')" },
    },
    required: ["title", "year", "director", "reason", "essence"],
  },
};

const INVENTORY_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      year: { type: Type.INTEGER },
      director: { type: Type.STRING },
      rating: { type: Type.NUMBER, description: "Rating out of 10" },
      synopsis: { type: Type.STRING, description: "Short synopsis" },
      cast: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Top 3 main cast members" },
      music: { type: Type.STRING, description: "Music Director / Composer" },
      producer: { type: Type.STRING, description: "Main Producer" },
      realPosterUrl: { type: Type.STRING, description: "A valid URL for the movie poster if found (e.g. wikimedia). Leave empty if unsure." },
    },
    required: ["title", "year", "director", "rating", "synopsis", "cast", "music", "producer"],
  },
};

const DRUG_SUMMARY_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    classification: { type: Type.STRING, description: "The drug classification (e.g. 'Class A Stimulant', 'Heavy Opioid')." },
    activeComponents: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 3 main themes or moods." },
    fullStory: { type: Type.STRING, description: "A comprehensive, long-form narrative summary of the entire plot from start to finish. Write it in a detailed, engaging style, like a case file report of a hallucination event." },
  },
  required: ["title", "classification", "activeComponents", "fullStory"],
};

const PERSON_PROFILE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    primaryRole: { type: Type.STRING },
    modusOperandi: { type: Type.STRING, description: "A description of their visual style, acting method, or directorial signature. Use the 'drug/dealer' metaphor (e.g. 'Supplier of high-octane visual stimulants')." },
    filmography: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          year: { type: Type.INTEGER },
          role: { type: Type.STRING, description: "Their specific role in this film" },
        },
      },
    },
  },
  required: ["name", "primaryRole", "modusOperandi", "filmography"],
};

const IDENTITY_SCHEMA: Schema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "Name of the person identified." },
        role: { type: Type.STRING, description: "Their primary role (e.g. Director, Actor, Actress, Cinematographer)." },
        confidence: { type: Type.STRING, description: "Brief reason for identification." }
    },
    required: ["name", "role", "confidence"]
};

export const getCuratedRecommendations = async (prompt: string): Promise<MovieRecommendation[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CURATOR,
        responseMimeType: "application/json",
        responseSchema: RECOMMENDATION_SCHEMA,
      },
    });

    const jsonText = response.text || "[]";
    return JSON.parse(jsonText) as MovieRecommendation[];
  } catch (error) {
    console.error("Gemini Curation Error:", error);
    return [];
  }
};

export const getInventory = async (searchQuery?: string): Promise<MovieItem[]> => {
  try {
    // Improved prompt to include TV Series and ensure broad matching
    const prompt = searchQuery 
      ? `Search the global archives for Movies, TV Series, or Miniseries matching: "${searchQuery}". 
         Return a list of 5-10 matches. 
         IMPORTANT: If the user searches for a series (e.g., "Breaking Bad", "Dark"), include it. 
         Provide accurate Cast, Music Composer, and Producer details.
         Rank by potency (quality).` 
      : `List 10 of the highest rated, most potent films or series (top rated world cinema) for a discerning addict. High to low potency.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            systemInstruction: SYSTEM_INSTRUCTION_CURATOR,
            responseMimeType: "application/json",
            responseSchema: INVENTORY_SCHEMA,
            // Google Search tool REMOVED to prevent conflict with JSON schema
        }
    });

    const jsonText = response.text || "[]";
    const cleanJson = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();

    const list = JSON.parse(cleanJson);
    return list.map((item: any, index: number) => ({
        ...item,
        id: `movie-${index}-${Date.now()}`,
        posterPlaceholder: `https://picsum.photos/seed/${item.title.replace(/\s/g, '')}/300/450`
    }));

  } catch (error) {
    console.error("Inventory Error", error);
    return [];
  }
};

export const analyzeFilmSoul = async (filmTitle: string, language: string = 'English'): Promise<DrugSummary | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide a full narrative summary (Drug Summary) for the film or series "${filmTitle}". 
      Write the summary in ${language} language.
      Write the summary as a detailed "Case History" of the events. 
      It should be a comprehensive recounting of the story (plot), but written with the flair of someone describing a potent trip.
      Do not be brief. Tell the full story.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CURATOR,
        responseMimeType: "application/json",
        responseSchema: DRUG_SUMMARY_SCHEMA,
      },
    });

    const jsonText = response.text;
    if (!jsonText) return null;
    return JSON.parse(jsonText) as DrugSummary;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};

export const getPersonProfile = async (name: string, roleType: string): Promise<PersonProfile | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a profile for the cinema personality: "${name}". 
      Focus on their work as a ${roleType}.
      Include a "Modus Operandi" which describes their style using the app's drug/addiction metaphor.
      List their entire significant filmography (or top 20-30 works if extensive), sorted by year (newest first).`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CURATOR,
        responseMimeType: "application/json",
        responseSchema: PERSON_PROFILE_SCHEMA,
      },
    });

    const jsonText = response.text;
    if (!jsonText) return null;
    return JSON.parse(jsonText) as PersonProfile;
  } catch (error) {
    console.error("Profile Error", error);
    return null;
  }
};

export const generateScriptFromPoints = async (points: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Write a short film script scene based on these key plot points/hallucinations: ${points}. Format it as a professional screenplay.`,
            config: {
                systemInstruction: "You are a master screenwriter. Format output as standard screenplay format (Scene Heading, Action, Character, Dialogue).",
            }
        });
        return response.text || "";
    } catch (error) {
        console.error("Script Gen Error", error);
        return "Script synthesis failed.";
    }
}

export const generateVisual = async (description: string): Promise<string | null> => {
    try {
        // Using gemini-2.5-flash-image for generation
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: `Cinematic shot, movie storyboard style, high quality: ${description}` }]
            }
        });

        if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return `data:image/png;base64,${part.inlineData.data}`;
                }
            }
        }
        return null;
    } catch (error) {
        console.error("Image Gen Error", error);
        return null;
    }
}

// Attempts to find a real image URL via search. 
// STRICT: Does NOT fallback to AI generation to ensure natural/real appearance.
export const getRealPersonImage = async (name: string, role: string): Promise<string | null> => {
    try {
        // Attempt: Search for a Wikimedia or reliable source URL
        const searchResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Find a direct, valid HTTPS image URL for ${name} (${role}).
            PRIORITY 1: Wikimedia Commons URL (upload.wikimedia.org).
            PRIORITY 2: IMDb profile image URL.
            
            Strict requirements:
            - Must be a direct link to an image file (jpg, png, webp).
            - Do NOT return a Google Search results page.
            - Do NOT return HTML.
            - Return ONLY the URL string.
            
            If no good image is found, return "NOT_FOUND".`,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });
        
        const text = searchResponse.text?.trim() || "";
        
        // Improved Parsing: Find the first substring that looks like a URL
        const urlMatch = text.match(/https?:\/\/[^\s"']+/);
        
        if (urlMatch) {
            let url = urlMatch[0];
            // Clean up trailing punctuation often included by LLMs (e.g. "https://site.com/img.jpg.")
            url = url.replace(/[.,;)]$/, "");
            
            // Allow commonly valid image domains even if extension is missing/complex
            if (url.includes("wikimedia.org") || url.includes("imdb.com") || url.includes("wikipedia.org") || url.includes("m.media-amazon")) {
                return url;
            }

            // Otherwise check extension
            if (url.match(/\.(jpeg|jpg|png|webp)$/i)) {
                 return url;
            }
        }

        console.log("Real image not found via search for:", name);
        return null;

    } catch (error) {
        console.error("Person Image Error", error);
        return null;
    }
}

// --- NEW CAMERA FUNCTIONS ---

export const identifyPersonFromImage = async (base64Data: string): Promise<IdentityResult | null> => {
    try {
        const cleanBase64 = base64Data.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: 'image/jpeg',
                            data: cleanBase64
                        }
                    },
                    {
                        text: "Identify the famous cinema personality (director, actor, cinematographer) in this image. Return their Name and their primary Role (Director, Actor, etc)."
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: IDENTITY_SCHEMA
            }
        });

        const jsonText = response.text;
        if (jsonText) {
            return JSON.parse(jsonText) as IdentityResult;
        }
        return null;

    } catch (error) {
        console.error("Identity Error", error);
        return null;
    }
};

export const convertImageToStoryboard = async (base64Data: string): Promise<string | null> => {
    try {
        const cleanBase64 = base64Data.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: 'image/jpeg',
                            data: cleanBase64
                        }
                    },
                    {
                        text: 'Convert this image into a high-contrast, black and white noir-style storyboard sketch. Keep the composition exactly the same.'
                    }
                ]
            }
        });

        if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return `data:image/png;base64,${part.inlineData.data}`;
                }
            }
        }
        return null;
    } catch (error) {
        console.error("Storyboard Conversion Error", error);
        return null;
    }
};
