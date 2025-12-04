
import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Curator from './components/Curator';
import DeepAnalysis from './components/DeepAnalysis';
import TheStash from './components/TheStash';
import TheFactory from './components/TheFactory';
import TheDossiers from './components/TheDossiers';
import TheLens from './components/TheLens';
import { ViewState } from './types';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);

  const renderView = () => {
    switch (currentView) {
      case ViewState.HOME:
        return <Hero setView={setCurrentView} />;
      case ViewState.STASH:
        return <TheStash />;
      case ViewState.DOSSIERS:
        return <TheDossiers />;
      case ViewState.CURATOR:
        return <Curator />;
      case ViewState.ANALYSIS:
        return <DeepAnalysis />;
      case ViewState.FACTORY:
        return <TheFactory />;
      case ViewState.LENS:
        return <TheLens setView={setCurrentView} />;
      default:
        return <Hero setView={setCurrentView} />;
    }
  };

  return (
    <div className="bg-cinema-900 min-h-screen text-white selection:bg-cinema-gold selection:text-cinema-900 overflow-x-hidden">
      {currentView !== ViewState.HOME && (
        <Navigation currentView={currentView} setView={setCurrentView} />
      )}
      <main className="h-full">
        {/* Key prop ensures the div is re-created on view change, triggering the animation */}
        <div key={currentView} className="animate-slide-up-fade">
          {renderView()}
        </div>
      </main>
      
      {/* Subtle grain overlay for cinematic feel */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[100] mix-blend-overlay" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
      </div>
    </div>
  );
}

export default App;
