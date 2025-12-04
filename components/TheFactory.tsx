import React, { useState, useEffect } from 'react';
import { generateScriptFromPoints, generateVisual, convertImageToStoryboard } from '../services/gemini';
import { Character, StoryboardFrame, ScriptDraft, LocationItem, BudgetItem } from '../types';
import { PenTool, Image as ImageIcon, Users, ClipboardList, Zap, Loader2, Save, Trash2, Plus, FileText, StickyNote, MapPin, Camera, DollarSign, Calculator } from 'lucide-react';
import VoiceInput from './VoiceInput';
import CameraCapture from './CameraCapture';

type Tab = 'RECIPE' | 'HALLUCINATIONS' | 'SUBJECTS' | 'LOGISTICS' | 'NOTEBOOK' | 'LOCATIONS' | 'BUDGET';

const TheFactory: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('RECIPE');

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 lg:px-12 bg-cinema-900 text-gray-100 flex flex-col lg:flex-row gap-8">
      
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-64 flex-shrink-0 space-y-2">
        <h2 className="font-display text-2xl text-cinema-gold mb-6 px-4">The Factory</h2>
        {[
          { id: 'RECIPE', label: 'The Recipe', icon: <PenTool className="w-4 h-4" />, sub: 'Script Writer' },
          { id: 'HALLUCINATIONS', label: 'Hallucinations', icon: <ImageIcon className="w-4 h-4" />, sub: 'Storyboard' },
          { id: 'SUBJECTS', label: 'The Subjects', icon: <Users className="w-4 h-4" />, sub: 'Character Lab' },
          { id: 'LOCATIONS', label: 'Locations', icon: <MapPin className="w-4 h-4" />, sub: 'Scouting' },
          { id: 'BUDGET', label: 'The Budget', icon: <DollarSign className="w-4 h-4" />, sub: 'Ledger' },
          { id: 'LOGISTICS', label: 'Logistics', icon: <ClipboardList className="w-4 h-4" />, sub: 'Call Sheets' },
          { id: 'NOTEBOOK', label: 'The Notebook', icon: <StickyNote className="w-4 h-4" />, sub: 'Idea Storage' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`w-full text-left px-4 py-4 rounded-sm border flex items-center space-x-3 transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-cinema-800 border-cinema-gold text-white'
                : 'bg-transparent border-transparent hover:bg-cinema-800 text-gray-400'
            }`}
          >
            {tab.icon}
            <div>
              <div className="font-display uppercase tracking-widest text-sm">{tab.label}</div>
              <div className="font-mono text-[10px] text-cinema-500">{tab.sub}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-grow bg-cinema-800 border border-cinema-700 rounded-sm min-h-[600px] p-6 lg:p-10 relative overflow-hidden">
        {activeTab === 'RECIPE' && <ScriptWriter />}
        {activeTab === 'HALLUCINATIONS' && <Storyboard />}
        {activeTab === 'SUBJECTS' && <CharacterLab />}
        {activeTab === 'LOCATIONS' && <LocationScout />}
        {activeTab === 'BUDGET' && <BudgetTracker />}
        {activeTab === 'LOGISTICS' && <CallSheet />}
        {activeTab === 'NOTEBOOK' && <Notebook />}
        
        {/* Background watermark */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none">
            <FactoryIcon className="w-96 h-96 text-white" />
        </div>
      </div>
    </div>
  );
};

// --- Sub Components ---

const ScriptWriter: React.FC = () => {
  const [drafts, setDrafts] = useState<ScriptDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [points, setPoints] = useState('');
  const [script, setScript] = useState('');
  const [loading, setLoading] = useState(false);

  // Load drafts from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('factory_scripts');
    if (saved) {
        const parsed = JSON.parse(saved);
        setDrafts(parsed);
        if (parsed.length > 0) {
            loadDraft(parsed[0]);
        } else {
            createNewDraft();
        }
    } else {
        createNewDraft();
    }
  }, []);

  const saveToStorage = (updatedDrafts: ScriptDraft[]) => {
      localStorage.setItem('factory_scripts', JSON.stringify(updatedDrafts));
  };

  const createNewDraft = () => {
      const newDraft: ScriptDraft = {
          id: Date.now().toString(),
          title: 'Untitled Script',
          points: '',
          content: '',
          lastModified: Date.now()
      };
      const updated = [newDraft, ...drafts];
      setDrafts(updated);
      saveToStorage(updated);
      loadDraft(newDraft);
  };

  const loadDraft = (draft: ScriptDraft) => {
      setActiveDraftId(draft.id);
      setTitle(draft.title);
      setPoints(draft.points);
      setScript(draft.content);
  };

  const saveCurrentDraft = () => {
      if (!activeDraftId) return;
      const updated = drafts.map(d => 
          d.id === activeDraftId 
            ? { ...d, title, points, content: script, lastModified: Date.now() } 
            : d
      );
      setDrafts(updated);
      saveToStorage(updated);
  };

  const deleteDraft = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const updated = drafts.filter(d => d.id !== id);
      setDrafts(updated);
      saveToStorage(updated);
      if (activeDraftId === id) {
          if (updated.length > 0) loadDraft(updated[0]);
          else createNewDraft();
      }
  };

  const handleSynthesize = async () => {
    if (!points) return;
    setLoading(true);
    const generated = await generateScriptFromPoints(points);
    setScript(generated);
    setLoading(false);
    // Auto-save after generation
    const updated = drafts.map(d => 
        d.id === activeDraftId 
          ? { ...d, title, points, content: generated, lastModified: Date.now() } 
          : d
    );
    setDrafts(updated);
    saveToStorage(updated);
  };

  return (
    <div className="h-full flex gap-6 relative z-10">
      
      {/* Script List Sidebar */}
      <div className="w-48 flex-shrink-0 border-r border-cinema-700 pr-4 flex flex-col">
          <button 
             onClick={createNewDraft}
             className="w-full flex items-center justify-center space-x-2 bg-cinema-gold text-cinema-900 py-2 px-3 rounded-sm font-bold text-xs uppercase hover:bg-white mb-4 transition-colors"
          >
              <Plus className="w-4 h-4" /> <span>New Script</span>
          </button>
          
          <div className="flex-grow overflow-y-auto space-y-2">
              {drafts.map(draft => (
                  <div 
                    key={draft.id}
                    onClick={() => { saveCurrentDraft(); loadDraft(draft); }}
                    className={`group p-3 rounded-sm cursor-pointer transition-colors border border-transparent ${
                        activeDraftId === draft.id ? 'bg-cinema-700 border-cinema-gold/30' : 'hover:bg-cinema-700/50'
                    }`}
                  >
                      <div className="flex justify-between items-start">
                          <div className="font-sans text-sm font-bold truncate text-gray-200">{draft.title}</div>
                          <button 
                            onClick={(e) => deleteDraft(draft.id, e)}
                            className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                              <Trash2 className="w-3 h-3" />
                          </button>
                      </div>
                      <div className="text-[10px] text-gray-500 mt-1">{new Date(draft.lastModified).toLocaleDateString()}</div>
                  </div>
              ))}
          </div>
      </div>

      {/* Editor Area */}
      <div className="flex-grow flex flex-col space-y-6">
        <div className="flex justify-between items-center relative">
            <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={saveCurrentDraft}
                className="bg-transparent text-2xl font-display text-white focus:outline-none border-b border-transparent focus:border-cinema-gold placeholder-gray-600 w-full pr-10"
                placeholder="Untitled Script"
            />
            <VoiceInput className="absolute right-0 top-1/2 -translate-y-1/2" onSpeech={(txt) => setTitle(prev => prev + " " + txt)} />
        </div>
        <div className="flex justify-end">
             <button 
                onClick={saveCurrentDraft}
                className="flex items-center space-x-2 text-cinema-silver hover:text-cinema-gold text-xs uppercase tracking-widest"
            >
                <Save className="w-4 h-4" /> <span>Save Progress</span>
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow">
            {/* Input Points */}
            <div className="space-y-4 flex flex-col">
                <label className="text-xs font-mono uppercase text-cinema-500 tracking-widest">Active Ingredients (Plot Points)</label>
                <div className="relative flex-grow">
                    <textarea 
                        value={points}
                        onChange={(e) => setPoints(e.target.value)}
                        onBlur={saveCurrentDraft}
                        placeholder="Enter key plot points, source material, or hallucinations here..."
                        className="w-full h-full bg-cinema-900 border border-cinema-700 p-4 text-sm font-sans text-gray-300 focus:border-cinema-gold focus:outline-none resize-none"
                    />
                    <VoiceInput className="absolute bottom-2 right-2 bg-cinema-900 p-1 rounded-full border border-cinema-700" onSpeech={(txt) => setPoints(prev => prev + " " + txt)} />
                </div>
                <button 
                    onClick={handleSynthesize}
                    disabled={loading || !points}
                    className="w-full py-3 bg-cinema-gold text-cinema-900 font-bold uppercase tracking-wider text-xs hover:bg-white transition-colors disabled:opacity-50 flex items-center justify-center space-x-2 flex-shrink-0"
                >
                    {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Zap className="w-4 h-4" />}
                    <span>Synthesize Script</span>
                </button>
            </div>

            {/* Output Script */}
            <div className="space-y-4 flex flex-col">
                <label className="text-xs font-mono uppercase text-cinema-500 tracking-widest">Resulting Compound</label>
                <div className="relative flex-grow">
                    <textarea 
                        value={script}
                        onChange={(e) => setScript(e.target.value)}
                        onBlur={saveCurrentDraft}
                        placeholder="// Script will manifest here..."
                        className="w-full h-full bg-cinema-900 border border-cinema-700 p-8 font-mono text-sm text-gray-300 focus:border-cinema-gold focus:outline-none leading-relaxed"
                    />
                     {/* Allow dictating direct dialogue into script */}
                     <VoiceInput className="absolute bottom-2 right-2 bg-cinema-900 p-1 rounded-full border border-cinema-700" onSpeech={(txt) => setScript(prev => prev + "\n" + txt)} />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const Storyboard: React.FC = () => {
  const [frames, setFrames] = useState<StoryboardFrame[]>([
      { id: '1', description: 'Wide shot, dystopian city skyline at night, neon rain' },
      { id: '2', description: 'Close up, protagonist eyes dilating, intense emotion' }
  ]);
  const [generating, setGenerating] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const handleVisualize = async (frame: StoryboardFrame) => {
      setGenerating(frame.id);
      const url = await generateVisual(frame.description);
      if (url) {
          setFrames(prev => prev.map(f => f.id === frame.id ? { ...f, imageUrl: url } : f));
      }
      setGenerating(null);
  };

  const handlePhotoConverted = async (base64: string) => {
      setGenerating('new');
      const newFrameId = Date.now().toString();
      
      // Temporary placeholder while processing
      setFrames([...frames, { id: newFrameId, description: 'Processing captured reference...', imageUrl: base64 }]);
      
      const storyboardUrl = await convertImageToStoryboard(base64);
      
      if (storyboardUrl) {
          setFrames(prev => prev.map(f => f.id === newFrameId ? { ...f, imageUrl: storyboardUrl, description: 'Captured Reference (Sketch)' } : f));
      } else {
          // Revert or show error
          alert("Failed to convert image to storyboard style.");
      }
      setGenerating(null);
  };

  const addFrame = () => {
      setFrames([...frames, { id: Date.now().toString(), description: '' }]);
  };

  return (
    <div className="h-full relative z-10">
        {showCamera && (
            <CameraCapture 
                onCapture={handlePhotoConverted} 
                onClose={() => setShowCamera(false)} 
            />
        )}

        <div className="flex justify-between items-center mb-6">
            <h3 className="font-display text-2xl text-white">Visual Hallucinations (Storyboard)</h3>
            <div className="flex space-x-2">
                <button 
                    onClick={() => setShowCamera(true)}
                    className="text-xs uppercase border border-cinema-700 text-gray-300 px-4 py-2 hover:bg-cinema-700 transition-colors flex items-center space-x-2"
                >
                    <Camera className="w-4 h-4" /> <span>Snap Reference</span>
                </button>
                <button onClick={addFrame} className="text-xs uppercase border border-cinema-gold text-cinema-gold px-4 py-2 hover:bg-cinema-gold hover:text-cinema-900 transition-colors">
                    + Add Frame
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto max-h-[600px] pr-2 scrollbar-hide">
            {frames.map((frame, idx) => (
                <div key={frame.id} className="bg-cinema-900 border border-cinema-700 p-4 space-y-3">
                    <div className="flex justify-between text-xs text-cinema-500 font-mono">
                        <span>FRAME {idx + 1}</span>
                    </div>
                    
                    <div className="aspect-video bg-black flex items-center justify-center overflow-hidden border border-cinema-800 relative group">
                        {frame.imageUrl ? (
                            <img src={frame.imageUrl} alt="Storyboard" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-cinema-800">
                                <ImageIcon className="w-12 h-12 opacity-20" />
                            </div>
                        )}
                        
                        {(generating === frame.id || (generating === 'new' && frame.description.includes('Processing'))) && (
                             <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                                 <Loader2 className="w-8 h-8 text-cinema-gold animate-spin" />
                             </div>
                        )}
                    </div>

                    <div className="relative">
                        <textarea 
                            value={frame.description}
                            onChange={(e) => setFrames(prev => prev.map(f => f.id === frame.id ? {...f, description: e.target.value} : f))}
                            placeholder="Describe the hallucination..."
                            className="w-full bg-transparent border-b border-cinema-700 text-xs text-gray-300 p-2 pr-8 focus:outline-none focus:border-cinema-gold resize-none h-16"
                        />
                         <VoiceInput 
                            className="absolute bottom-2 right-2" 
                            onSpeech={(txt) => setFrames(prev => prev.map(f => f.id === frame.id ? {...f, description: f.description + " " + txt} : f))} 
                        />
                    </div>

                    <button 
                        onClick={() => handleVisualize(frame)}
                        disabled={!frame.description || generating !== null}
                        className="w-full py-2 bg-cinema-800 hover:bg-cinema-700 text-gray-400 text-xs uppercase tracking-widest transition-colors"
                    >
                        Visualize
                    </button>
                </div>
            ))}
        </div>
    </div>
  );
};

const CharacterLab: React.FC = () => {
  const [character, setCharacter] = useState<Character>({
      id: '1', name: '', archetype: '', traits: ''
  });
  const [loading, setLoading] = useState(false);

  const handleManifest = async () => {
      if (!character.traits) return;
      setLoading(true);
      const desc = `Portrait of a character named ${character.name}, archetype ${character.archetype}. Visual traits: ${character.traits}. Cinematic lighting, detailed.`;
      const url = await generateVisual(desc);
      if (url) {
          setCharacter(prev => ({ ...prev, visualUrl: url }));
      }
      setLoading(false);
  };

  return (
    <div className="h-full relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
            <h3 className="font-display text-2xl text-white">Subject Definition</h3>
            
            <div className="space-y-4">
                <div className="relative">
                    <label className="text-xs font-mono uppercase text-cinema-500">Name</label>
                    <input 
                        type="text" 
                        value={character.name}
                        onChange={(e) => setCharacter({...character, name: e.target.value})}
                        className="w-full bg-cinema-900 border-b border-cinema-700 py-2 text-white focus:outline-none focus:border-cinema-gold pr-8"
                    />
                    <VoiceInput className="absolute right-0 bottom-2" onSpeech={(txt) => setCharacter(c => ({...c, name: c.name + " " + txt}))} />
                </div>
                <div className="relative">
                    <label className="text-xs font-mono uppercase text-cinema-500">Archetype</label>
                    <input 
                        type="text" 
                        value={character.archetype}
                        onChange={(e) => setCharacter({...character, archetype: e.target.value})}
                        className="w-full bg-cinema-900 border-b border-cinema-700 py-2 text-white focus:outline-none focus:border-cinema-gold pr-8"
                    />
                    <VoiceInput className="absolute right-0 bottom-2" onSpeech={(txt) => setCharacter(c => ({...c, archetype: c.archetype + " " + txt}))} />
                </div>
                <div className="relative">
                    <label className="text-xs font-mono uppercase text-cinema-500">Physical Traits & Vibe</label>
                    <textarea 
                        value={character.traits}
                        onChange={(e) => setCharacter({...character, traits: e.target.value})}
                        className="w-full h-32 bg-cinema-900 border border-cinema-700 mt-2 p-3 text-sm text-gray-300 focus:outline-none focus:border-cinema-gold resize-none"
                    />
                    <VoiceInput className="absolute right-2 bottom-2" onSpeech={(txt) => setCharacter(c => ({...c, traits: c.traits + " " + txt}))} />
                </div>
                
                <button 
                    onClick={handleManifest}
                    disabled={loading || !character.traits}
                    className="px-8 py-3 bg-cinema-gold text-cinema-900 font-bold uppercase tracking-wider text-xs hover:bg-white transition-colors flex items-center space-x-2"
                >
                    {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Zap className="w-4 h-4" />}
                    <span>Manifest Subject</span>
                </button>
            </div>
        </div>

        <div className="flex flex-col items-center justify-center bg-black border border-cinema-800 p-4">
            {character.visualUrl ? (
                <img src={character.visualUrl} alt="Character" className="max-h-[400px] object-cover border border-cinema-700" />
            ) : (
                <div className="text-center space-y-4 opacity-30">
                    <Users className="w-24 h-24 mx-auto" />
                    <p className="font-mono text-xs uppercase">Subject Not Manifested</p>
                </div>
            )}
        </div>
    </div>
  );
};

const LocationScout: React.FC = () => {
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('factory_locations');
    if (saved) setLocations(JSON.parse(saved));
    else addNewLocation(); 
  }, []);

  const saveLocations = (items: LocationItem[]) => {
      setLocations(items);
      localStorage.setItem('factory_locations', JSON.stringify(items));
  };

  const addNewLocation = () => {
      const newItem: LocationItem = {
          id: Date.now().toString(),
          name: '',
          setting: 'Interior',
          timeOfDay: 'Night',
          description: ''
      };
      saveLocations([...locations, newItem]);
  };

  const updateLocation = (id: string, field: keyof LocationItem, value: string) => {
      const updated = locations.map(l => l.id === id ? { ...l, [field]: value } : l);
      saveLocations(updated);
  };

  const scoutLocation = async (loc: LocationItem) => {
      if (!loc.description) return;
      setLoadingId(loc.id);
      const prompt = `Cinematic location photography, ${loc.setting}, ${loc.timeOfDay}, ${loc.description}. Photorealistic, detailed texture.`;
      const url = await generateVisual(prompt);
      if (url) {
          const updated = locations.map(l => l.id === loc.id ? { ...l, visualUrl: url } : l);
          saveLocations(updated);
      }
      setLoadingId(null);
  };

  const removeLocation = (id: string) => {
      saveLocations(locations.filter(l => l.id !== id));
  };

  return (
      <div className="h-full relative z-10 overflow-y-auto scrollbar-hide">
          <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-2xl text-white">Location Scouting</h3>
              <button 
                onClick={addNewLocation} 
                className="text-xs uppercase border border-cinema-gold text-cinema-gold px-4 py-2 hover:bg-cinema-gold hover:text-cinema-900 transition-colors flex items-center space-x-2"
              >
                  <Plus className="w-4 h-4" /> <span>Add Location</span>
              </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {locations.map((loc) => (
                  <div key={loc.id} className="bg-cinema-900 border border-cinema-700 p-6 space-y-4 relative group">
                      <button 
                        onClick={() => removeLocation(loc.id)}
                        className="absolute top-4 right-4 text-cinema-700 hover:text-red-500 transition-colors"
                      >
                          <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="relative">
                             <label className="text-[10px] font-mono uppercase text-cinema-500">Location Name</label>
                             <input 
                                type="text" 
                                value={loc.name}
                                onChange={(e) => updateLocation(loc.id, 'name', e.target.value)}
                                className="w-full bg-transparent border-b border-cinema-700 text-white font-bold py-1 focus:border-cinema-gold focus:outline-none pr-6"
                                placeholder="e.g. The Abandoned Warehouse"
                             />
                             <VoiceInput className="absolute right-0 bottom-1" onSpeech={(txt) => updateLocation(loc.id, 'name', loc.name + " " + txt)} />
                          </div>
                          <div>
                              <label className="text-[10px] font-mono uppercase text-cinema-500">Setting / Time</label>
                              <div className="flex space-x-2">
                                  <select 
                                    value={loc.setting}
                                    onChange={(e) => updateLocation(loc.id, 'setting', e.target.value)}
                                    className="bg-cinema-800 text-xs text-white border border-cinema-700 p-1 rounded-sm"
                                  >
                                      <option>Interior</option>
                                      <option>Exterior</option>
                                  </select>
                                  <select 
                                    value={loc.timeOfDay}
                                    onChange={(e) => updateLocation(loc.id, 'timeOfDay', e.target.value)}
                                    className="bg-cinema-800 text-xs text-white border border-cinema-700 p-1 rounded-sm"
                                  >
                                      <option>Day</option>
                                      <option>Night</option>
                                      <option>Magic Hour</option>
                                  </select>
                              </div>
                          </div>
                      </div>

                      <div className="relative">
                          <label className="text-[10px] font-mono uppercase text-cinema-500">Visual Description</label>
                          <textarea 
                             value={loc.description}
                             onChange={(e) => updateLocation(loc.id, 'description', e.target.value)}
                             className="w-full bg-cinema-800 border border-cinema-700 p-3 mt-1 text-sm text-gray-300 h-24 resize-none focus:border-cinema-gold focus:outline-none"
                             placeholder="Describe the textures, lighting, and mood..."
                          />
                          <VoiceInput className="absolute right-2 bottom-2" onSpeech={(txt) => updateLocation(loc.id, 'description', loc.description + " " + txt)} />
                      </div>

                      {/* Visualizer */}
                      <div className="relative aspect-video bg-black border border-cinema-800 flex items-center justify-center overflow-hidden">
                          {loc.visualUrl ? (
                              <img src={loc.visualUrl} alt={loc.name} className="w-full h-full object-cover" />
                          ) : (
                              <div className="text-center opacity-30">
                                  <MapPin className="w-8 h-8 mx-auto mb-2" />
                                  <span className="text-xs uppercase">No Visual Scouted</span>
                              </div>
                          )}
                          
                          {loadingId === loc.id && (
                             <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
                                 <Loader2 className="w-8 h-8 text-cinema-gold animate-spin" />
                             </div>
                          )}
                      </div>

                      <button 
                        onClick={() => scoutLocation(loc)}
                        disabled={loadingId === loc.id || !loc.description}
                        className="w-full py-2 bg-cinema-gold text-cinema-900 font-bold uppercase tracking-wider text-xs hover:bg-white transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                          <Camera className="w-4 h-4" /> <span>Scout Area (Visualize)</span>
                      </button>
                  </div>
              ))}
          </div>
      </div>
  );
};

const BudgetTracker: React.FC = () => {
    const [items, setItems] = useState<BudgetItem[]>([]);
    const [newItem, setNewItem] = useState({ desc: '', cost: '', cat: 'Production' });
    
    useEffect(() => {
        const saved = localStorage.getItem('factory_budget');
        if (saved) setItems(JSON.parse(saved));
    }, []);

    const saveItems = (newItems: BudgetItem[]) => {
        setItems(newItems);
        localStorage.setItem('factory_budget', JSON.stringify(newItems));
    };

    const addItem = () => {
        if (!newItem.desc || !newItem.cost) return;
        const item: BudgetItem = {
            id: Date.now().toString(),
            description: newItem.desc,
            category: newItem.cat,
            cost: parseFloat(newItem.cost)
        };
        saveItems([...items, item]);
        setNewItem({ desc: '', cost: '', cat: 'Production' });
    };

    const removeItem = (id: string) => {
        saveItems(items.filter(i => i.id !== id));
    };

    const total = items.reduce((acc, curr) => acc + curr.cost, 0);

    return (
        <div className="h-full relative z-10 overflow-y-auto scrollbar-hide">
            <div className="flex justify-between items-center mb-8">
                 <h3 className="font-display text-2xl text-white">The Ledger (Budget)</h3>
                 <div className="text-right">
                     <p className="text-xs font-mono uppercase text-cinema-500">Total Estimated Cost</p>
                     <p className="font-display text-3xl text-cinema-gold">${total.toLocaleString()}</p>
                 </div>
            </div>

            <div className="bg-cinema-900 border border-cinema-700 p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-grow w-full relative">
                        <label className="text-[10px] font-mono uppercase text-cinema-500">Item Description</label>
                        <input 
                            type="text" 
                            value={newItem.desc}
                            onChange={(e) => setNewItem({...newItem, desc: e.target.value})}
                            className="w-full bg-cinema-800 border-b border-cinema-700 py-2 text-white focus:outline-none focus:border-cinema-gold pr-8"
                            placeholder="e.g. Camera Rental"
                        />
                         <VoiceInput className="absolute right-0 bottom-2" onSpeech={(txt) => setNewItem(prev => ({...prev, desc: prev.desc + " " + txt}))} />
                    </div>
                    <div className="w-full md:w-48">
                        <label className="text-[10px] font-mono uppercase text-cinema-500">Category</label>
                         <select 
                            value={newItem.cat}
                            onChange={(e) => setNewItem({...newItem, cat: e.target.value})}
                            className="w-full bg-cinema-800 border border-cinema-700 py-2 px-2 text-white focus:outline-none text-sm"
                         >
                             <option>Pre-Production</option>
                             <option>Production</option>
                             <option>Post-Production</option>
                             <option>Talent</option>
                             <option>Locations</option>
                             <option>Other</option>
                         </select>
                    </div>
                    <div className="w-full md:w-32">
                        <label className="text-[10px] font-mono uppercase text-cinema-500">Cost ($)</label>
                        <input 
                            type="number" 
                            value={newItem.cost}
                            onChange={(e) => setNewItem({...newItem, cost: e.target.value})}
                            className="w-full bg-cinema-800 border-b border-cinema-700 py-2 text-white focus:outline-none focus:border-cinema-gold"
                            placeholder="0.00"
                        />
                    </div>
                    <button 
                        onClick={addItem}
                        className="bg-cinema-gold text-cinema-900 p-2 font-bold hover:bg-white transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="space-y-1">
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-mono uppercase text-cinema-500 border-b border-cinema-700">
                    <div className="col-span-6">Item</div>
                    <div className="col-span-3">Category</div>
                    <div className="col-span-2 text-right">Cost</div>
                    <div className="col-span-1"></div>
                </div>
                {items.length === 0 ? (
                    <div className="text-center py-12 text-gray-600 italic">No expenses recorded.</div>
                ) : (
                    items.map((item) => (
                        <div key={item.id} className="grid grid-cols-12 gap-4 px-4 py-3 bg-cinema-800/30 border-b border-cinema-700/30 items-center hover:bg-cinema-800 transition-colors">
                            <div className="col-span-6 font-bold text-gray-300">{item.description}</div>
                            <div className="col-span-3 text-xs text-cinema-silver uppercase tracking-wider">{item.category}</div>
                            <div className="col-span-2 text-right font-mono text-cinema-gold">${item.cost.toLocaleString()}</div>
                            <div className="col-span-1 text-right">
                                <button onClick={() => removeItem(item.id)} className="text-gray-600 hover:text-red-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const CallSheet: React.FC = () => {
    return (
        <div className="h-full relative z-10 overflow-y-auto scrollbar-hide">
            <h3 className="font-display text-2xl text-white mb-6">Production Logistics</h3>
            
            <div className="bg-white text-black p-8 font-mono text-sm shadow-xl max-w-2xl mx-auto rotate-1 hover:rotate-0 transition-transform duration-500">
                <div className="border-b-2 border-black pb-4 mb-4 flex justify-between items-end">
                    <div>
                        <h1 className="text-2xl font-bold uppercase">Call Sheet</h1>
                        <p>Production: SOUL IN FRAMES</p>
                    </div>
                    <div className="text-right">
                        <p>Date: <input type="date" className="bg-transparent border-b border-gray-400" /></p>
                        <p>Call Time: 0600</p>
                    </div>
                </div>

                <table className="w-full text-left mb-6">
                    <thead>
                        <tr className="border-b border-black">
                            <th className="py-2">SCENE</th>
                            <th className="py-2">SET / DESCRIPTION</th>
                            <th className="py-2">CAST</th>
                            <th className="py-2">PAGES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[1, 2, 3].map(i => (
                            <tr key={i} className="border-b border-gray-300">
                                <td className="py-2"><input type="text" className="w-full bg-transparent" placeholder="#" /></td>
                                <td className="py-2"><input type="text" className="w-full bg-transparent" placeholder="Int/Ext..." /></td>
                                <td className="py-2"><input type="text" className="w-full bg-transparent" placeholder="Ids" /></td>
                                <td className="py-2"><input type="text" className="w-full bg-transparent" placeholder="1/8" /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="mt-8 pt-4 border-t-2 border-black relative">
                     <p className="uppercase font-bold text-xs">Notes:</p>
                     <textarea className="w-full h-24 bg-gray-100 p-2 mt-1 resize-none" placeholder="Safety meetings, catering notes..."></textarea>
                     <VoiceInput className="absolute right-2 bottom-2 text-gray-500" onSpeech={() => { /* Simple demo for paper notes, would need state to work fully */ }} />
                </div>
            </div>
        </div>
    )
}

const Notebook: React.FC = () => {
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('factory_notebook');
    if (saved) setNotes(saved);
  }, []);

  const handleChange = (val: string) => {
    setNotes(val);
    localStorage.setItem('factory_notebook', val);
  };

  return (
    <div className="h-full relative z-10 flex flex-col">
        <div className="flex justify-between items-center mb-6">
             <h3 className="font-display text-2xl text-white">The Notebook (Idea Storage)</h3>
             <span className="text-xs text-cinema-500 font-mono uppercase tracking-widest">Auto-saving...</span>
        </div>
        
        <div className="flex-grow bg-cinema-900 border border-cinema-700 p-8 rounded-sm shadow-inner relative">
             <textarea
                value={notes}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="Write your dreams, nightmares, and fragmented ideas here..."
                className="w-full h-full bg-transparent text-gray-300 font-mono text-sm leading-relaxed focus:outline-none resize-none"
             />
             <VoiceInput className="absolute bottom-6 right-6 bg-cinema-800 p-2 rounded-full border border-cinema-700 shadow-lg" onSpeech={(txt) => handleChange(notes + " " + txt)} />
        </div>
    </div>
  );
};

function FactoryIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
            <path d="M17 18h1" />
            <path d="M12 18h1" />
            <path d="M7 18h1" />
        </svg>
    )
}

export default TheFactory;
