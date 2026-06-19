export interface SkincareItem {
  id: string;
  name: string;
  isChecked: boolean;
  isMorning: boolean; // true = morning, false = night
}

export interface GoalItem {
  id: string;
  text: string;
  isCompleted: boolean;
  createdAt: string;
}

export type MoodType = 'VIBING' | 'TIRED' | 'GRIND' | 'OVERWHELMED' | 'SLEEPY';

export interface MoodOption {
  type: MoodType;
  emoji: string;
  label: string;
   IndonesianLabel: string;
  color: string; // Tailwind text color class, e.g. text-pink-400
  bg: string; // Tailwind background base, e.g. bg-pink-500/10
  accent: string; // Tailwind border or shadow gradient color
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  mood: MoodType;
  goal: string;
}
