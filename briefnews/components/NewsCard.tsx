import React, { useState } from 'react';
import { ParsedNewsItem } from '../types';
import { ArrowUpRight, BadgeCheck, ImageOff } from 'lucide-react';

interface NewsCardProps {
  item: ParsedNewsItem;
}

export const NewsCard: React.FC<NewsCardProps> = ({ item }) => {
  const [imgError, setImgError] = useState(false);

  // Fallback to Google Search if no specific URL was provided by the model
  const linkUrl = item.url || `https://news.google.com/search?q=${encodeURIComponent(item.headline + " " + item.source)}`;

  return (
    <a 
      href={linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col bg-white border border-gray-200 h-full hover:border-news-accent transition-colors duration-300 cursor-pointer"
    >
      {/* Image Section */}
      {item.imageUrl && !imgError ? (
        <div className="h-48 w-full overflow-hidden border-b border-gray-100 relative bg-gray-100">
          <img 
            src={item.imageUrl} 
            alt={item.headline}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        </div>
      ) : null}

      <div className="flex flex-col flex-1 p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-1.5 text-news-brown">
            {/* Verified Green Badge */}
            <BadgeCheck size={14} className="stroke-[2.5] text-news-green" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase">
              {item.source}
            </span>
          </div>
          <span className="text-[10px] text-news-brown/60 font-medium tracking-wider">
            {item.timeAgo}
          </span>
        </div>

        <h3 className="font-serif text-xl md:text-2xl font-bold text-news-ink mb-4 leading-tight group-hover:text-news-accent transition-colors">
          {item.headline}
        </h3>

        <p className="text-gray-600 text-sm leading-relaxed flex-1 font-sans border-l-2 border-gray-100 pl-4 mb-6 group-hover:border-news-green transition-colors">
          {item.summary}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100 group-hover:border-gray-200 transition-colors">
          <span className="text-xs font-semibold text-news-brown group-hover:text-news-accent">Read Full Story</span>
          <ArrowUpRight size={16} className="text-news-brown group-hover:text-news-accent transition-colors" />
        </div>
      </div>
    </a>
  );
};