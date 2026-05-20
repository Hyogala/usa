export type Theme = 'warm' | 'sky' | 'forest' | 'lavender' | 'dark';

export interface PoopRecord {
  id: string;
  userId: string;
  timestamp: Date;
  count: number;
  imageUrl?: string;
  note?: string;
  createdAt: Date;
}

export interface FeedRecord {
  id: string;
  userId: string;
  timestamp: Date;
  amount: number;
  unit: 'g' | 'ml' | 'handful';
  feedType: string;
  note?: string;
  createdAt: Date;
}

export interface SupplyRecord {
  id: string;
  userId: string;
  purchaseDate: Date;
  itemName: string;
  category: string;
  price?: number;
  quantity?: number;
  unit?: string;
  note?: string;
  imageUrl?: string;
  createdAt: Date;
}

export interface RabbitPhoto {
  id: string;
  userId: string;
  timestamp: Date;
  imageUrl: string;
  thumbnailUrl?: string;
  expression?: string;
  expressionDetail?: string;
  isBestShot: boolean;
  note?: string;
  createdAt: Date;
}

export interface AppSettings {
  theme: Theme;
  rabbitName: string;
  rabbitBreed: string;
  rabbitBirthdate?: string;
  defaultFeedAmount: number;
  defaultFeedUnit: 'g' | 'ml' | 'handful';
  defaultFeedType: string;
  notifyFeedInterval: number;
  openaiApiKey: string;
  timelapseFps: number;
  timelapseQuality: 'low' | 'medium' | 'high';
  bestShotAutoSelect: boolean;
}

export const defaultSettings: AppSettings = {
  theme: 'warm',
  rabbitName: '',
  rabbitBreed: '',
  defaultFeedAmount: 30,
  defaultFeedUnit: 'g',
  defaultFeedType: 'ペレット',
  notifyFeedInterval: 12,
  openaiApiKey: '',
  timelapseFps: 3,
  timelapseQuality: 'medium',
  bestShotAutoSelect: false,
};
