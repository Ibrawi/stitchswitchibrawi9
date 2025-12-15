
import React from 'react';
import { Article } from '../types';
import SEOHead from './SEOHead';
import StructuredData from './StructuredData';
import { ArrowLeft, Calendar, User, Tag, Share2 } from 'lucide-react';

interface ArticleDetailProps {
  article: Article;
  onNavigate: (view: string, param?: string) => void;
}

const ArticleDetail: React.FC<ArticleDetailProps> = ({ article, onNavigate }) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.title,
    "description": article.excerpt,
    "image": article.coverImage ? [article.coverImage] : [],
    "author": {
      "@type": "Person",
      "name": article.author
    },
    "datePublished": article.publishedDate
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SEOHead title={article.title} description={article.excerpt} ogImage={article.coverImage} ogType="article" />
      <StructuredData data={schema} />

      <a 
        href="/learn"
        className="inline-flex items-center text-sm text-slate-500 hover:text-brand-600 mb-8 transition-colors"
      >
        <ArrowLeft size={16} className="mr-1" /> Back to Blog
      </a>

      <article className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Cover Image */}
        {article.coverImage && (
          <div className="w-full h-64 md:h-96 relative bg-slate-100 overflow-hidden">
            <img 
              src={article.coverImage} 
              alt={article.imageAlt || article.title}
              className="w-full h-full object-cover"
              loading="eager" // Cover image should load immediately
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full text-white">
               <div className="flex justify-start gap-2 mb-4">
                {article.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold uppercase rounded-full tracking-wider border border-white/30">
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight text-shadow-sm">
                {article.title}
              </h1>
            </div>
          </div>
        )}

        {/* Meta Bar */}
        <div className="bg-slate-50 border-b border-slate-100 p-4 md:px-12 flex items-center justify-between text-sm text-slate-500">
           <div className="flex items-center gap-6">
            <span className="flex items-center gap-2"><User size={16} /> {article.author}</span>
            <span className="flex items-center gap-2"><Calendar size={16} /> {article.publishedDate}</span>
           </div>
           <button className="flex items-center gap-2 hover:text-brand-600 transition-colors">
             <Share2 size={16} /> <span className="hidden sm:inline">Share</span>
           </button>
        </div>

        {/* Content */}
        <div className="p-8 md:p-12">
          {/* Ensure images inside HTML content are lazy loaded if possible, typically this requires parsing the HTML string, 
              but standard browser behavior often handles below-fold images well enough in articles. 
              Ideally, the generator script should add loading="lazy" to img tags in the contentHtml. */}
          <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-a:text-brand-600 prose-img:rounded-xl">
             <div dangerouslySetInnerHTML={{ __html: article.content }} />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-8 border-t border-slate-100 text-center">
          <p className="text-slate-600 italic">
            Found this helpful? Share it with your embroidery community.
          </p>
        </div>
      </article>

      {/* CTA */}
      <div className="max-w-4xl mx-auto mt-12 bg-gradient-to-r from-brand-600 to-accent-600 rounded-2xl p-8 md:p-12 text-center text-white">
        <h2 className="text-2xl font-bold mb-4">Ready to start converting?</h2>
        <p className="text-brand-100 mb-8">
          Apply what you've learned. Convert your designs for free with StitchSwitch.
        </p>
        <a 
          href="/"
          className="inline-block bg-white text-brand-600 px-8 py-3 rounded-xl font-bold hover:bg-brand-50 transition-colors shadow-lg"
        >
          Go to Converter
        </a>
      </div>
    </div>
  );
};

export default ArticleDetail;
