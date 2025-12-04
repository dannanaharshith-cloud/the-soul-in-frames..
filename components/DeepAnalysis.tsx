
import React, { useState, useEffect } from 'react';
import { analyzeFilmSoul } from '../services/gemini';
import { DrugSummary } from '../types';
import { Search, Loader2, FileText, Pill, AlertTriangle, Globe } from 'lucide-react';

const DeepAnalysis: React.FC = () => {
  const [filmTitle, setFilmTitle] = useState('');
  const [language, setLanguage] = useState('English');
  const [summary, setSummary] = useState<DrugSummary | null>(null);
  const [loading, setLoading] = useState(false);

  // Restore state
  useEffect(() => {
    const cached = sessionStorage.getItem('analysis_state');
    if (cached) {
        const { filmTitle: sTitle, language: sLang, summary: sSum } = JSON.parse(cached);
        setFilmTitle(sTitle);
        setLanguage(sLang);
        setSummary(sSum);
    }
  }, []);

  // Save state
  useEffect(() => {
      sessionStorage.setItem('analysis_state', JSON.stringify({ filmTitle, language, summary }));
  }, [filmTitle, language, summary]);


  // Expanded languages list including Telugu
  const languages = [
      'English', 'Telugu', 'Spanish', 'French', 'German', 
      'Italian', 'Hindi', 'Japanese', 'Korean', 'Tamil', 
      'Malayalam', 'Kannada', 'Mandarin'
  ];

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filmTitle.trim()) return;
    
    setLoading(true);
    setSummary(null);
    const result = await analyzeFilmSoul(filmTitle, language);
    setSummary(result);
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 lg:px-12 bg-cinema-900 text-gray-100 flex flex-col items-center">
        <div className="w-full max-w-4xl">
            <div className="text-center mb-12">
                <h2 className="font-display text-4xl text-white mb-2">Drug Summary</h2>
                <p className="font-serif text-cinema-silver italic">Access the case files. Read the full narrative history of the substance in your tongue.</p>
            </div>

            <form onSubmit={handleAnalyze} className="max-w-xl mx-auto mb-12 space-y-4 relative z-10">
                 <div className="flex flex-col md:flex-row gap-2 bg-cinema-800/50 backdrop-blur border border-cinema-700 rounded-sm p-1 focus-within:border-cinema-gold transition-colors">
                     <div className="flex-grow relative">
                        <input 
                            type="text" 
                            value={filmTitle}
                            onChange={(e) => setFilmTitle(e.target.value)}
                            placeholder="Enter substance name (film/series)..."
                            className="w-full bg-transparent py-3 px-4 text-lg font-display placeholder-cinema-700 text-white focus:outline-none"
                        />
                     </div>
                     
                     <div className="flex items-center gap-2">
                        {/* Searchable Language Bar */}
                        <div className="relative flex items-center bg-cinema-900 border-l border-cinema-700 px-3 py-2">
                            <Globe className="w-4 h-4 text-cinema-500 mr-2 flex-shrink-0" />
                            <input 
                                list="language-options"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                placeholder="Language..."
                                className="bg-transparent text-xs text-white focus:outline-none w-24 placeholder-cinema-700"
                            />
                            <datalist id="language-options">
                                {languages.map(lang => (
                                    <option key={lang} value={lang} />
                                ))}
                            </datalist>
                        </div>

                        <button 
                            type="submit"
                            disabled={loading || !filmTitle}
                            className="px-6 py-2 text-cinema-gold hover:text-white disabled:text-cinema-800 transition-colors bg-cinema-900 hover:bg-cinema-800 rounded-sm font-bold uppercase tracking-wider text-xs"
                        >
                            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : "ANALYZE"}
                        </button>
                     </div>
                 </div>
            </form>

            {summary && (
                <div className="animate-fade-in bg-[#f4f4f4] text-black p-1 rounded-sm shadow-2xl relative">
                    {/* Paper Texture Overlay */}
                    <div className="absolute inset-0 pointer-events-none opacity-5 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')]"></div>

                    <div className="border border-gray-300 p-8 lg:p-12 min-h-[600px] relative">
                        
                        {/* Header Stamp */}
                        <div className="absolute top-8 right-8 border-4 border-red-700 text-red-700 px-4 py-1 font-bold uppercase text-xl transform -rotate-12 opacity-80 tracking-widest">
                            CONFIDENTIAL
                        </div>

                        {/* Document Header */}
                        <div className="border-b-2 border-black pb-6 mb-8">
                            <h1 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-tight mb-2">{summary.title}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-mono uppercase tracking-widest text-gray-600">
                                <span className="flex items-center space-x-1">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span>{summary.classification}</span>
                                </span>
                                <span>•</span>
                                <span className="flex items-center space-x-1">
                                    <Pill className="w-4 h-4" />
                                    <span>Active Components: {summary.activeComponents.join(', ')}</span>
                                </span>
                            </div>
                        </div>

                        {/* Content Body */}
                        <div className="font-mono text-sm md:text-base leading-relaxed text-gray-800 space-y-6 max-w-none text-justify">
                            <div className="flex items-center space-x-2 text-gray-500 mb-4">
                                <FileText className="w-4 h-4" />
                                <span className="uppercase text-xs tracking-widest">Narrative Case History ({language})</span>
                            </div>
                            
                            {summary.fullStory.split('\n').map((paragraph, idx) => (
                                paragraph.trim() && <p key={idx}>{paragraph}</p>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="mt-12 pt-6 border-t border-gray-400 flex justify-between items-center text-xs font-mono text-gray-500">
                            <span>REF: {Date.now().toString().slice(-6)}</span>
                            <span>THE SOUL IN FRAMES ARCHIVE</span>
                        </div>

                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default DeepAnalysis;
