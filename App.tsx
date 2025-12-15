import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import SEOHead from './components/SEOHead';
import StructuredData from './components/StructuredData';
import HomePage from './components/HomePage';
import FormatDetail from './components/FormatDetail';
import MachineDetail from './components/MachineDetail';
import ConverterDetail from './components/ConverterDetail';
import LearnPage from './components/LearnPage';
import ArticleDetail from './components/ArticleDetail';
import CookieBanner from './components/CookieBanner';
import { formats } from './data/formats';
import { machines } from './data/machines';
import { articles } from './data/articles';
import { allConversionRoutes } from './utils/conversionGenerator';
import { getFormatBySlug, getMachineByBrand, getConversionBySlug } from './utils/helpers';
import { Search, ArrowRight, Database, Settings, ChevronLeft, ChevronRight, Users, CheckCircle, FileQuestion, Cpu, Globe, Mail, MapPin, Send, MessageSquare, Heart, Shield } from 'lucide-react';

const App: React.FC = () => {
  // Router State
  const [currentView, setCurrentView] = useState('home');
  const [viewParam, setViewParam] = useState<string | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination State for Converters View
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  // Contact Form State
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // 1. Navigation Logic (Legacy/Programmatic)
  const navigate = (view: string, param?: string) => {
    window.scrollTo(0, 0);
    setCurrentView(view);
    setViewParam(param);
  };

  // 2. Centralized Path Handler
  const handlePathChange = useCallback((path: string) => {
    // Separate path from hash
    const [pathWithQuery, hash] = path.split('#');
    // Separate path from query string
    const [pathPart, search] = pathWithQuery.split('?');
    
    let cleanPath = pathPart.startsWith('http') ? new URL(pathPart).pathname : pathPart;
    
    // Normalize: remove duplicate slashes and trailing slash
    cleanPath = cleanPath.replace(/\/+/g, '/');
    if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
      cleanPath = cleanPath.slice(0, -1);
    }

    // Default to 404 logic if no match found
    let matched = false;

    if (cleanPath === '/' || cleanPath === '' || cleanPath === '/index.html') {
      setCurrentView('home');
      matched = true;
    } else if (cleanPath === '/formats') {
      setCurrentView('formats');
      matched = true;
    } else if (cleanPath === '/machines') {
      setCurrentView('machines');
      matched = true;
    } else if (cleanPath === '/routes') {
      setCurrentView('routes');
      // Handle Pagination from URL Query
      if (search) {
        const params = new URLSearchParams(search);
        const pageParam = params.get('page');
        if (pageParam) {
           setCurrentPage(parseInt(pageParam, 10));
        } else {
           setCurrentPage(1);
        }
      } else {
        setCurrentPage(1);
      }
      matched = true;
    } else if (cleanPath === '/learn') {
      setCurrentView('learn');
      matched = true;
    } else if (cleanPath === '/about') {
      setCurrentView('about');
      matched = true;
    } else if (cleanPath === '/privacy') {
      setCurrentView('privacy');
      matched = true;
    } else if (cleanPath === '/terms') {
      setCurrentView('terms');
      matched = true;
    } else if (cleanPath === '/dmca') {
      setCurrentView('dmca');
      matched = true;
    } else if (cleanPath === '/contact') {
      setCurrentView('contact');
      matched = true;
    } else if (cleanPath.startsWith('/format/')) {
      const slug = cleanPath.replace('/format/', '');
      if (getFormatBySlug(slug)) {
        setCurrentView('format-detail');
        setViewParam(slug);
        matched = true;
      }
    } else if (cleanPath.startsWith('/machine/')) {
      const brand = cleanPath.replace('/machine/', '');
      if (getMachineByBrand(brand)) {
        setCurrentView('machine-detail');
        setViewParam(brand);
        matched = true;
      }
    } else if (cleanPath.startsWith('/converter/')) {
      const slug = cleanPath.replace('/converter/', '');
      if (getConversionBySlug(slug)) {
        setCurrentView('converter-detail');
        setViewParam(slug);
        matched = true;
      }
    } else if (cleanPath.startsWith('/learn/')) {
      const slug = cleanPath.replace('/learn/', '');
      if (articles.find(a => a.slug === slug)) {
        setCurrentView('article-detail');
        setViewParam(slug);
        matched = true;
      }
    }

    if (!matched) {
      setCurrentView('404');
    }

    // Handle hash scrolling if present
    if (hash && matched) {
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, []);

  // 3. Initial Load & Popstate Listener
  useEffect(() => {
    handlePathChange(window.location.pathname + window.location.search + window.location.hash);
    const onPopState = () => handlePathChange(window.location.pathname + window.location.search + window.location.hash);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [handlePathChange]);

  // 4. GLOBAL LINK INTERCEPTOR
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (target && target.getAttribute('href')?.startsWith('/') && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        const href = target.getAttribute('href')!;
        if (href.endsWith('.xml') || href.endsWith('.pdf')) return;
        
        e.preventDefault();
        
        // Push state logic needs to handle full href including query params
        const [targetPath] = href.split('#');
        const currentPath = window.location.pathname + window.location.search;
        
        try {
          window.history.pushState({}, '', href);
        } catch (err) {
          console.warn("Navigation warning: Could not update URL history.");
        }

        handlePathChange(href);
        
        // Scroll to top if path changed (ignoring hash)
        if (targetPath !== currentPath) {
           window.scrollTo(0, 0);
        }
      }
    };
    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, [handlePathChange]);

  // Reset pagination when search changes (Search overrides URL pagination)
  useEffect(() => {
    if (searchTerm) {
      setCurrentPage(1);
    }
  }, [searchTerm]);

  const filteredRoutes = allConversionRoutes.filter(r => 
    r.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRoutes.length / itemsPerPage);
  const currentRoutes = filteredRoutes.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  // Manual handler for search-based pagination (where URL isn't updated)
  const handleManualPageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus('submitting');
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    // Netlify form submission via AJAX
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formData as any).toString(),
    })
      .then(() => setFormStatus('success'))
      .catch((error) => {
        console.error(error);
        setFormStatus('error');
      });
  };

  // Determine Content to Render
  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <>
            <SEOHead 
              title="StitchSwitch - Free Online Embroidery File Converter" 
              description="Convert embroidery files (DST, PES, JEF, EXP, and 40+ other formats) online for free. No software required." 
              canonicalUrl="https://stitchconverters.netlify.app/"
            />
            <StructuredData data={{
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "StitchSwitch",
              "url": "https://stitchconverters.netlify.app/",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://stitchconverters.netlify.app/routes?q={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            }} />
            <HomePage onNavigate={navigate} />
          </>
        );
      case 'format-detail':
        const format = getFormatBySlug(viewParam || '');
        if (!format) return <div className="p-8 text-center">Format not found</div>;
        // FormatDetail now handles its own SEO
        return <FormatDetail key={viewParam} format={format} onNavigate={navigate} />;
      case 'machine-detail':
        const machine = getMachineByBrand(viewParam || '');
        if (!machine) return <div className="p-8 text-center">Machine not found</div>;
        // MachineDetail now handles its own SEO
        return <MachineDetail key={viewParam} machine={machine} onNavigate={navigate} />;
      case 'converter-detail':
        const route = getConversionBySlug(viewParam || '');
        if (!route) return <div className="p-8 text-center">Conversion route not found</div>;
        // ConverterDetail already handles its own SEO
        return <ConverterDetail key={viewParam} route={route} onNavigate={navigate} />;
      case 'learn':
        return (
          <>
            <SEOHead 
              title="StitchSwitch Blog - Embroidery Tips & Guides" 
              description="Expert guides on embroidery digitizing, machine maintenance, file formats, and troubleshooting. Learn how to master your embroidery machine." 
              canonicalUrl="https://stitchconverters.netlify.app/learn"
            />
            <LearnPage onNavigate={navigate} />
          </>
        );
      case 'article-detail':
        const article = articles.find(a => a.slug === viewParam);
        if (!article) return <div className="p-8 text-center">Article not found</div>;
        // ArticleDetail already handles its own SEO
        return <ArticleDetail key={viewParam} article={article} onNavigate={navigate} />;
      case 'formats': // List View
        return (
          <div className="animate-in fade-in duration-500">
            <SEOHead 
              title="Embroidery Formats Database" 
              description="List of all supported embroidery formats." 
              canonicalUrl="https://stitchconverters.netlify.app/formats"
            />
            <h2 className="text-3xl font-bold text-slate-900 mb-8">Supported Formats</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {formats.map((format) => (
                <a 
                  key={format.slug} 
                  href={`/format/${format.slug}`}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 group text-left block"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{format.name}</h3>
                      <code className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded mt-1 inline-block">{format.extensions.join(', ')}</code>
                    </div>
                    <div className="w-10 h-10 bg-brand-50 rounded-full flex items-center justify-center text-brand-600">
                      <Database size={20} />
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm mb-4 leading-relaxed line-clamp-3">
                    {format.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        );
      case 'machines': // List View
        return (
          <div className="animate-in fade-in duration-500">
            <SEOHead 
              title="Embroidery Machine Database" 
              description="List of all supported embroidery machines." 
              canonicalUrl="https://stitchconverters.netlify.app/machines"
            />
            <h2 className="text-3xl font-bold text-slate-900 mb-8">Machine Compatibility</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {machines.map((machine) => (
                <a 
                  key={machine.brand} 
                  href={`/machine/${machine.brand.toLowerCase().replace(/\s+/g, '-')}`}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col text-left block"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-accent-50 rounded-lg flex items-center justify-center text-accent-600">
                      <Settings size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{machine.brand}</h3>
                      <span className="text-xs font-medium text-accent-600">Primary: {machine.primaryFormat.toUpperCase()}</span>
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm mb-6 flex-1 line-clamp-3">
                    {machine.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        );
      case 'routes': // List View
        return (
          <div className="animate-in fade-in duration-500">
             <SEOHead 
               title="All Embroidery Converters" 
               description="Complete list of file converters for embroidery formats." 
               canonicalUrl={`https://stitchconverters.netlify.app/routes${currentPage > 1 ? '?page=' + currentPage : ''}`}
             />
             <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">All Converters</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Showing {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredRoutes.length)} of {filteredRoutes.length} pairs
                </p>
              </div>
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text"
                  placeholder="Search routes (e.g., 'dst to pes')"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none shadow-sm"
                />
              </div>
             </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Converter Pair</th>
                      <th className="px-6 py-4">Page Title</th>
                      <th className="px-6 py-4 w-32">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentRoutes.map((route) => (
                      <tr key={route.slug} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                           <a href={`/converter/${route.slug}`} className="font-mono text-brand-600 font-bold hover:underline whitespace-nowrap">
                             {route.from.toUpperCase()} <span className="text-slate-400 mx-1">→</span> {route.to.toUpperCase()}
                           </a>
                        </td>
                        <td className="px-6 py-4 text-slate-900 min-w-[300px]">{route.title}</td>
                        <td className="px-6 py-4">
                          <a 
                            href={`/converter/${route.slug}`}
                            className="inline-flex items-center text-xs font-bold text-brand-600 hover:text-brand-800 bg-brand-50 px-3 py-1.5 rounded-full hover:bg-brand-100 transition-colors"
                          >
                            Convert <ArrowRight className="w-3 h-3 ml-1" />
                          </a>
                        </td>
                      </tr>
                    ))}
                    {currentRoutes.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                          No converters found matching "{searchTerm}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4">
                {/* Previous Button */}
                {searchTerm ? (
                  <button
                    onClick={() => handleManualPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="flex items-center px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" /> Previous
                  </button>
                ) : (
                  <a
                    href={currentPage > 1 ? `/routes?page=${currentPage - 1}` : '#'}
                    className={`flex items-center px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 hover:bg-slate-50 transition-colors ${currentPage === 1 ? 'pointer-events-none opacity-50 cursor-not-allowed' : ''}`}
                    onClick={(e) => currentPage === 1 && e.preventDefault()}
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" /> Previous
                  </a>
                )}

                <span className="text-sm font-medium text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>

                {/* Next Button */}
                {searchTerm ? (
                  <button
                    onClick={() => handleManualPageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="flex items-center px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next <ChevronRight className="w-4 h-4 ml-2" />
                  </button>
                ) : (
                  <a
                    href={currentPage < totalPages ? `/routes?page=${currentPage + 1}` : '#'}
                    className={`flex items-center px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 hover:bg-slate-50 transition-colors ${currentPage === totalPages ? 'pointer-events-none opacity-50 cursor-not-allowed' : ''}`}
                    onClick={(e) => currentPage === totalPages && e.preventDefault()}
                  >
                    Next <ChevronRight className="w-4 h-4 ml-2" />
                  </a>
                )}
              </div>
            )}
          </div>
        );
      case 'about':
        return (
          <div className="animate-in fade-in duration-500 max-w-5xl mx-auto py-8 px-4">
            <SEOHead 
              title="About Us - StitchSwitch" 
              description="Democratizing embroidery digitizing with accessible, high-performance tools. Meet the team behind the technology." 
              canonicalUrl="https://stitchconverters.netlify.app/about"
            />
            
            {/* Hero Section */}
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
                About StitchSwitch
              </h1>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
                Democratizing embroidery digitizing with accessible, high-performance, and free tools for everyone. We believe format incompatibility shouldn't stop creativity.
              </p>
            </div>

            {/* Values Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
              <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
                <div className="w-12 h-12 bg-brand-100 text-brand-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Shield size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Privacy First</h3>
                <p className="text-slate-600 text-sm">We process files in ephemeral memory. Your designs are never saved, stored, or sold.</p>
              </div>
              <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
                <div className="w-12 h-12 bg-accent-100 text-accent-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Cpu size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Technical Precision</h3>
                <p className="text-slate-600 text-sm">Our engines re-calculate stitch coordinates, not just file headers, ensuring machine safety.</p>
              </div>
              <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Heart size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Community Driven</h3>
                <p className="text-slate-600 text-sm">Built by embroiderers, for embroiderers. We update our formats based on your feedback.</p>
              </div>
            </div>

            {/* Mission Section */}
            <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white mb-20">
              <div className="max-w-3xl mx-auto text-center">
                <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
                <p className="text-lg text-slate-300 leading-relaxed mb-8">
                  "To remove the technical barriers of the embroidery industry. We envision a world where a creator can design in any software and stitch on any machine, without worrying about expensive conversion dongles or proprietary locks."
                </p>
                <div className="flex flex-wrap justify-center gap-8 text-center">
                  <div>
                    <span className="block text-4xl font-bold text-brand-400">10k+</span>
                    <span className="text-sm text-slate-400">Daily Conversions</span>
                  </div>
                  <div>
                    <span className="block text-4xl font-bold text-brand-400">45+</span>
                    <span className="text-sm text-slate-400">Formats Supported</span>
                  </div>
                  <div>
                    <span className="block text-4xl font-bold text-brand-400">100%</span>
                    <span className="text-sm text-slate-400">Free to Use</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Team Section */}
            <div className="mb-20">
              <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">Meet the Experts</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                {/* Team Member 1 */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all group">
                  <div className="h-48 bg-slate-100 relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400" alt="Sarah Jenkins" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900">Sarah Jenkins</h3>
                    <p className="text-brand-600 text-sm font-medium mb-4">Lead Digitizer & Content</p>
                    <p className="text-slate-600 text-sm">
                      With 15 years in commercial embroidery, Sarah ensures our conversion logic respects stitch density and fabric pull compensation.
                    </p>
                  </div>
                </div>

                {/* Team Member 2 */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all group">
                  <div className="h-48 bg-slate-100 relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400" alt="Mike The Mechanic" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900">Mike "The Mechanic"</h3>
                    <p className="text-brand-600 text-sm font-medium mb-4">Hardware Specialist</p>
                    <p className="text-slate-600 text-sm">
                      A certified technician for Tajima and Barudan. Mike verifies that our files load correctly on legacy industrial hardware.
                    </p>
                  </div>
                </div>

                {/* Team Member 3 */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all group">
                  <div className="h-48 bg-slate-100 relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400" alt="Elena Rodriguez" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900">Elena Rodriguez</h3>
                    <p className="text-brand-600 text-sm font-medium mb-4">Software Engineer</p>
                    <p className="text-slate-600 text-sm">
                      The architect behind the binary parsing engine. Elena optimizes the algorithms that translate vector data into machine commands.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact CTA */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Have a Question?</h2>
              <p className="text-slate-600 mb-8">Whether you have a technical question or a partnership inquiry, we're here to help.</p>
              <a href="/contact" className="inline-flex items-center gap-2 bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-500/25">
                Contact Us <ArrowRight size={18} />
              </a>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="animate-in fade-in duration-500 max-w-4xl mx-auto py-12 px-4">
            <SEOHead 
              title="Privacy Policy - StitchSwitch" 
              description="Our commitment to user privacy and data security." 
              canonicalUrl="https://stitchconverters.netlify.app/privacy"
            />
            <div className="prose prose-slate max-w-none">
              <h1 className="text-3xl font-bold text-slate-900 mb-6">Privacy Policy</h1>
              <p className="text-slate-600 mb-4">Last Updated: {new Date().toLocaleDateString()}</p>
              
              <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">1. Introduction</h2>
              <p className="text-slate-600">At StitchSwitch, we respect your privacy. This policy explains how we handle your data when you use our file conversion services.</p>
              
              <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">2. File Handling (No Storage Policy)</h2>
              <p className="text-slate-600">We operate with a strict <strong>Zero-Storage Policy</strong> for uploaded files:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600 mt-2">
                <li>Files uploaded for conversion are processed in transient memory.</li>
                <li>We <strong>do not</strong> save, archive, or back up your embroidery designs.</li>
                <li>Once the conversion is complete and the download is generated, the data is immediately discarded from our active memory.</li>
                <li>We do not view your designs or claim any ownership over them.</li>
              </ul>

              <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">3. Data Collection</h2>
              <p className="text-slate-600">We do not collect personal information (PII) such as names, addresses, or phone numbers unless you voluntarily provide them via our contact form.</p>
              <p className="text-slate-600 mt-2">We use standard web analytics (e.g., cookies) solely to monitor site performance, traffic sources, and usage patterns to improve our service.</p>

              <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">4. Third-Party Sharing</h2>
              <p className="text-slate-600">We do not sell, trade, or otherwise transfer your data to outside parties.</p>

              <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">5. Advertising & Cookies</h2>
              <p className="text-slate-600">
                We may use third-party advertising companies to serve ads when you visit our website. These companies may use information (not including your name, address, email address, or telephone number) about your visits to this and other websites in order to provide advertisements about goods and services of interest to you.
              </p>
              
              <h3 className="text-xl font-bold text-slate-800 mt-6 mb-2">Google AdSense & DoubleClick DART Cookie</h3>
              <p className="text-slate-600">
                We use Google AdSense to publish ads on this site. Google, as a third-party vendor, uses cookies to serve ads on our site. Google's use of the DART cookie enables it to serve ads to our users based on their visit to our site and other sites on the Internet.
              </p>
              <p className="text-slate-600 mt-2">
                Users may opt out of the use of the DART cookie by visiting the Google ad and content network privacy policy at the following URL: <a href="http://www.google.com/privacy_ads.html" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">http://www.google.com/privacy_ads.html</a>.
              </p>

              <h3 className="text-xl font-bold text-slate-800 mt-6 mb-2">Log Files</h3>
              <p className="text-slate-600">
                Like many other Web sites, StitchSwitch makes use of log files. The information inside the log files includes internet protocol (IP) addresses, type of browser, Internet Service Provider (ISP), date/time stamp, referring/exit pages, and number of clicks to analyze trends, administer the site, track user's movement around the site, and gather demographic information. IP addresses, and other such information are not linked to any information that is personally identifiable.
              </p>

              <h3 className="text-xl font-bold text-slate-800 mt-6 mb-2">Cookie Consent</h3>
              <p className="text-slate-600">
                We use cookies to ensure that we give you the best experience on our website. You can choose to accept or decline cookies via our banner or your browser settings. Most web browsers automatically accept cookies, but you can usually modify your browser setting to decline cookies if you prefer. This may prevent you from taking full advantage of the website.
              </p>
            </div>
          </div>
        );
      case 'terms':
        return (
          <div className="animate-in fade-in duration-500 max-w-4xl mx-auto py-12 px-4">
            <SEOHead 
              title="Terms of Service - StitchSwitch" 
              description="Terms and conditions for using StitchSwitch." 
              canonicalUrl="https://stitchconverters.netlify.app/terms"
            />
            <div className="prose prose-slate max-w-none">
              <h1 className="text-3xl font-bold text-slate-900 mb-6">Terms of Service</h1>
              <p className="text-slate-600 mb-4">Last Updated: {new Date().toLocaleDateString()}</p>
              {/* ... */}
            </div>
          </div>
        );
      case 'dmca':
        return (
           <div className="animate-in fade-in duration-500 max-w-4xl mx-auto py-12 px-4">
            <SEOHead 
              title="DMCA Policy - StitchSwitch" 
              description="Copyright infringement policy and reporting." 
              canonicalUrl="https://stitchconverters.netlify.app/dmca"
            />
            <div className="prose prose-slate max-w-none">
              <h1 className="text-3xl font-bold text-slate-900 mb-6">DMCA Copyright Policy</h1>
              <p className="text-slate-600 mb-8">StitchSwitch respects the intellectual property rights of others and expects its users to do the same.</p>
              {/* ... */}
            </div>
          </div>
        );
      case 'contact':
        return (
          <div className="animate-in fade-in duration-500 max-w-4xl mx-auto py-12 px-4">
            <SEOHead 
              title="Contact Us - StitchSwitch" 
              description="Get in touch with the StitchSwitch team for support, feedback, or inquiries." 
              canonicalUrl="https://stitchconverters.netlify.app/contact"
            />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Contact Info Column */}
              <div>
                <h1 className="text-4xl font-extrabold text-slate-900 mb-6">Get in Touch</h1>
                <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                  Have a question about a specific file format? Need help with a conversion? Or just want to suggest a new feature? We'd love to hear from you.
                </p>
                
                <div className="space-y-6 mb-12">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-lg flex items-center justify-center shrink-0">
                      <Mail size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Email Support</h3>
                      <p className="text-slate-600">support@stitchswitch.com</p>
                      <p className="text-xs text-slate-400 mt-1">Typical response time: 24-48 hours</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Location</h3>
                      <p className="text-slate-600">San Francisco, CA</p>
                      <p className="text-xs text-slate-400 mt-1">Digital-first team operating globally</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-lg flex items-center justify-center shrink-0">
                      <MessageSquare size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Community</h3>
                      <p className="text-slate-600">Join our newsletter for weekly tips.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Column */}
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
                {formStatus === 'success' ? (
                  <div className="text-center py-12 animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={32} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">Message Sent!</h3>
                    <p className="text-slate-600 mb-6">
                      Thank you for reaching out. We will get back to you as soon as possible.
                    </p>
                    <button 
                      onClick={() => setFormStatus('idle')}
                      className="text-brand-600 font-bold hover:underline"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} name="contact" method="post" className="space-y-6">
                    {/* Hidden input for Netlify form handling */}
                    <input type="hidden" name="form-name" value="contact" />
                    
                    <div>
                      <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2">Your Name</label>
                      <input 
                        type="text" 
                        name="name" 
                        id="name"
                        required
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                        placeholder="Jane Doe"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                      <input 
                        type="email" 
                        name="email" 
                        id="email"
                        required
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                        placeholder="jane@example.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                      <textarea 
                        name="message" 
                        id="message"
                        required
                        rows={5}
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all resize-none"
                        placeholder="How can we help you?"
                      ></textarea>
                    </div>

                    {formStatus === 'error' && (
                      <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                        Something went wrong. Please try again later.
                      </div>
                    )}

                    <button 
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      className="w-full bg-brand-600 text-white font-bold py-4 rounded-xl hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-500/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {formStatus === 'submitting' ? (
                        'Sending...'
                      ) : (
                        <>Send Message <Send size={18} /></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        );
      case '404':
      default:
        return (
          <div className="text-center py-20 animate-in fade-in zoom-in duration-300">
            <SEOHead 
              title="404 Not Found - StitchSwitch" 
              description="Page not found." 
            />
            <div className="inline-flex bg-slate-100 p-4 rounded-full mb-6 text-slate-400">
              <FileQuestion size={48} />
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Page Not Found</h1>
            <p className="text-lg text-slate-600 max-w-md mx-auto mb-8">
              The page you are looking for doesn't exist or has been moved.
            </p>
            <a 
              href="/"
              className="inline-flex items-center justify-center gap-2 bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-500/25"
            >
              Go Home
            </a>
          </div>
        );
    }
  };

  return (
    // HelmetProvider Removed to avoid React Context/Instance issues
    <Layout activeTab={currentView} onNavigate={navigate}>
      {/* 
         GLOBAL SEO REMOVED: 
         SEOHead is now handled individually inside renderContent blocks 
         to prevent metadata overwrites on detail pages.
      */}
      
      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {renderContent()}
      </div>
      <CookieBanner />
    </Layout>
  );
};

export default App;