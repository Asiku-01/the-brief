import React, { useEffect } from 'react';

interface AdBannerProps {
  slotId?: string; // Optional specific slot ID, otherwise defaults
  format?: 'auto' | 'fluid' | 'rectangle';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ 
  slotId = "1234567890", // Replace with your default Ad Slot ID
  format = "auto",
  className 
}) => {

  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error("AdSense error:", err);
    }
  }, []);

  return (
    <div className={`w-full bg-gray-50 border-y border-gray-100 py-8 flex flex-col items-center justify-center my-8 ${className}`}>
      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Advertisement</span>
      
      {/* AdSense Container */}
      <div className="w-full max-w-[970px] min-h-[90px] flex justify-center overflow-hidden">
        <ins className="adsbygoogle"
             style={{ display: 'block', width: '100%' }}
             data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" // Replace with your Publisher ID
             data-ad-slot={slotId}
             data-ad-format={format}
             data-full-width-responsive="true">
        </ins>
      </div>
    </div>
  );
};