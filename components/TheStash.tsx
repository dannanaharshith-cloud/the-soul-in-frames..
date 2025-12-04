import React, { useState, useEffect } from 'react';
import { getInventory } from '../services/gemini';
import { MovieItem } from '../types';
import { Search, Star, PlayCircle, Loader2, Plus, AlertCircle, Users, Music, Briefcase } from 'lucide-react';
import VoiceInput from './VoiceInput';

const TheStash: React.FC = () => {
  const [inventory, setInventory] = useState<MovieItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Restore state from session storage on mount
  useEffect(() => {
    const cachedData = sessionStorage.getItem('stash_state');
    if (cachedData) {
      const { inventory: savedInventory, searchQuery: savedQuery, hasSearched: savedHasSearched } = JSON.parse(cachedData);
      setInventory(savedInventory);
      setSearchQuery(savedQuery);
      setHasSearched(savedHasSearched);
    } else {
      // Initial load of top rated if no cache
      fetchInventory();
    }
  }, []);

  // Save state to session storage whenever it changes
  useEffect(() => {
    sessionStorage.setItem('stash_state', JSON.stringify({
      inventory,
      searchQuery,
      hasSearched
    }));
  }, [inventory, searchQuery, hasSearched]);

  const fetchInventory = async (query?: string) => {
    setLoading(true);
    setHasSearched(!!query);
    const items = await getInventory(query);
    setInventory(items);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchInventory(searchQuery);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 lg:px-12 bg-cinema-900 text-gray-100">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-cinema-700 pb-8">
          <div>
            <h2 className="font-display text-4xl text-white">The Stash</h2>
            <p className="font-serif text-cinema-silver mt-2 italic">Top shelf inventory. Movies, Series, and Documentaries.</p>
          </div>
          
          <form onSubmit={handleSearch} className="w-full md:w-96 relative">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films or series..."
              className="w-full bg-cinema-800 border border-cinema-700 rounded-sm py-3 px-4 pl-10 pr-10 text-white focus:border-cinema-gold focus:outline-none transition-colors placeholder-gray-600"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
            <VoiceInput className="absolute right-3 top-1/2 -translate-y-1/2" onSpeech={(txt) => setSearchQuery(txt)} />
          </form>
        </div>

        {/* Grid */}
        {loading ? (
           <div className="flex items-center justify-center py-32 flex-col space-y-4">
             <Loader2 className="w-12 h-12 text-cinema-gold animate-spin" />
             <p className="text-cinema-500 font-mono text-xs uppercase tracking-widest">Raiding the archives...</p>
           </div>
        ) : (
          <>
            {inventory.length === 0 && hasSearched ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
                    <AlertCircle className="w-12 h-12 text-cinema-gold" />
                    <p className="font-serif italic text-lg">Supply exhausted. No matches found for "{searchQuery}".</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {inventory.map((movie) => (
                    <div key={movie.id} className="group bg-cinema-800 border border-cinema-700 rounded-sm overflow-hidden hover:border-cinema-gold/50 transition-all duration-300 flex flex-col h-full">
                        {/* Poster Area */}
                        <div className="relative aspect-[2/3] overflow-hidden bg-black">
                        <img 
                            // Use realPosterUrl if available and valid, otherwise fallback to placeholder
                            src={movie.realPosterUrl && movie.realPosterUrl.length > 10 ? movie.realPosterUrl : movie.posterPlaceholder} 
                            alt={movie.title}
                            className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700 grayscale group-hover:grayscale-0"
                            onError={(e) => {
                                // Fallback if the real URL is broken
                                (e.target as HTMLImageElement).src = movie.posterPlaceholder;
                            }}
                        />
                        <div className="absolute top-2 right-2 bg-cinema-900/90 backdrop-blur-sm border border-cinema-gold px-2 py-1 flex items-center space-x-1">
                            <Star className="w-3 h-3 text-cinema-gold fill-current" />
                            <span className="text-cinema-gold text-xs font-bold">{movie.rating}</span>
                        </div>
                        </div>

                        {/* Content */}
                        <div className="p-4 flex flex-col flex-grow space-y-3">
                            <div>
                                <h3 className="font-display text-lg text-white group-hover:text-cinema-gold transition-colors line-clamp-1">{movie.title}</h3>
                                <p className="text-xs text-cinema-silver">{movie.year} • {movie.director}</p>
                            </div>

                            {/* Credits Section */}
                            <div className="text-[10px] space-y-1 text-gray-400 border-t border-cinema-700/50 pt-2">
                                <div className="flex items-start space-x-2">
                                    <Users className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                    <span className="line-clamp-1">{movie.cast?.join(', ') || 'Cast unavailable'}</span>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <Music className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                    <span className="line-clamp-1">{movie.music || 'Music unavailable'}</span>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <Briefcase className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                    <span className="line-clamp-1">{movie.producer || 'Producer unavailable'}</span>
                                </div>
                            </div>
                            
                            <p className="font-serif text-sm text-gray-400 line-clamp-3 flex-grow italic mt-2">
                                "{movie.synopsis}"
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t border-cinema-700/50 mt-auto">
                                <a 
                                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + " " + movie.year + " trailer")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center space-x-2 text-xs text-gray-400 hover:text-white uppercase tracking-wider transition-colors"
                                >
                                <PlayCircle className="w-4 h-4" />
                                <span>Sample</span>
                                </a>
                                <button className="text-cinema-gold hover:text-white transition-colors" title="Add to Factory">
                                <Plus className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                    ))}
                </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TheStash;