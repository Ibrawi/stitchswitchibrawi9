
import React, { useState, useEffect } from 'react';
import { EmbroideryFormat, GeneratedRichContent, GeneratedContentMetadata } from '../types';
import SEOHead from './SEOHead';
import { ArrowLeft, Check, X, Database, Share2, Loader2 } from 'lucide-react';
import { allConversionRoutes } from '../utils/conversionGenerator';
import { generatedContent } from '../data/generatedContent';

interface FormatDetailProps {
  format: EmbroideryFormat;
  onNavigate: (view: string, param?: string) => void;
}

const FormatDetail: React.FC<FormatDetailProps> = ({ format, onNavigate }) => {
  const [richContent, setRichContent] = useState<GeneratedRichContent | null>(null);
  const [loading, setLoading] = useState(true);

  const formatSlug = `format-${format.slug}`;
  // Use explicit typing for generatedContent to avoid TS errors
  const metadata = (generatedContent as Record<string, GeneratedContentMetadata>)[formatSlug];

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    
    // Check if we expect rich content (implied if metadata exists in the new system)
    if (metadata) {
      fetch(`/content/${formatSlug}.json`)
        .then(res => {
          if (!res.ok) throw new Error("No content");
          return res.json();
        })
        .then(data => {
          if (isMounted) setRichContent(data);
        })
        .catch(() => {
          console.warn("No rich content found for format", formatSlug);
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => { isMounted = false; };
  }, [formatSlug, metadata]);

  const convertFromRoutes = allConversionRoutes.filter(r => r.from === format.slug);
  const convertToRoutes = allConversionRoutes.filter(r => r.to === format.slug);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SEOHead 
        title={metadata?.title || `${format.name} (${format.extensions[0]}) Embroidery Format Guide`}
        description={metadata?.metaDesc || format.description}
        canonicalUrl={`https://stitchconverters.netlify.app/format/${format.slug}`}
      />

      <a 
        href="/formats"
        className="flex items-center text-sm text-slate-500 hover:text-brand-600 mb-6 transition-colors inline-block"
      >
        <ArrowLeft size={16} className="mr-1" /> Back to Formats
      </a>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
        <div className="bg-slate-50 border-b border-slate-100 px-8 py-8 md:py-12">
           <div className="flex items-center gap-4 mb-4">
             <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-2xl flex items-center justify-center">
               <Database size={32} />
             </div>
             <div>
               <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">{metadata ? metadata.title : format.name}</h1>
               <div className="flex gap-2 mt-2">
                 {format.extensions.map(ext => (
                   <span key={ext} className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-sm font-mono font-medium">
                     {ext}
                   </span>
                 ))}
               </div>
             </div>
           </div>
           <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
             {format.description}
           </p>
        </div>

        <div className="p-8">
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-100">
              <div className="p-8">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-900">
                  <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><Check size={14} /></span>
                  Advantages
                </h3>
                <ul className="space-y-3">
                  {format.pros.map((pro, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-600 text-sm">
                      <Check size={16} className="text-green-500 mt-0.5 shrink-0" />
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-8">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-900">
                   <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center"><X size={14} /></span>
                   Disadvantages
                </h3>
                 <ul className="space-y-3">
                  {format.cons.map((con, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-600 text-sm">
                      <X size={16} className="text-red-400 mt-0.5 shrink-0" />
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="font-bold text-xl text-slate-900 mb-4">Convert {format.name} to...</h3>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {convertFromRoutes.map(route => (
                <a
                  key={route.slug}
                  href={`/converter/${route.slug}`}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left group"
                >
                  <span className="font-medium text-slate-700">{route.h1}</span>
                  <Share2 size={16} className="text-slate-300 group-hover:text-brand-500" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-xl text-slate-900 mb-4">Convert to {format.name}</h3>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             <div className="divide-y divide-slate-100">
              {convertToRoutes.map(route => (
                <a
                  key={route.slug}
                  href={`/converter/${route.slug}`}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left group"
                >
                  <span className="font-medium text-slate-700">{route.h1}</span>
                   <Share2 size={16} className="text-slate-300 group-hover:text-brand-500" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default FormatDetail;
