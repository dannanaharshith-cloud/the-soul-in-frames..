
import React, { useState, useEffect } from 'react';
import { getPersonProfile, getRealPersonImage, identifyPersonFromImage } from '../services/gemini';
import { PersonProfile } from '../types';
import { Loader2, User, Clapperboard, Camera, Video, AlertCircle, Music } from 'lucide-react';
import VoiceInput from './VoiceInput';
import CameraCapture from './CameraCapture';

const TheDossiers: React.FC = () => {
  const [query, setQuery] = useState('');
  const [roleType, setRoleType] = useState('Director');
  const [profile, setProfile] = useState<PersonProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  // Restore state
  useEffect(() => {
    const cached = sessionStorage.getItem('dossiers_state');
    if (cached) {
      const { query: sQuery, roleType: sRole, profile: sProfile, hasSearched: sHasSearched } = JSON.parse(cached);
      setQuery(sQuery);
      setRoleType(sRole);
      setProfile(sProfile);
      setHasSearched(sHasSearched);
    }
  }, []);

  // Save state
  useEffect(() => {
    sessionStorage.setItem('dossiers_state', JSON.stringify({
      query,
      roleType,
      profile,
      hasSearched
    }));
  }, [query, roleType, profile, hasSearched]);

  const handleSearch = async (e?: React.FormEvent, searchQuery: string = query) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setProfile(null);
    setQuery(searchQuery); // Ensure UI reflects search
    
    // 1. Get Text Profile
    const result = await getPersonProfile(searchQuery, roleType);
    
    if (result) {
        setProfile(result);
        setLoading(false); // Stop loading UI immediately after text is ready

        // 2. Fetch Real Image (strictly real)
        const imageUrl = await getRealPersonImage(result.name, roleType);
        
        if (imageUrl) {
            setProfile(prev => prev ? { ...prev, imageUrl } : null);
        }
    } else {
        setLoading(false);
    }
  };

  const handlePhotoCaptured = async (base64Image: string) => {
      setLoading(true);
      setHasSearched(false);
      
      const identityResult = await identifyPersonFromImage(base64Image);
      
      if (identityResult) {
          setQuery(identityResult.name);
          // Auto-select role if possible, but mainly fix the type error
          handleSearch(undefined, identityResult.name);
      } else {
          setLoading(false);
          alert("Could not identify a famous cinema personality in the image.");
      }
  };

  const roles = [
    { label: 'Director', icon: <Clapperboard className="w-4 h-4" /> },
    { label: 'Actor/Actress', icon: <User className="w-4 h-4" /> },
    { label: 'Cinematographer', icon: <Camera className="w-4 h-4" /> },
    { label: 'Music Director', icon: <Music className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 lg:px-12 bg-cinema-900 text-gray-100 overflow-x-hidden">
      <style>{`
        @keyframes smokeRise {
          0% { transform: translateY(0) scale(1) translateX(0); opacity: 0; }
          20% { opacity: 0.6; }
          100% { transform: translateY(-80px) scale(3) translateX(-20px); opacity: 0; }
        }
        @keyframes emberPulse {
          0%, 100% { box-shadow: 0 0 5px #ff4500, inset 0 0 10px #ff4500; background-color: #331111; }
          50% { box-shadow: 0 0 15px #ff6b35, inset 0 0 20px #ff8c00; background-color: #ff4500; }
        }
        @keyframes ashBreak {
          0% { transform: rotate(0deg) translateY(0); opacity: 1; }
          20% { transform: rotate(15deg) translateY(5px); }
          40% { transform: rotate(-10deg) translateY(15px); opacity: 1; }
          100% { transform: rotate(90deg) translateY(120px); opacity: 0; }
        }
        @keyframes textureGrain {
          0% { background-position: 0 0; }
          100% { background-position: 100% 100%; }
        }
        .smoke-particle {
           position: absolute;
           background: radial-gradient(circle, rgba(200,200,200,0.4) 0%, rgba(100,100,100,0) 70%);
           border-radius: 50%;
           filter: blur(5px);
           pointer-events: none;
        }
        .ash-clump {
           background-image: url("https://www.transparenttextures.com/patterns/asfalt-dark.png");
           background-color: #2a2a2a;
        }
        .cork-texture {
            background-color: #e39c46;
            background-image: url("https://www.transparenttextures.com/patterns/cork-board.png");
        }
      `}</style>

      {showCamera && (
        <CameraCapture 
            onCapture={handlePhotoCaptured} 
            onClose={() => setShowCamera(false)} 
        />
      )}

      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h2 className="font-display text-4xl text-cinema-gold">The Dossiers</h2>
          <p className="font-serif text-lg text-gray-400 italic">
            Investigate the suppliers. Trace the source of the hallucination.
          </p>
        </div>

        {/* REALISTIC CIGARETTE SEARCH */}
        <div className="max-w-3xl mx-auto py-12 relative">
            <form onSubmit={(e) => handleSearch(e)} className="relative flex flex-col items-center justify-center">
                
                {/* Smoke Container */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-24 w-full h-32 overflow-visible pointer-events-none z-0">
                     {/* Generating random smoke particles */}
                     <div className="absolute left-[45%] bottom-0 w-8 h-8 smoke-particle animate-[smokeRise_3s_infinite_ease-out]"></div>
                     <div className="absolute left-[50%] bottom-[-10px] w-10 h-10 smoke-particle animate-[smokeRise_4s_infinite_ease-out_0.5s]"></div>
                     <div className="absolute left-[52%] bottom-[-5px] w-6 h-6 smoke-particle animate-[smokeRise_2.5s_infinite_ease-out_1s]"></div>
                     {loading && (
                        <>
                           <div className="absolute left-[48%] bottom-[-15px] w-12 h-12 smoke-particle animate-[smokeRise_1.5s_infinite_ease-out]"></div>
                           <div className="absolute left-[50%] bottom-0 w-14 h-14 smoke-particle animate-[smokeRise_2s_infinite_ease-out_0.2s]"></div>
                        </>
                     )}
                </div>

                {/* The Cigarette Object */}
                <div className="relative flex items-center h-14 w-full max-w-[600px] drop-shadow-2xl z-10 transition-transform duration-300 hover:scale-[1.02]">
                    
                    {/* 1. The Ash Tip (Burning End) */}
                    <div className="relative z-20 flex-shrink-0">
                        {/* The Ash Cylinder */}
                        <div className="w-10 h-14 rounded-l-md ash-clump relative overflow-hidden border-r border-gray-600/50">
                             {/* Cracks in ash */}
                             <div className="absolute inset-0 opacity-50 bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,#000_3px)]"></div>
                             
                             {/* The Cherry (Glowing Ember) */}
                             <div 
                                className={`absolute right-0 top-1/2 -translate-y-1/2 w-3 h-10 blur-[2px] transition-all duration-300 ${loading ? 'animate-[emberPulse_0.5s_infinite]' : 'bg-[#552211]'}`}
                                style={{ borderRadius: '50% 0 0 50%' }}
                             ></div>
                        </div>

                        {/* Falling Ash Particles (Triggered on load) */}
                        {loading && (
                           <>
                             <div className="absolute top-full right-0 w-4 h-4 bg-gray-300 rounded-sm ash-clump animate-[ashBreak_1.5s_linear_infinite] origin-top-right z-0"></div>
                             <div className="absolute top-full right-2 w-2 h-2 bg-gray-400 rounded-full ash-clump animate-[ashBreak_2s_linear_infinite_0.5s] origin-top z-0"></div>
                           </>
                        )}
                    </div>

                    {/* 2. The Paper (Tobacco Rod / Input) */}
                    <div 
                        className="h-14 bg-[#f4f4f4] relative flex-grow overflow-hidden transition-all duration-[4000ms] ease-linear border-t border-b border-gray-300 shadow-inner flex items-center"
                        style={{ 
                            maxWidth: loading ? '15%' : '100%',
                            backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(0,0,0,0.03) 20px)' // Cigarette paper ribs
                        }}
                    >
                        <input 
                            type="text" 
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={loading ? "" : "ENTER NAME..."}
                            className="w-full h-full bg-transparent text-gray-800 px-6 font-mono text-xl uppercase tracking-widest focus:outline-none placeholder-gray-400 relative z-10 pr-20"
                            disabled={loading}
                        />

                        {/* Audio Input - Hidden when loading */}
                        {!loading && (
                            <div className="absolute right-2 z-20 flex items-center space-x-2">
                                <VoiceInput 
                                    className="text-gray-500 hover:text-black" 
                                    onSpeech={(txt) => setQuery(txt)} 
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowCamera(true)}
                                    className="text-gray-500 hover:text-black transition-colors"
                                    title="Identify via Camera"
                                >
                                    <Camera className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                        
                        {/* Branding Text on Paper */}
                        {!loading && !query && (
                            <div className="absolute right-20 top-1/2 -translate-y-1/2 opacity-20 pointer-events-none">
                                <span className="font-serif text-[10px] text-cinema-gold uppercase tracking-[0.2em] -rotate-90 block">Soul Frames</span>
                            </div>
                        )}

                        {/* Burn Line Gradient Overlay */}
                        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/80 via-[#3d1e11]/50 to-transparent pointer-events-none"></div>
                    </div>

                    {/* 3. The Filter (Button) */}
                    <button 
                        type="submit"
                        disabled={loading || !query}
                        className="h-14 w-40 cork-texture relative flex-shrink-0 z-20 flex items-center justify-center group overflow-hidden border-l-4 border-[#C67F37]/50 rounded-r-md shadow-lg"
                    >
                         {/* Filter Paper Seam */}
                         <div className="absolute left-4 top-0 bottom-0 w-[1px] bg-[#a66a2e]/50"></div>
                         
                         {/* Tipping Paper Texture Overlay */}
                         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-10"></div>

                         {/* Text/State */}
                         <span className={`relative z-10 font-bold uppercase tracking-widest text-xs text-[#5d3a1a] group-hover:text-[#3d220a] transition-all flex items-center gap-2 ${loading ? 'animate-pulse' : ''}`}>
                             {loading ? 'Inhaling...' : 'Ignite'}
                         </span>
                    </button>
                </div>

                <div className="mt-8 text-center opacity-60">
                     <p className="text-[10px] font-mono text-cinema-gold uppercase tracking-[0.3em]">
                        {loading ? "Burning the archives..." : "Warning: content may be habit forming"}
                     </p>
                </div>
            </form>

            <div className="flex justify-center space-x-4 flex-wrap gap-y-2 mt-8">
                {roles.map((role) => (
                    <button
                        key={role.label}
                        onClick={() => setRoleType(role.label)}
                        className={`flex items-center space-x-2 px-4 py-2 border rounded-sm transition-all duration-300 text-xs uppercase tracking-widest ${
                            roleType === role.label 
                            ? 'bg-cinema-700 border-cinema-gold text-cinema-gold' 
                            : 'border-cinema-700 text-gray-500 hover:border-gray-400'
                        }`}
                    >
                        {role.icon}
                        <span>{role.label}</span>
                    </button>
                ))}
            </div>
        </div>

        {/* Results */}
        {loading ? (
             <div className="h-96"></div> // Spacer to keep layout stable during animation
        ) : profile ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-slide-up-fade">
                {/* Profile Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-cinema-800 border border-cinema-gold/30 p-8 text-center space-y-6 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cinema-gold to-transparent opacity-50"></div>
                        
                        <div className="w-64 h-80 mx-auto bg-black border-4 border-white shadow-2xl transform -rotate-2 hover:rotate-0 transition-transform duration-500 overflow-hidden relative">
                             {/* Polaroid Style Frame */}
                             <div className="absolute bottom-0 left-0 right-0 h-16 bg-white z-10 flex items-center justify-center">
                                 <span className="font-handwriting text-black font-bold transform rotate-1 opacity-80">CASE #{(Math.random() * 10000).toFixed(0)}</span>
                             </div>
                             
                             {profile.imageUrl ? (
                                <img src={profile.imageUrl} alt={profile.name} className="w-full h-full object-cover" />
                             ) : (
                                <div className="text-cinema-700 w-full h-full flex flex-col items-center justify-center bg-gray-900">
                                    <User className="w-16 h-16 mb-2" />
                                    <span className="text-[10px] uppercase font-mono text-gray-500">No Visual Found</span>
                                </div>
                             )}
                        </div>
                        
                        <div>
                            <h3 className="font-display text-2xl text-white uppercase tracking-wider">{profile.name}</h3>
                            <p className="text-cinema-gold font-mono text-xs uppercase mt-2 tracking-widest">{profile.primaryRole}</p>
                        </div>

                        <div className="text-left bg-cinema-900/50 p-4 border border-cinema-700/50">
                            <h4 className="text-[10px] font-mono uppercase text-gray-500 mb-2">Modus Operandi (Style)</h4>
                            <p className="font-serif text-sm text-gray-300 italic leading-relaxed">
                                "{profile.modusOperandi}"
                            </p>
                        </div>
                    </div>
                </div>

                {/* Filmography List */}
                <div className="lg:col-span-2 bg-cinema-800 border border-cinema-700 rounded-sm overflow-hidden flex flex-col max-h-[800px]">
                    <div className="p-6 border-b border-cinema-700 bg-cinema-800 sticky top-0 z-10">
                        <h3 className="font-display text-xl text-white">Complete Record (Filmography)</h3>
                    </div>
                    
                    <div className="overflow-y-auto p-0 scrollbar-hide">
                        <table className="w-full text-left">
                            <thead className="bg-cinema-900 text-xs font-mono uppercase text-cinema-500 tracking-widest">
                                <tr>
                                    <th className="px-6 py-4 font-normal">Year</th>
                                    <th className="px-6 py-4 font-normal">Title</th>
                                    <th className="px-6 py-4 font-normal">Role</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-cinema-700">
                                {profile.filmography.map((film, idx) => (
                                    <tr key={idx} className="hover:bg-cinema-700/30 transition-colors group">
                                        <td className="px-6 py-4 font-mono text-sm text-cinema-gold/70">{film.year}</td>
                                        <td className="px-6 py-4 font-display text-lg text-gray-200 group-hover:text-white transition-colors">
                                            {film.title}
                                        </td>
                                        <td className="px-6 py-4 font-sans text-sm text-gray-400 italic">{film.role}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {profile.filmography.length === 0 && (
                            <div className="p-8 text-center text-gray-500 italic">
                                No records found.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        ) : hasSearched && (
            <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
                <AlertCircle className="w-12 h-12 text-cinema-gold" />
                <p className="font-serif italic text-lg">Subject not found in the archives.</p>
            </div>
        )}

      </div>
    </div>
  );
};

export default TheDossiers;
