import { Category } from './types';
import { Globe, TrendingUp, Cpu, FlaskConical, Activity, Trophy, Film, Newspaper } from 'lucide-react';

export const CATEGORIES = Object.values(Category);

export const CATEGORY_ICONS: Record<Category, any> = {
  [Category.TOP_STORIES]: Newspaper,
  [Category.WORLD]: Globe,
  [Category.BUSINESS]: TrendingUp,
  [Category.TECH]: Cpu,
  [Category.SCIENCE]: FlaskConical,
  [Category.HEALTH]: Activity,
  [Category.SPORTS]: Trophy,
  [Category.ENTERTAINMENT]: Film,
};

export const GEMINI_MODEL = 'gemini-2.5-flash';
