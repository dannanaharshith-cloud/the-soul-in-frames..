import React, { useState, useRef, useEffect } from 'react';
import { getCuratedRecommendations } from '../services/gemini';
import { MovieRecommendation } from '../types';
import { Sparkles, Film, Loader2, Syringe } from 'lucide-react';
import VoiceInput from './VoiceInput';

const Curator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [recommendations, setRecommendations] = useState<MovieRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Restore state
  useEffect(() => {
    const cached = sessionStorage.getItem('curator_state');
    if (cached) {
        const { prompt: sPrompt, recommendations: sRecs, hasSearched: sHas } = JSON.parse(cached);
        setPrompt(sPrompt);
        setRecommendations(sRecs);
        setHasSearched(sHas);
    }
  }, []);

  // Save state
  useEffect(() => {
      sessionStorage.setItem('curator_state', JSON.stringify({ prompt, recommendations, hasSearched }));
  }, [prompt, recommendations, hasSearched]);

  const handleCurate = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setHasSearched(true);
    setRecommendations([]); // Clear previous
    
    const recs = await getCuratedRecommendations(prompt);
    setRecommendations(recs);
    setIsLoading(false);
  };

  useEffect(() => {
    if (recommendations.length > 0 && resultsRef.current && !isLoading) {
        resultsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [recommendations, isLoading]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 lg:px-24 bg-cinema-900 text-gray-100">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h2 className="font-display text-4xl text-cinema-gold">Choose Your Rush</h2>
          <p className="font-serif text-lg text-gray-400 italic">
            What kind of trip do you need? A melancholic downer? A cerebral hallucinogen? 
          </p>
        </div>

        {/* Input Area */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'I need a dosage of 80s neon noir to numb the pain' or 'Something to induce a state of paranoia'..."
            className="w-full bg-cinema-800 border border-cinema-700 text-gray-100 p-6 rounded-sm focus:outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold transition-all duration-300 font-serif text-lg min-h-[160px] resize-none placeholder-gray-600"
          />
          <VoiceInput 
            className="absolute bottom-4 left-4" 
            onSpeech={(text) => setPrompt(prev => prev + " " + text)} 
          />
          <div className="absolute bottom-4 right-4">
            <button
              onClick={handleCurate}
              disabled={isLoading || !prompt.trim()}
              className={`flex items-center space-x-2 px-6 py-3 rounded-sm transition-all duration-300 font-sans uppercase tracking-wider text-sm font-bold ${
                isLoading || !prompt.trim()
                  ? 'bg-cinema-700 text-gray-500 cursor-not-allowed'
                  : 'bg-cinema-gold text-cinema-900 hover:bg-white'
              }`}
            >
              {isLoading ? (
                <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Distilling...</span>
                </>
              ) : (
                <>
                    <Syringe className="w-4 h-4" />
                    <span>Synthesize</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        <div ref={resultsRef} className="space-y-8">
            {isLoading && !recommendations.length && (
                <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
                    <Film className="w-12 h-12 text-cinema-700" />
                    <p className="font-mono text-cinema-500 text-xs uppercase tracking-widest">Preparing dosage...</p>
                </div>
            )}

            {recommendations.map((rec, index) => (
                <div 
                    key={index} 
                    className="group relative bg-cinema-800 border border-cinema-700 p-8 rounded-sm hover:border-cinema-gold/50 transition-colors duration-500"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span className="font-display text-6xl font-bold text-white">{index + 1}</span>
                    </div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row gap-8">
                        {/* Abstract Poster Placeholder */}
                        <div className="w-full md:w-32 h-48 bg-cinema-900 flex-shrink-0 border border-cinema-700 flex items-center justify-center overflow-hidden">
                             <img 
                                src={`https://picsum.photos/seed/${rec.title.replace(/\s/g, '')}/200/300`} 
                                alt="Abstract Poster"
                                className="w-full h-full object-cover opacity-60 filter grayscale group-hover:grayscale-0 transition-all duration-700"
                             />
                        </div>

                        <div className="space-y-4 flex-grow">
                            <div>
                                <h3 className="font-display text-2xl text-white group-hover:text-cinema-gold transition-colors">{rec.title}</h3>
                                <div className="flex items-center space-x-3 text-cinema-silver text-sm font-sans mt-1">
                                    <span>{rec.year}</span>
                                    <span className="w-1 h-1 bg-cinema-500 rounded-full"></span>
                                    <span>{rec.director}</span>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="inline-block px-3 py-1 border border-cinema-700 rounded-full text-xs font-mono uppercase tracking-widest text-cinema-gold mb-2">
                                    Active Ingredient: {rec.essence}
                                </div>
                                <p className="font-serif text-gray-300 leading-relaxed">
                                    {rec.reason}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
            
            {hasSearched && !isLoading && recommendations.length === 0 && (
                 <div className="text-center py-12 border border-dashed border-cinema-700 rounded-sm">
                    <p className="font-serif text-gray-500 italic">The supply is dry. No substances found matching this criteria.</p>
                 </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Curator;