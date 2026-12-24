import type { Category, Difficulty, Theme } from "./types";

export const THEMES: Record<string, Theme> = {
  red: {
    id: "red",
    hex: "#ff0000",
    bg: "bg-[#050101]",
    accent: "bg-red-600",
    text: "text-red-500",
    border: "border-red-600/20",
    focus: "focus:border-red-600",
    gradient: "from-red-600 to-black",
    btn: "bg-red-600 hover:bg-red-500",
    glow: "shadow-red-600/20",
    titleGradient: "to-red-700",
    nebula: "rgba(255,0,0,0.12)",
  },
  blue: {
    id: "blue",
    hex: "#2563eb",
    bg: "bg-[#02040a]",
    accent: "bg-blue-600",
    text: "text-blue-400",
    border: "border-blue-500/20",
    focus: "focus:border-blue-500",
    gradient: "from-blue-600 to-indigo-900",
    btn: "bg-blue-600 hover:bg-blue-400",
    glow: "shadow-blue-500/20",
    titleGradient: "to-blue-700",
    nebula: "rgba(37,99,235,0.12)",
  },
  emerald: {
    id: "emerald",
    hex: "#10b981",
    bg: "bg-[#020504]",
    accent: "bg-emerald-600",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
    focus: "focus:border-emerald-500",
    gradient: "from-emerald-600 to-teal-900",
    btn: "bg-emerald-600 hover:bg-emerald-400",
    glow: "shadow-emerald-500/20",
    titleGradient: "to-emerald-600",
    nebula: "rgba(16,185,129,0.12)",
  },
  rose: {
    id: "rose",
    hex: "#e11d48",
    bg: "bg-[#050102]",
    accent: "bg-rose-600",
    text: "text-rose-400",
    border: "border-rose-500/20",
    focus: "focus:border-rose-500",
    gradient: "from-rose-600 to-red-900",
    btn: "bg-rose-600 hover:bg-rose-400",
    glow: "shadow-rose-500/20",
    titleGradient: "to-rose-600",
    nebula: "rgba(225,29,72,0.12)",
  },
  amber: {
    id: "amber",
    hex: "#f59e0b",
    bg: "bg-[#050402]",
    accent: "bg-amber-500",
    text: "text-amber-400",
    border: "border-amber-500/20",
    focus: "focus:border-amber-500",
    gradient: "from-amber-500 to-orange-900",
    btn: "bg-amber-500 hover:bg-amber-400",
    glow: "shadow-amber-500/20",
    titleGradient: "to-amber-600",
    nebula: "rgba(245,158,11,0.12)",
  },
  pink: {
    id: "pink",
    hex: "#db2777",
    bg: "bg-[#050204]",
    accent: "bg-pink-600",
    text: "text-pink-400",
    border: "border-pink-500/20",
    focus: "focus:border-pink-500",
    gradient: "from-pink-600 to-purple-900",
    btn: "bg-pink-600 hover:bg-pink-400",
    glow: "shadow-pink-500/20",
    titleGradient: "to-pink-600",
    nebula: "rgba(219,39,119,0.12)",
  },
};

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; color: string; points: number }
> = {
  EASY: {
    label: "EASY",
    color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    points: 10,
  },
  MEDIUM: {
    label: "MEDIUM",
    color: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    points: 25,
  },
  HARD: {
    label: "HARD",
    color: "text-orange-400 border-orange-400/30 bg-orange-400/10",
    points: 50,
  },
};

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; color: string }
> = {
  FITNESS: { label: "FITNESS", color: "text-green-400" },
  STUDY: { label: "STUDY", color: "text-blue-400" },
};

export const REACTIONS = ["❤", "🤣", "🙂", "❌", "✅", "🔥", "😍"];

export const RANK_THRESHOLDS = [
  { min: 0, rank: "RECRUIT", color: "text-slate-400" },
  { min: 50, rank: "AGENT", color: "text-blue-400" },
  { min: 150, rank: "OPERATOR", color: "text-emerald-400" },
  { min: 350, rank: "VETERAN", color: "text-amber-400" },
  { min: 700, rank: "ELITE", color: "text-orange-400" },
  { min: 1200, rank: "LEGEND", color: "text-purple-400" },
];
