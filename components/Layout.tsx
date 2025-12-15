
import React from 'react';
import Header from './Header';
import Footer from './Footer';
import AdUnit from './AdUnit';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onNavigate: (tab: any) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onNavigate }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header activeTab={activeTab} onNavigate={onNavigate} />
      <main className="flex-1 w-full flex flex-col">
        {children}
        
        {/* Bottom Leaderboard Ad - High Visibility before Footer */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-auto">
          <AdUnit slotId="9876543210" label="Sponsored" />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
