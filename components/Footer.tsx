
import React from 'react';
import { formats } from '../data/formats';
import { machines } from '../data/machines';
import { FileDigit, Github, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Column */}
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <FileDigit className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                StitchSwitch
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              The internet's most comprehensive embroidery file converter. 
              Supports 45+ formats including DST, PES, JEF, and VP3.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Twitter size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Github size={20} /></a>
            </div>
          </div>

          {/* Popular Formats */}
          <div>
            <h3 className="text-white font-semibold mb-4">Popular Formats</h3>
            <ul className="space-y-2 text-sm">
              {formats.slice(0, 6).map(f => (
                <li key={f.slug}>
                  <a href={`/format/${f.slug}`} className="hover:text-brand-400 transition-colors">
                    {f.name} ({f.extensions[0]})
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Machine Brands */}
          <div>
            <h3 className="text-white font-semibold mb-4">Compatible Machines</h3>
            <ul className="space-y-2 text-sm">
              {machines.slice(0, 6).map(m => (
                <li key={m.brand}>
                  <a href={`/machine/${m.brand.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-brand-400 transition-colors">
                    {m.brand}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal / Info */}
          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/learn" className="hover:text-brand-400">Blog & Guides</a></li>
              <li><a href="/about" className="hover:text-brand-400">About Us</a></li>
              <li><a href="/privacy" className="hover:text-brand-400">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-brand-400">Terms of Service</a></li>
              <li><a href="/dmca" className="hover:text-brand-400">DMCA Policy</a></li>
              <li><a href="/contact" className="hover:text-brand-400">Contact</a></li>
              <li><a href="/sitemap.xml" className="hover:text-brand-400">Sitemap</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} StitchSwitch. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
