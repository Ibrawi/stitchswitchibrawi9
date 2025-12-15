import React, { useState } from 'react';
import ConversionTool from './ConversionTool';
import StructuredData from './StructuredData';
import { formats } from '../data/formats';
import { machines } from '../data/machines';
import { Database, Settings, ArrowRight, Search, Zap, Star, CheckCircle2, ShieldCheck, Zap as ZapIcon } from 'lucide-react';
import { allConversionRoutes } from '../utils/conversionGenerator';

interface HomePageProps {
  onNavigate: (view: string, param?: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // SEO: WebApplication Schema
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "StitchSwitch",
    "url": "https://stitchconverters.netlify.app/",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "Web, Browser",
    "description": "Free online embroidery file converter. Convert DST, PES, JEF, EXP, and 40+ other formats instantly. No software installation required.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "Convert DST to PES",
      "Convert JEF to DST",
      "View Embroidery Files Online",
      "Batch Conversion"
    ]
  };

  // Enhanced Popular Routes targeting new high volume keywords
  const popularRoutes = [
    { from: 'dst', to: 'pes', label: 'Industrial to Brother' },
    { from: 'pes', to: 'dst', label: 'Brother to Industrial' },
    { from: 'jef', to: 'exp', label: 'Janome to Melco' },
    { from: 'jpg', to: 'pes', label: 'Image to Brother' },
    { from: 'png', to: 'dst', label: 'Logo to Tajima' },
    { from: 'vp3', to: 'pes', label: 'Viking to Brother' },
    { from: 'xxx', to: 'dst', label: 'Singer to Tajima' },
    { from: 'exp', to: 'jef', label: 'Melco to Janome' },
    { from: 'emb', to: 'dst', label: 'Wilcom to Stitch' },
  ];

  const filteredFormats = formats.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.extensions.some(ext => ext.includes(searchTerm.toLowerCase()))
  );

  // Group filtered formats by category
  const groupedFormats = {
    "Popular Sources": filteredFormats.filter(f => f.category === 'image' || f.category === 'vector'),
    "Home Formats": filteredFormats.filter(f => f.category === 'home'),
    "Industrial Formats": filteredFormats.filter(f => f.category === 'industrial'),
    "Other": filteredFormats.filter(f => f.category === 'quilting' || f.category === 'other'),
  };

  return (
    <div className="flex flex-col items-center animate-in fade-in duration-500">
      <StructuredData data={schema} />

      {/* 1. H1 SEO HERO SECTION */}
      <div className="text-center max-w-4xl mx-auto mb-10 px-4 pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wide mb-6">
          <Zap size={14} className="fill-brand-700" />
          Supports {formats.length} Formats (DST, PES, JEF, EXP)
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight">
          Free Online <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-accent-600">
            Embroidery File Converter
          </span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 mb-8 max-w-3xl mx-auto leading-relaxed">
          StitchSwitch is the industry leader in embroidery file conversion. Easily convert your 
          designs between <strong>DST, PES, JEF, VP3</strong>, and over 40 other formats. 
          Whether you use a Brother, Janome, or Tajima machine, our tool ensures 100% technical 
          accuracy without requiring any software installation.
        </p>
      </div>

      {/* MAIN TOOL */}
      <div className="w-full mb-20 px-4">
        <ConversionTool />
      </div>

      {/* 2. H2: WHY CHOOSE STITCHSWITCH (USPs) */}
      <div className="w-full max-w-7xl px-4 mb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">Why Choose StitchSwitch?</h2>
          <p className="text-slate-500 mt-2">The preferred choice for 10,000+ digitizers and hobbyists.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* USP 1 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all text-center">
            <div className="w-14 h-14 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">100% Free & Secure</h3>
            <p className="text-slate-600 leading-relaxed">
              No hidden fees, no watermarks, and no software to install. Your files are processed securely and deleted automatically.
            </p>
          </div>
          
          {/* USP 2 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all text-center">
            <div className="w-14 h-14 bg-accent-50 text-accent-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <ZapIcon size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Instant Batch Conversion</h3>
            <p className="text-slate-600 leading-relaxed">
              Convert multiple files in seconds. Our cloud engine handles complex re-sizing and header rewrites instantly.
            </p>
          </div>

          {/* USP 3 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all text-center">
            <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Technical Accuracy</h3>
            <p className="text-slate-600 leading-relaxed">
              We don't just rename files. We re-calculate stitch coordinates, trim commands, and color palettes for specific machines.
            </p>
          </div>
        </div>
      </div>

      {/* 3. H2: TOP CONVERSION PATHS */}
      <div className="w-full max-w-7xl px-4 mb-24">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Star className="text-amber-500 fill-amber-500" size={24} />
              <h2 className="text-2xl font-bold text-slate-900">Top Conversion Paths</h2>
            </div>
            <p className="text-slate-500">The most frequently requested file transformations.</p>
          </div>
          <a href="/routes" className="text-brand-600 font-bold hover:underline flex items-center gap-1">
            View All Converters <ArrowRight size={16} />
          </a>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {popularRoutes.map((route, idx) => {
            const routeData = allConversionRoutes.find(r => r.from === route.from && r.to === route.to);
            if (!routeData) return null;
            
            return (
              <a
                key={idx}
                href={`/converter/${routeData.slug}`}
                className="group flex items-center justify-between p-5 bg-white border border-slate-200 rounded-xl hover:border-brand-300 hover:shadow-md transition-all text-left"
              >
                <div>
                  <div className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">
                    {route.label}
                  </div>
                  <div className="font-bold text-slate-900 text-lg flex items-center gap-2">
                    {route.from.toUpperCase()} 
                    <ArrowRight size={16} className="text-slate-400 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" /> 
                    {route.to.toUpperCase()}
                  </div>
                </div>
                <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                  <Settings size={20} />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* 4. H2: SUPPORTED EMBROIDERY MACHINE BRANDS */}
      <div className="w-full max-w-7xl px-4 mb-24 bg-slate-900 rounded-3xl p-8 md:p-12 text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-8">
           <div className="max-w-2xl">
             <h2 className="text-3xl font-bold mb-4">Supported Embroidery Machine Brands</h2>
             <p className="text-slate-400 text-lg leading-relaxed">
               Our converter engine is tuned for compatibility with all major manufacturers. 
               Select your machine brand to see specific file requirements.
             </p>
           </div>
           <a href="/machines" className="bg-white text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-slate-100 transition-colors shrink-0">
             View All Machines
           </a>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {machines.slice(0, 12).map((m) => (
            <a 
              key={m.brand}
              href={`/machine/${m.brand.toLowerCase().replace(/\s+/g, '-')}`}
              className="bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl p-4 text-center transition-colors group"
            >
              <span className="font-bold block mb-1">{m.brand}</span>
              <span className="text-xs text-white/60 group-hover:text-white/90">
                {m.primaryFormat.toUpperCase()}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* FORMAT LIBRARY GRID */}
      <div className="w-full max-w-7xl px-4 mb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Supported Format Library</h2>
            <p className="text-slate-500 mt-1">Browse our complete database of {formats.length} file types.</p>
          </div>
          
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Find a format (e.g. DST, PES)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none shadow-sm transition-all"
            />
          </div>
        </div>

        {Object.entries(groupedFormats).map(([category, items]) => {
           if (items.length === 0) return null;
           return (
             <div key={category} className="mb-12">
               <h3 className="text-lg font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">{category}</h3>
               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                 {items.map((f) => (
                   <a
                     key={f.slug}
                     href={`/format/${f.slug}`}
                     className="bg-white p-4 rounded-xl border border-slate-200 hover:border-brand-400 hover:shadow-md transition-all text-left group flex flex-col h-full"
                   >
                     <div className="flex justify-between items-start mb-3">
                       <span className="font-mono text-sm font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded group-hover:bg-brand-100 group-hover:text-brand-700 transition-colors">
                         {f.extensions[0]}
                       </span>
                     </div>
                     <h3 className="font-bold text-slate-900 mb-1 leading-tight">{f.name}</h3>
                     <p className="text-xs text-slate-500 line-clamp-2 mt-auto">
                       {f.description}
                     </p>
                   </a>
                 ))}
               </div>
             </div>
           );
        })}
      </div>
    </div>
  );
};

export default HomePage;