
export enum ViewState {
  HOME = 'HOME',
  STASH = 'STASH', // New: Movie Catalog
  CURATOR = 'CURATOR',
  ANALYSIS = 'ANALYSIS',
  FACTORY = 'FACTORY', // New: Production Tools
  DOSSIERS = 'DOSSIERS', // New: People/Filmography
  LENS = 'LENS', // New: Visual Scanner
}

export interface MovieRecommendation {
  title: string;
  year: number;
  director: string;
  reason: string;
  essence: string;
}

export interface MovieItem {
  id: string;
  title: string;
  year: number;
  director: string;
  rating: number; // 0-10
  synopsis: string;
  posterPlaceholder: string; // URL seed
  // New Fields
  cast: string[];
  music: string; // Composer
  producer: string;
  realPosterUrl?: string; // Attempted real URL
}

export interface Character {
  id: string;
  name: string;
  archetype: string;
  traits: string;
  visualUrl?: string; // Generated image
}

export interface StoryboardFrame {
  id: string;
  description: string;
  imageUrl?: string; // Generated image
}

export interface LocationItem {
  id: string;
  name: string;
  setting: string; // Int/Ext
  timeOfDay: string;
  description: string;
  visualUrl?: string;
}

export interface BudgetItem {
  id: string;
  description: string;
  category: string;
  cost: number;
}

export interface DrugSummary {
  title: string;
  classification: string; // e.g. "Class A Hallucinogen"
  activeComponents: string[]; // e.g. Themes
  fullStory: string; // The full narrative text
}

export interface ScriptDraft {
  id: string;
  title: string;
  points: string;
  content: string;
  lastModified: number;
}

export interface FilmographyEntry {
  title: string;
  year: number;
  role: string; // Specific role in that film
}

export interface PersonProfile {
  name: string;
  primaryRole: string;
  modusOperandi: string; // Style description
  filmography: FilmographyEntry[];
  imageUrl?: string; // Generated portrait
}

export interface IdentityResult {
    name: string;
    role: string; // e.g. "Director", "Actor", "Cinematographer"
    confidence: string;
}
