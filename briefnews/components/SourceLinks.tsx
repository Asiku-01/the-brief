import React from 'react';
import { GroundingChunk } from '../types';
import { ExternalLink } from 'lucide-react';

interface SourceLinksProps {
  chunks: GroundingChunk[];
}

export const SourceLinks: React.FC<SourceLinksProps> = ({ chunks }) => {
  // Filter out chunks that don't have web data
  const validChunks = chunks.filter(c => c.web?.uri && c.web?.title);

  if (validChunks.length === 0) return null;

  return (
    <div className="mt-12 border-t border-gray-200 pt-8">
      <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
        <ExternalLink size={14} className="mr-2" />
        Verified Sources & Further Reading
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {validChunks.map((chunk, idx) => (
          <a
            key={idx}
            href={chunk.web!.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
          >
            <span className="text-sm font-medium text-news-accent group-hover:underline truncate">
              {chunk.web!.title}
            </span>
            <span className="text-xs text-gray-400 truncate mt-1">
              {new URL(chunk.web!.uri).hostname.replace('www.', '')}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};
