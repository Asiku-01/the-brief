export enum Category {
  TOP_STORIES = 'Top Stories',
  WORLD = 'World',
  BUSINESS = 'Business',
  TECH = 'Technology',
  SCIENCE = 'Science',
  HEALTH = 'Health',
  SPORTS = 'Sports',
  ENTERTAINMENT = 'Entertainment',
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ParsedNewsItem {
  headline: string;
  source: string;
  summary: string;
  timeAgo: string;
  url?: string;
  imageUrl?: string;
}

export interface NewsResponse {
  rawText: string;
  parsedItems: ParsedNewsItem[];
  groundingChunks: GroundingChunk[];
  fetchedAt: number;
}