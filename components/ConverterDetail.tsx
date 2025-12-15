
import React, { useState, useEffect } from 'react';
import ConversionTool from './ConversionTool';
import SEOHead from './SEOHead';
import StructuredData from './StructuredData';
import Breadcrumbs from './Breadcrumbs';
import AdUnit from './AdUnit';
import { ConversionRoute, GeneratedRichContent } from '../types';
import { getFormatBySlug } from '../utils/helpers';
import { allConversionRoutes } from '../utils/conversionGenerator';
import { ArrowLeft, Share2, Loader2 } from 'lucide-react';

interface ConverterDetailProps {
  route: ConversionRoute;
  onNavigate: (view: string, param?: string) => void;
}

const ConverterDetail: React.FC<ConverterDetailProps> = ({ route, onNavigate }) => {
  const [richContent, setRichContent] = useState<GeneratedRichContent | null>(null);
  const [loading, setLoading] = useState(true);

  const sourceFormat = getFormatBySlug(route.from);
  const targetFormat = getFormatBySlug(route.to);

  // Fetch Rich Content Dynamically
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setRichContent(null);

    const fetchContent = async () => {
      try {
        const response = await fetch(`/content/${route.slug}.json`);
        if (response.ok) {
          const data = await response.json();
          if (isMounted) setRichContent(data);
        }
      } catch (error) {
        console.warn("Could not fetch rich content for", route.slug);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (route.hasRichContent) {
      fetchContent();
    } else {
      setLoading(false);
    }

    return () => { isMounted = false; };
  }, [route.slug, route.hasRichContent]);

  if (!sourceFormat || !targetFormat) return <div>Invalid route data</div>;

  const relatedSourceRoutes = allConversionRoutes
    .filter(r => r.from === route.from && r.to !== route.to)
    .slice(0, 8);

  const relatedTargetRoutes = allConversionRoutes
    .filter(r => r.to === route.to && r.from !== route.from)
    .slice(0, 8);

  // Fallback Schema
  const defaultSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": `StitchSwitch ${sourceFormat.extensions[0]} to ${targetFormat.extensions[0]} Converter`,
    "applicationCategory": "DesignApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  let schemaData = defaultSchema;
  if (richContent?.structuredData) {
    try {
      schemaData = JSON.parse(richContent.structuredData);
    } catch (e) {
      console.error("Failed to parse structured data", e);
    }
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SEOHead 
        title={route.title} 
        description={route.metaDescription} 
        canonicalUrl={`https://stitchconverters.netlify.app/converter/${route.slug}`} 
      />
      <StructuredData data={schemaData} />

      {/* Breadcrumbs Navigation */}
      <div className="mb-8">
        <Breadcrumbs items={[
          { label: 'Converters', href: '/routes' },
          { label: `${route.from.toUpperCase()} to ${route.to.toUpperCase()}`, href: `/converter/${route.slug}` }
        ]} />
      </div>

      <div className="text-center max-w-3xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
          {route.h1}
        </h1>
        <p className="text-lg text-slate-600">
          The professional guide to transforming <strong>{sourceFormat.name}</strong> into <strong>{targetFormat.name}</strong> files.
        </p>
      </div>

      {/* THE TOOL (No ads above this line to ensure usability) */}
      <div className="mb-16">
        <ConversionTool initialSource={route.from} initialTarget={route.to} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-50 rounded-2xl border border-slate-100">
              <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-4" />
              <p className="text-slate-500 text-sm">Loading guide...</p>
            </div>
          ) : richContent ? (
             // --- RICH HTML CONTENT RENDERER ---
             <div 
               className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-bold prose-a:text-brand-600 prose-table:border-collapse prose-td:border prose-td:border-slate-200 prose-td:p-2 prose-th:bg-slate-100 prose-th:p-2 prose-th:text-left"
               dangerouslySetInnerHTML={{ __html: richContent.contentHtml }} 
             />
          ) : (
            // --- FALLBACK CONTENT ---
            <div className="bg-brand-50 rounded-2xl p-8 border border-brand-100 mb-12">
               <h2 className="text-2xl font-bold text-brand-800 mb-4">
                 {route.guideTitle}
               </h2>
               <div className="space-y-4 text-slate-700 leading-relaxed">
                 {route.guideContent.map((paragraph, idx) => (
                   <p key={idx}>{paragraph}</p>
                 ))}
               </div>
            </div>
          )}

        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Ad Unit - High Value Sidebar Slot */}
          <AdUnit slotId="1234567890" format="rectangle" />

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Share2 size={18} className="text-brand-600" />
              More from {sourceFormat.extensions[0]}
            </h3>
            <div className="space-y-2">
              {relatedSourceRoutes.map(r => (
                <a
                  key={r.slug}
                  href={`/converter/${r.slug}`}
                  className="block text-sm text-slate-600 hover:text-brand-600 hover:bg-slate-50 p-2 rounded transition-colors"
                >
                  Convert {r.from.toUpperCase()} to <strong>{r.to.toUpperCase()}</strong>
                </a>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
             <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Share2 size={18} className="text-brand-600" />
              Convert to {targetFormat.extensions[0]}
            </h3>
            <div className="space-y-2">
              {relatedTargetRoutes.map(r => (
                <a
                  key={r.slug}
                  href={`/converter/${r.slug}`}
                  className="block text-sm text-slate-600 hover:text-brand-600 hover:bg-slate-50 p-2 rounded transition-colors"
                >
                  Convert <strong>{r.from.toUpperCase()}</strong> to {r.to.toUpperCase()}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-16 pt-10 border-t border-slate-200">
        <h3 className="text-xl font-bold text-slate-900 mb-6">Popular Embroidery Conversions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
           {allConversionRoutes.slice(0, 12).map(r => (
             <a 
               key={r.slug}
               href={`/converter/${r.slug}`}
               className="text-sm text-slate-500 hover:text-brand-600 bg-slate-50 hover:bg-brand-50 px-4 py-2 rounded-lg transition-colors text-center"
             >
               {r.from.toUpperCase()} to {r.to.toUpperCase()}
             </a>
           ))}
        </div>
      </div>

    </div>
  );
};

export default ConverterDetail;
