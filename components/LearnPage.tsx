
import React from 'react';
import { articles } from '../data/articles';
import { Calendar, User, ArrowRight, BookOpen } from 'lucide-react';

interface LearnPageProps {
  onNavigate: (view: string, param?: string) => void;
}

const LearnPage: React.FC<LearnPageProps> = ({ onNavigate }) => {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="text-center max-w-3xl mx-auto mb-16 pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wide mb-6">
          <BookOpen size={14} className="fill-brand-700" />
          The StitchSwitch Blog
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
          Embroidery 
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-accent-600">
            &nbsp;Insights
          </span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Expert guides, troubleshooting tips, and deep dives into the world of digital embroidery files.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.map((article) => (
          <article 
            key={article.slug}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full group"
          >
            {/* Image Banner */}
            <div className="h-48 w-full relative overflow-hidden bg-slate-100">
              {article.coverImage ? (
                <img 
                  src={article.coverImage} 
                  alt={article.imageAlt || article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy" // Lazy load list images
                />
              ) : (
                <div className={`h-full w-full bg-gradient-to-br from-brand-500 to-accent-600 flex items-center justify-center`}>
                  <BookOpen className="text-white/20 w-16 h-16" />
                </div>
              )}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                 {article.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="px-2 py-1 bg-white/90 backdrop-blur text-slate-700 text-[10px] font-bold uppercase rounded tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col">
              <h2 className="text-xl font-bold text-slate-900 mb-3 leading-tight group-hover:text-brand-600 transition-colors">
                <a href={`/learn/${article.slug}`}>
                  {article.title}
                </a>
              </h2>

              <p className="text-slate-600 text-sm mb-6 flex-1 line-clamp-3">
                {article.excerpt}
              </p>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-6 border-t border-slate-100 mt-auto">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><User size={12} /> {article.author}</span>
                  <span className="flex items-center gap-1"><Calendar size={12} /> {article.publishedDate}</span>
                </div>
                <a 
                  href={`/learn/${article.slug}`}
                  className="flex items-center gap-1 font-bold text-brand-600 hover:text-brand-800 transition-colors"
                >
                  Read <ArrowRight size={12} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default LearnPage;
