import React, { useEffect, useState } from 'react';
import { Category, NewsResponse } from '../types';
import { fetchNewsForCategory } from '../services/gemini';
import { NewsCard } from './NewsCard';
import { SourceLinks } from './SourceLinks';
import { NewsTicker } from './NewsTicker';
import { AdBanner } from './AdBanner';
import { AlertCircle } from 'lucide-react';

interface NewsFeedProps {
  category: Category;
}

// Skeleton loader
const NewsCardSkeleton = () => (
  <div className="flex flex-col bg-white border border-gray-100 h-full">
    {/* Image Placeholder */}
    <div className="h-48 w-full bg-gray-200 border-b border-gray-100"></div>
    
    <div className="p-6 flex flex-col flex-1">
      <div className="flex justify-between mb-4">
        <div className="h-2 w-16 bg-gray-200"></div>
        <div className="h-2 w-12 bg-gray-200"></div>
      </div>
      
      <div className="space-y-3 mb-6">
        <div className="h-6 bg-gray-200 w-full"></div>
        <div className="h-6 bg-gray-200 w-3/4"></div>
        <div className="h-6 bg-gray-200 w-1/2"></div>
      </div>
      
      <div className="border-l-2 border-gray-100 pl-4 space-y-2 mb-6 flex-1">
        <div className="h-3 bg-gray-100 w-full"></div>
        <div className="h-3 bg-gray-100 w-full"></div>
        <div className="h-3 bg-gray-100 w-5/6"></div>
      </div>
      
      <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
        <div className="h-3 w-20 bg-gray-200"></div>
        <div className="h-4 w-4 bg-gray-200"></div>
      </div>
    </div>
  </div>
);

export const NewsFeed: React.FC<NewsFeedProps> = ({ category }) => {
  const [data, setData] = useState<NewsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchNewsForCategory(category);
      setData(result);
    } catch (err) {
      setError("Unable to fetch the latest news. Please check your connection or try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  return (
    <div>
      {/* Marquee Section */}
      {data && data.parsedItems.length > 0 && (
        <NewsTicker items={data.parsedItems} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
        {loading ? (
          <div className="animate-pulse">
            <div className="mb-12 border-b border-gray-100 pb-6">
              <div className="h-10 bg-gray-200 w-64 mb-4"></div>
              <div className="h-4 bg-gray-100 w-96"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <NewsCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
            <AlertCircle className="w-10 h-10 text-gray-300 mb-4" />
            <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">Unable to load briefing</h3>
            <p className="text-gray-500 mb-6">{error}</p>
            <button 
              onClick={loadNews}
              className="px-6 py-3 bg-black text-white text-sm font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        ) : data ? (
          <div className="animate-in fade-in duration-700">
            <header className="mb-8 pb-6 border-b border-black flex flex-col md:flex-row md:items-end justify-between">
              <div>
                <span className="block text-xs font-bold uppercase tracking-[0.3em] text-news-accent mb-2">
                  Global Briefing
                </span>
                <h2 className="text-4xl md:text-5xl font-serif font-black text-gray-900 tracking-tight">
                  {category}
                </h2>
              </div>
              <div className="mt-4 md:mt-0 text-right hidden md:block">
                <p className="text-sm font-medium text-gray-500">
                  Last Verified Update: {data.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now'}
                </p>
              </div>
            </header>

            {/* Ad Section - Top */}
            <AdBanner slotId="TOP_SLOT_ID" className="mb-12" />

            {data.parsedItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {data.parsedItems.map((item, index) => (
                  <NewsCard key={index} item={item} />
                ))}
              </div>
            ) : (
              <div className="p-12 border border-gray-200 bg-gray-50 text-center">
                <p className="text-xl font-serif text-gray-600 leading-relaxed max-w-2xl mx-auto">
                  {data.rawText}
                </p>
              </div>
            )}

            <SourceLinks chunks={data.groundingChunks} />
            
            {/* Ad Section - Bottom */}
            <AdBanner slotId="BOTTOM_SLOT_ID" className="mt-12" />
          </div>
        ) : null}
      </div>
    </div>
  );
};