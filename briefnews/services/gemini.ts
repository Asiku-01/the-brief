import { GoogleGenAI } from "@google/genai";
import { Category, NewsResponse, ParsedNewsItem } from "../types";
import { GEMINI_MODEL } from "../constants";

// Bumped to v3 to invalidate old/potentially unverified news
const CACHE_PREFIX = 'gemini_news_v3_'; 
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Request Deduplication Map
const pendingRequests: Record<string, Promise<NewsResponse>> = {};

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

const parseNewsResponse = (text: string): ParsedNewsItem[] => {
  const items: ParsedNewsItem[] = [];
  const rawSegments = text.split('|||').map(s => s.trim()).filter(s => s.length > 10);

  for (const segment of rawSegments) {
    const headline = segment.match(/HEADLINE:\s*(.+)/i)?.[1]?.trim();
    const source = segment.match(/SOURCE:\s*(.+)/i)?.[1]?.trim();
    const timeAgo = segment.match(/TIME:\s*(.+)/i)?.[1]?.trim();
    const summary = segment.match(/SUMMARY:\s*(.+)/i)?.[1]?.trim();
    const link = segment.match(/LINK:\s*(.+)/i)?.[1]?.trim();
    const image = segment.match(/IMAGE:\s*(.+)/i)?.[1]?.trim();

    // Strict check: We need headline, source, and summary.
    if (headline && summary && source) {
      // Filter out "N/A" or "Search" strings if the model fails to find a link.
      const validLink = (link && !link.toLowerCase().includes('n/a') && !link.toLowerCase().includes('search')) ? link : undefined;
      
      // Filter out "N/A" for images
      const validImage = (image && !image.toLowerCase().includes('n/a') && image.startsWith('http')) ? image : undefined;

      items.push({
        headline,
        source,
        timeAgo: timeAgo || 'Recent',
        summary,
        url: validLink,
        imageUrl: validImage
      });
    }
  }
  return items;
};

export const fetchNewsForCategory = async (category: Category): Promise<NewsResponse> => {
  const cacheKey = `${CACHE_PREFIX}${category}`;
  
  // 1. Check Cache (Sync)
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      const parsedCache = JSON.parse(cached);
      const { timestamp, data } = parsedCache;
      const now = Date.now();
      
      if (now - timestamp < CACHE_DURATION) {
        return { ...data, fetchedAt: data.fetchedAt || timestamp };
      }
    } catch (e) {
      console.warn("Failed to parse cache", e);
      localStorage.removeItem(cacheKey);
    }
  }

  // 2. Check In-Flight Requests (Deduplication)
  // If a request for this category is already happening (e.g. from hover prefetch), return that promise.
  if (pendingRequests[category]) {
    return pendingRequests[category];
  }

  // 3. Start New Fetch
  const fetchPromise = (async () => {
    const ai = getClient();

    // Dynamic Trusted Source List based on Category
    let reliableSources = "major global wire services (Reuters, AP, AFP, Bloomberg) and premium international outlets (BBC, NYT, FT, Al Jazeera, Washington Post)";
    
    switch (category) {
        case Category.TECH:
            reliableSources += ", plus reputable tech journalism (The Verge, TechCrunch, Wired, Ars Technica, VentureBeat).";
            break;
        case Category.SPORTS:
            reliableSources += ", plus major sports networks (ESPN, Sky Sports, BBC Sport, The Athletic).";
            break;
        case Category.SCIENCE:
        case Category.HEALTH:
            reliableSources += ", plus peer-reviewed journals and major health orgs (Nature, Science, NIH, WHO, New Scientist).";
            break;
        case Category.ENTERTAINMENT:
            reliableSources += ", plus reputable industry trades (Variety, The Hollywood Reporter, Deadline, Billboard). NO TABLOIDS.";
            break;
        case Category.BUSINESS:
            reliableSources += ", plus WSJ, CNBC, Forbes, Fortune, The Economist.";
            break;
        default:
            reliableSources += ".";
    }

    const prompt = `
      You are a rigorous Senior Editor for a premium global news wire. 
      Curate the top 5 verified stories for the category: "${category}".

      STRICT FILTERING PROTOCOL:
      1. **LEGITIMACY IS PARAMOUNT**: VALIDATE every story via Google Search. 
         - ONLY use: ${reliableSources}
         - STRICTLY EXCLUDE: Rumors, unverified social media hype, and tabloids.
      2. **RECENCY**: Focus on the last 24 hours.
      3. **VERIFICATION**: If you cannot find a direct link from a trusted source listed above, DO NOT INCLUDE THE STORY.

      OUTPUT FORMAT:
      For each verified story, strictly use this block format separated by "|||":

      |||
      HEADLINE: [Neutral, professional headline]
      SOURCE: [The specific reputable outlet verified]
      TIME: [e.g. "3 hours ago"]
      SUMMARY: [Objective facts only. 2 sentences max.]
      LINK: [The direct URL to the article found in search. MUST BE A VALID URL.]
      IMAGE: [A direct URL to the article's main image (jpg/png) from the search results. If not available, write "N/A"]
      |||
    `;

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          // REMOVED thinkingConfig to increase speed. The task is retrieval, not complex reasoning.
        },
      });

      const rawText = response.text || "";
      const parsedItems = parseNewsResponse(rawText);
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      const newsResponse: NewsResponse = {
        rawText,
        parsedItems,
        groundingChunks,
        fetchedAt: Date.now(),
      };

      // Save to Cache (only if we found items)
      if (parsedItems.length > 0) {
        localStorage.setItem(cacheKey, JSON.stringify({
          timestamp: Date.now(),
          data: newsResponse
        }));
      }

      return newsResponse;

    } catch (error) {
      console.error("Gemini Fetch Error:", error);
      throw error;
    } finally {
      // Clean up pending request
      delete pendingRequests[category];
    }
  })();

  pendingRequests[category] = fetchPromise;
  return fetchPromise;
};