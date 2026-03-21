// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  dietaryPreferences: string[];
  allergies: string[];
  favoriteRecipes: string[];
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: Ingredient[];
  steps: CookingStep[];
  cookingTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  nutritionalInfo?: NutritionalInfo;
  imageUrl?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  unit?: string;
}

export interface CookingStep {
  stepNumber: number;
  instruction: string;
  duration?: number; // in seconds
  targetTemperature?: number; // for IoT integration
}

export interface CookingSession {
  id: string;
  recipeId: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  currentStep: number;
  isCompleted: boolean;
  temperatureReadings: TemperatureReading[];
}

export interface TemperatureReading {
  timestamp: Date;
  temperature: number;
  isSafe: boolean;
}

export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}