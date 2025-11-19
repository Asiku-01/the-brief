import React, { useState, useCallback } from 'react';
import { Category } from './types';
import { CategoryTabs } from './components/CategoryTabs';
import { NewsFeed } from './components/NewsFeed';
import { fetchNewsForCategory } from './services/gemini';
import { format } from 'date-fns';

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category>(Category.TOP_STORIES);
  const today = format(new Date(), 'MMMM do, yyyy');

  // Prefetch handler: Starts fetching data when user hovers over a tab
  // The service layer deduplicates requests so this won't cause double API calls
  const handlePreload = useCallback((cat: Category) => {
    fetchNewsForCategory(cat).catch(err => {
      // Silently catch prefetch errors; regular fetch will handle UI errors
      console.debug(`Prefetch for ${cat} failed or was redundant`);
    });
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-news-green selection:text-white">
      {/* New Vision Header with Animated Tribute Background */}
      <header className="relative bg-news-ink overflow-hidden h-[400px] flex items-center justify-center">
        {/* Background Image with Ken Burns Effect */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBwgu1A5zgPSvfE839ODBodk9sqA-vn2P8Bw&s" 
            alt="Tribute Background" 
            className="w-full h-full object-cover opacity-60 animate-ken-burns"
          />
          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black/90" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col items-center text-center px-4">
          <h1 className="text-6xl md:text-8xl font-serif font-black tracking-tighter text-white mb-4 drop-shadow-2xl">
            The Brief.
          </h1>
          <div className="flex items-center space-x-4 text-sm font-medium text-white/90 uppercase tracking-widest mt-2 bg-black/30 px-6 py-2 rounded-full backdrop-blur-sm border border-white/10">
            <span>{today}</span>
            <span className="w-1 h-1 bg-news-accent rounded-full"></span>
            <span className="text-news-accent font-bold">Global Edition</span>
          </div>
          <p className="text-white/60 text-xs uppercase tracking-[0.3em] mt-6 font-medium">
            In Resilience & Truth
          </p>
        </div>
      </header>

      <CategoryTabs 
        activeCategory={activeCategory} 
        onSelect={setActiveCategory} 
        onPreload={handlePreload}
      />

      <main className="flex-1">
        <NewsFeed category={activeCategory} />
      </main>
      
      <footer className="border-t border-gray-100 py-12 mt-auto bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
           <p className="text-news-brown text-sm font-medium">
             &copy; {new Date().getFullYear()} The Brief. Powered by Gemini 2.5 Flash.
           </p>
        </div>
      </footer>
    </div>
  );
};

export default App;