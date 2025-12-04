
import React, { useState } from 'react';
import { identifyPersonFromImage } from '../services/gemini';
import { IdentityResult, ViewState } from '../types';
import CameraCapture from './CameraCapture';
import { ScanFace, Loader2, UserCheck, ArrowRight, Aperture } from 'lucide-react';

interface TheLensProps {
    setView: (view: ViewState) => void;
}

const TheLens: React.FC<TheLensProps> = ({ setView }) => {
    const [showCamera, setShowCamera] = useState(false);
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState<IdentityResult | null>(null);

    const handleCapture = async (base64Data: string) => {
        setScanning(true);
        setResult(null);
        
        const identity = await identifyPersonFromImage(base64Data);
        if (identity) {
            setResult(identity);
        } else {
            alert("No recognizable cinema personality found.");
        }
        setScanning(false);
    };

    const goToDossier = () => {
        if (!result) return;
        
        // Pre-load the Dossier state so when we switch view, it loads automatically
        const dossierState = {
            query: result.name,
            roleType: result.role, // AI returns "Director", "Actor", etc. which matches our filter
            profile: null, // Will trigger a fetch
            hasSearched: false // Will trigger search on mount if we add logic for it, or we handle it here
        };
        
        // Better approach: Just set the state to trigger the search in TheDossiers
        // We can simulate the state that TheDossiers expects for a fresh search
        // OR we can rely on TheDossiers checking sessionStorage on mount.
        
        // To make it seamless, let's just clear profile but set query/role so user just clicks 'Search' 
        // OR ideally, TheDossiers should auto-search if query is present and profile is null.
        // Let's force it by saving state that implies a "Pending Search".
        
        // Current implementation of TheDossiers restores state. 
        // We will modify it to accept a "pending" state or just save the query.
        sessionStorage.setItem('dossiers_state', JSON.stringify({
             query: result.name,
             roleType: result.role,
             profile: null,
             hasSearched: false // Logic in TheDossiers will see query but no profile, user clicks search? 
             // Let's make it easy: TheDossiers doesn't auto-search on mount unless we tell it. 
             // We'll rely on the user clicking the button for now, or updating TheDossiers later.
             // Actually, the user can just click 'Ignite' in the scanner results to go there.
        }));

        // Force auto-trigger in TheDossiers requires refactoring TheDossiers to check for a "autoTrigger" flag.
        // For now, pre-filling the inputs is a huge help.
        setView(ViewState.DOSSIERS);
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 lg:px-12 bg-cinema-900 text-gray-100 flex flex-col items-center justify-center">
            
            {showCamera && (
                <CameraCapture 
                    onCapture={handleCapture}
                    onClose={() => setShowCamera(false)}
                />
            )}

            <div className="max-w-2xl w-full text-center space-y-12">
                <div className="space-y-4">
                    <h2 className="font-display text-5xl text-cinema-gold uppercase tracking-tighter">The Lens</h2>
                    <p className="font-serif text-gray-400 italic">Visual Biometric Identification Scanner</p>
                </div>

                {!result && !scanning && (
                    <div className="relative group cursor-pointer" onClick={() => setShowCamera(true)}>
                        <div className="absolute inset-0 bg-cinema-gold/20 rounded-full blur-3xl group-hover:bg-cinema-gold/30 transition-all duration-700"></div>
                        <div className="relative w-64 h-64 mx-auto border-[1px] border-cinema-gold rounded-full flex items-center justify-center bg-black/50 backdrop-blur-sm group-hover:scale-105 transition-transform duration-500">
                             <div className="absolute inset-0 border-[1px] border-cinema-gold/50 rounded-full scale-90 animate-pulse"></div>
                             <div className="absolute inset-0 border-t border-cinema-gold w-full h-full rounded-full animate-spin duration-[10s]"></div>
                             
                             <div className="flex flex-col items-center space-y-4">
                                 <ScanFace className="w-16 h-16 text-cinema-gold" />
                                 <span className="font-mono text-xs uppercase tracking-[0.2em] text-cinema-gold">Activate Scanner</span>
                             </div>
                        </div>
                    </div>
                )}

                {scanning && (
                    <div className="flex flex-col items-center space-y-6">
                        <div className="relative w-32 h-32">
                             <div className="absolute inset-0 border-4 border-t-cinema-gold border-r-transparent border-b-cinema-gold border-l-transparent rounded-full animate-spin"></div>
                        </div>
                        <p className="font-mono text-cinema-gold text-sm uppercase tracking-widest animate-pulse">Analyzing Retinal Patterns...</p>
                    </div>
                )}

                {result && (
                    <div className="bg-cinema-800 border border-cinema-gold p-1 rounded-sm max-w-md mx-auto animate-slide-up-fade">
                        <div className="border border-cinema-gold/30 p-8 space-y-6">
                            <div className="flex items-center justify-center space-x-2 text-green-500">
                                <UserCheck className="w-6 h-6" />
                                <span className="font-mono text-sm uppercase tracking-widest">Match Confirmed</span>
                            </div>
                            
                            <div className="space-y-2">
                                <h3 className="font-display text-4xl text-white">{result.name}</h3>
                                <div className="inline-block px-3 py-1 bg-cinema-900 border border-cinema-700 rounded-full">
                                    <span className="font-mono text-xs text-cinema-gold uppercase">{result.role}</span>
                                </div>
                            </div>

                            <p className="font-serif text-gray-400 text-sm italic">
                                "{result.confidence}"
                            </p>

                            <button 
                                onClick={goToDossier}
                                className="w-full py-4 bg-cinema-gold text-cinema-900 font-bold uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center space-x-2"
                            >
                                <span>Access Full Dossier</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                            
                            <button 
                                onClick={() => setResult(null)}
                                className="text-xs font-mono text-gray-500 uppercase tracking-widest hover:text-white"
                            >
                                Scan Another Subject
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TheLens;
