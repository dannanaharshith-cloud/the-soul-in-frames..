import React, { useState } from 'react';
import { Mic } from 'lucide-react';

interface VoiceInputProps {
  onSpeech: (text: string) => void;
  className?: string;
}

const VoiceInput: React.FC<VoiceInputProps> = ({ onSpeech, className }) => {
    const [listening, setListening] = useState(false);

    const handleListen = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice input requires a browser with Web Speech API support (e.g. Chrome).");
            return;
        }

        const recognition = new (window as any).webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setListening(true);
        recognition.onend = () => setListening(false);
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            // Add a leading space if appending
            onSpeech(transcript);
        };
        recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setListening(false);
        };

        recognition.start();
    };

    return (
        <button 
            type="button"
            onClick={handleListen} 
            className={`transition-all duration-300 z-20 ${listening ? 'text-red-500 animate-pulse scale-110' : 'text-gray-400 hover:text-cinema-gold'} ${className}`}
            title="Audio Description (Voice Input)"
        >
            <Mic className="w-4 h-4" />
        </button>
    );
};

export default VoiceInput;