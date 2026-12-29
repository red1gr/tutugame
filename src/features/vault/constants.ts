import type { Category, Difficulty, Theme } from "./types";

export const THEMES: Record<string, Theme> = {
  red: { id: "red", hex: "#c8102e" },
  blue: { id: "blue", hex: "#1d4ed8" },
  emerald: { id: "emerald", hex: "#047857" },
  rose: { id: "rose", hex: "#be185d" },
  amber: { id: "amber", hex: "#a14a06" },
  pink: { id: "pink", hex: "#86198f" },
};

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; points: number }
> = {
  EASY: { label: "Easy", points: 10 },
  MEDIUM: { label: "Medium", points: 25 },
  HARD: { label: "Hard", points: 50 },
};

export const CATEGORY_CONFIG: Record<Category, { label: string }> = {
  FITNESS: { label: "Fitness" },
  STUDY: { label: "Study" },
};

export const REACTIONS = ["❤", "🤣", "🙂", "❌", "✅", "🔥", "😍"];

export const RANK_THRESHOLDS = [
  { min: 0, rank: "RECRUIT" },
  { min: 50, rank: "AGENT" },
  { min: 150, rank: "OPERATOR" },
  { min: 350, rank: "VETERAN" },
  { min: 700, rank: "ELITE" },
  { min: 1200, rank: "LEGEND" },
];
