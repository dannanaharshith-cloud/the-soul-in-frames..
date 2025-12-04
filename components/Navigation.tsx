
import React from 'react';
import { ViewState } from '../types';
import { Film, Syringe, FlaskConical, Archive, Factory, FileSearch, ScanFace } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: ViewState.HOME, label: 'The Den', icon: <Film className="w-4 h-4" /> },
    { id: ViewState.STASH, label: 'The Stash', icon: <Archive className="w-4 h-4" /> },
    { id: ViewState.DOSSIERS, label: 'The Dossiers', icon: <FileSearch className="w-4 h-4" /> },
    { id: ViewState.CURATOR, label: 'The Fix', icon: <Syringe className="w-4 h-4" /> },
    { id: ViewState.ANALYSIS, label: 'The Lab', icon: <FlaskConical className="w-4 h-4" /> },
    { id: ViewState.FACTORY, label: 'The Factory', icon: <Factory className="w-4 h-4" /> },
    { id: ViewState.LENS, label: 'The Lens', icon: <ScanFace className="w-4 h-4" /> },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-cinema-900/90 backdrop-blur-md border-b border-cinema-700 h-16 flex items-center justify-between px-4 lg:px-12 overflow-x-auto scrollbar-hide">
      <div 
        className="flex items-center space-x-2 cursor-pointer group flex-shrink-0 mr-8"
        onClick={() => setView(ViewState.HOME)}
      >
        <div className="w-8 h-8 border border-cinema-gold rounded-full flex items-center justify-center bg-cinema-800 group-hover:bg-cinema-gold transition-colors duration-300">
          <span className="text-cinema-gold group-hover:text-cinema-900 font-serif font-bold text-lg">S</span>
        </div>
        <span className="hidden md:inline font-display font-bold text-xl tracking-widest text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300">
          SOUL<span className="text-cinema-gold">IN</span>FRAMES
        </span>
      </div>

      <div className="flex items-center space-x-1 sm:space-x-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-sm transition-all duration-300 border border-transparent whitespace-nowrap ${
              currentView === item.id
                ? 'text-cinema-gold border-cinema-gold/30 bg-cinema-800'
                : 'text-gray-400 hover:text-white hover:border-cinema-700'
            }`}
          >
            {item.icon}
            <span className="hidden lg:inline font-sans uppercase text-xs tracking-wider">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
