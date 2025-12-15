import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  // Schema.org JSON-LD for BreadcrumbList
  // This helps Google display the path in search results: Home > Converter > DST to PES
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://stitchswitch.netlify.app/"
      },
      ...items.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 2,
        "name": item.label,
        "item": `https://stitchswitch.netlify.app${item.href}`
      }))
    ]
  };

  return (
    <nav className="flex mb-6" aria-label="Breadcrumb">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ol className="inline-flex items-center space-x-1 md:space-x-3 flex-wrap">
        <li className="inline-flex items-center">
          <a href="/" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors">
            <Home size={14} className="mr-2" />
            Home
          </a>
        </li>
        {items.map((item, index) => (
          <li key={index}>
            <div className="flex items-center">
              <ChevronRight size={16} className="text-slate-400 shrink-0" />
              <a 
                href={item.href} 
                className={`ml-1 text-sm font-medium md:ml-2 truncate max-w-[150px] md:max-w-none ${
                  index === items.length - 1 
                    ? 'text-slate-900 pointer-events-none' 
                    : 'text-slate-500 hover:text-brand-600 transition-colors'
                }`}
                aria-current={index === items.length - 1 ? 'page' : undefined}
              >
                {item.label}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;