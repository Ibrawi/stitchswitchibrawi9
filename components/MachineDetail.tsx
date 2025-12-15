
import React, { useState, useEffect } from 'react';
import { EmbroideryMachine, GeneratedRichContent, GeneratedContentMetadata } from '../types';
import SEOHead from './SEOHead';
import { ArrowLeft, Settings, CheckCircle2, Loader2 } from 'lucide-react';
import { formats } from '../data/formats';
import { generatedContent } from '../data/generatedContent';

interface MachineDetailProps {
  machine: EmbroideryMachine;
  onNavigate: (view: string, param?: string) => void;
}

const MachineDetail: React.FC<MachineDetailProps> = ({ machine, onNavigate }) => {
  const [richContent, setRichContent] = useState<GeneratedRichContent | null>(null);
  const [loading, setLoading] = useState(true);

  const supportedFormatsData = formats.filter(f => machine.supportedFormats.includes(f.slug));
  const machineSlug = `machine-${machine.brand.toLowerCase().replace(/\s+/g, '-')}`;
  // Type assertion needed until generatedContent.ts is regenerated
  const metadata = (generatedContent as Record<string, GeneratedContentMetadata>)[machineSlug];

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    
    if (metadata) {
      fetch(`/content/${machineSlug}.json`)
        .then(res => {
          if (!res.ok) throw new Error("No content");
          return res.json();
        })
        .then(data => {
          if (isMounted) setRichContent(data);
        })
        .catch(() => {
          console.warn("No rich content found for machine", machineSlug);
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => { isMounted = false; };
  }, [machineSlug, metadata]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SEOHead 
        title={metadata?.title || `${machine.brand} Embroidery Files: Format Guide`}
        description={metadata?.metaDesc || machine.description}
        canonicalUrl={`https://stitchconverters.netlify.app/machine/${machine.brand.toLowerCase().replace(/\s+/g, '-')}`}
      />

      <button 
        onClick={() => onNavigate('machines')}
        className="flex items-center text-sm text-slate-500 hover:text-brand-600 mb-6 transition-colors"
      >
        <ArrowLeft size={16} className="mr-1" /> Back to Machines
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
        <div className="bg-slate-50 px-8 py-10 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-20 h-20 bg-accent-100 text-accent-600 rounded-2xl flex items-center justify-center shrink-0">
            <Settings size={40} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 mb-2">{metadata ? metadata.title : machine.brand}</h1>
            <p className="text-lg text-slate-600 max-w-2xl">
              {machine.description}
            </p>
          </div>
        </div>
        
        <div className="p-8">
           <h2 className="text-lg font-bold text-slate-900 mb-6">File Compatibility</h2>
           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
             {supportedFormatsData.map(f => (
               <div key={f.slug} className="border border-slate-200 rounded-xl p-4 flex items-start gap-3 hover:border-brand-200 transition-colors">
                 <CheckCircle2 className={`w-5 h-5 mt-0.5 ${f.slug === machine.primaryFormat ? 'text-brand-600' : 'text-slate-400'}`} />
                 <div>
                   <h3 className="font-bold text-slate-900">
                     {f.name}
                     {f.slug === machine.primaryFormat && (
                       <span className="ml-2 text-[10px] uppercase tracking-wider bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">Primary</span>
                     )}
                   </h3>
                   <span className="text-xs font-mono text-slate-500">{f.extensions[0]}</span>
                 </div>
               </div>
             ))}
           </div>

           {/* Content Injection */}
           {loading ? (
             <div className="flex justify-center py-10">
               <Loader2 className="w-8 h-8 text-slate-300 animate-spin" />
             </div>
           ) : richContent ? (
             <div 
               className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-bold prose-a:text-brand-600"
               dangerouslySetInnerHTML={{ __html: richContent.contentHtml }} 
             />
           ) : (
             <div className="prose prose-slate max-w-none">
               <h3 className="text-lg font-bold text-slate-900 mb-2">About {machine.brand}</h3>
               <p>{machine.history}</p>
               <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mt-4">
                 <p className="text-amber-800 font-bold text-sm">Technical Note:</p>
                 <p className="text-amber-700 text-sm">{machine.quirks}</p>
               </div>
             </div>
           )}
        </div>
      </div>
      
      {/* Call to Action for this machine */}
      <div className="bg-gradient-to-r from-brand-600 to-accent-600 rounded-2xl p-8 md:p-12 text-center text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Need files for your {machine.brand}?</h2>
        <p className="text-brand-100 mb-8 max-w-2xl mx-auto">
          Use our free converter to transform any embroidery design into the {machine.primaryFormat.toUpperCase()} format optimized for your machine.
        </p>
        <button 
          onClick={() => onNavigate('home')}
          className="bg-white text-brand-600 px-8 py-3 rounded-xl font-bold hover:bg-brand-50 transition-colors shadow-lg"
        >
          Go to Converter
        </button>
      </div>

    </div>
  );
};

export default MachineDetail;
