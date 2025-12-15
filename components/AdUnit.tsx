
import React, { useEffect, useRef } from 'react';

interface AdUnitProps {
  slotId: string;
  format?: 'auto' | 'fluid' | 'rectangle';
  className?: string;
  label?: string;
}

const AdUnit: React.FC<AdUnitProps> = ({ slotId, format = 'auto', className = '', label = 'Advertisement' }) => {
  const adRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    // Only execute in production and if window.adsbygoogle is available
    try {
      const adsbygoogle = (window as any).adsbygoogle || [];
      if (adRef.current && adRef.current.innerHTML === '') {
        adsbygoogle.push({});
      }
    } catch (e) {
      console.error('AdSense Error:', e);
    }
  }, []);

  // In development mode, show a placeholder
  // Safely check for env existence using optional chaining
  const isDev = (import.meta as any).env?.DEV ?? false;

  return (
    <div className={`my-8 flex flex-col items-center justify-center ${className}`}>
      <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mb-2">{label}</span>
      <div className="w-full bg-slate-50 border border-slate-100 rounded-lg overflow-hidden flex justify-center min-h-[100px]">
        {isDev ? (
          <div className="flex items-center justify-center w-full h-32 bg-slate-100 text-slate-400 text-sm font-mono border-2 border-dashed border-slate-300 m-2 rounded">
            [AdSense Slot: {slotId}]
          </div>
        ) : (
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" // REPLACE WITH YOUR PUBLISHER ID
            data-ad-slot={slotId}
            data-ad-format={format}
            data-full-width-responsive="true"
            ref={adRef}
          ></ins>
        )}
      </div>
    </div>
  );
};

export default AdUnit;
