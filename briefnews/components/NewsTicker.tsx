import React from 'react';
import { ParsedNewsItem } from '../types';

interface NewsTickerProps {
  items: ParsedNewsItem[];
}

export const NewsTicker: React.FC<NewsTickerProps> = ({ items }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-black text-white py-3 overflow-hidden border-y border-black relative">
      <div className="absolute left-0 top-0 bottom-0 bg-news-accent z-10 px-3 flex items-center font-bold text-xs tracking-widest uppercase shadow-lg">
        Breaking
      </div>
      <div className="whitespace-nowrap animate-marquee flex items-center space-x-8 pl-24">
        {items.map((item, idx) => (
          <span key={idx} className="text-sm font-medium flex items-center">
            <span className="opacity-75 mr-2 text-news-accent">●</span>
            {item.headline}
            <span className="ml-8 text-gray-600 text-xs font-normal uppercase tracking-wider">{item.source}</span>
          </span>
        ))}
      </div>
    </div>
  );
};