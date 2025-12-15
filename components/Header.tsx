
import React, { useState } from 'react';
import { FileDigit, Menu, X as CloseIcon } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onNavigate: (tab: any) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, view: string) => {
    // Only intercept if it's a programmatic navigation, otherwise let browser handle standard links
    // But for this app architecture, we mostly rely on the parent's router or standard hrefs
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <a 
            href="/"
            className="flex items-center gap-2 cursor-pointer" 
          >
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-sm">
              <FileDigit className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">
              StitchSwitch
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex gap-8">
            <a 
              href="/"
              className={`text-sm font-medium transition-colors ${activeTab === 'home' ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Home
            </a>
            <a 
              href="/formats"
              className={`text-sm font-medium transition-colors ${activeTab === 'formats' ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Formats
            </a>
            <a 
              href="/machines"
              className={`text-sm font-medium transition-colors ${activeTab === 'machines' ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Machines
            </a>
            <a 
              href="/routes"
              className={`text-sm font-medium transition-colors ${activeTab === 'routes' ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Converters
            </a>
            <a 
              href="/learn"
              className={`text-sm font-medium transition-colors ${activeTab === 'learn' || activeTab === 'article-detail' ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Blog
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              {isMenuOpen ? <CloseIcon size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200">
          <div className="px-4 pt-2 pb-4 space-y-1">
            <a href="/" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Home</a>
            <a href="/formats" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Formats</a>
            <a href="/machines" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Machines</a>
            <a href="/routes" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Converters</a>
            <a href="/learn" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50">Blog</a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
