import { useState, useEffect, useRef } from 'react';
import { Mic, X, Minimize2, Maximize2 } from 'lucide-react';

const VoiceAssistant = ({
    isOpen,
    onClose,
    onMinimize,
    isMinimized,
    state, // 'idle', 'listening', 'processing', 'speaking'
    transcript,
    response,
    onStartListening,
    onStopListening
}) => {
    const [visualizerData, setVisualizerData] = useState(new Array(5).fill(1));

    // Simulated visualizer effect
    useEffect(() => {
        if (state === 'listening' || state === 'speaking') {
            const interval = setInterval(() => {
                setVisualizerData(prev => prev.map(() => Math.random() * 1.5 + 0.5));
            }, 100);
            return () => clearInterval(interval);
        } else {
            setVisualizerData(new Array(5).fill(1));
        }
    }, [state]);

    if (!isOpen) return null;

    if (isMinimized) {
        return (
            <div className="fixed bottom-20 right-4 z-50 animate-fade-in">
                <button
                    onClick={onMinimize}
                    className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all ${state === 'listening' ? 'bg-red-500 animate-pulse' :
                            state === 'speaking' ? 'bg-green-500' : 'bg-blue-600'
                        }`}
                >
                    <Mic className="w-6 h-6 text-white" />
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fade-in">
            {/* Controls */}
            <div className="absolute top-4 right-4 flex gap-4">
                <button
                    onClick={onMinimize}
                    className="p-2 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                    <Minimize2 className="w-5 h-5" />
                </button>
                <button
                    onClick={onClose}
                    className="p-2 rounded-full bg-slate-800/50 hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Main Visualizer */}
            <div className="relative w-48 h-48 mb-8 flex items-center justify-center">
                {/* Glow Effect */}
                <div className={`absolute inset-0 rounded-full blur-3xl transition-all duration-500 ${state === 'listening' ? 'bg-red-500/20' :
                        state === 'speaking' ? 'bg-green-500/20' :
                            state === 'processing' ? 'bg-blue-500/20' : 'bg-transparent'
                    }`} />

                {/* Central Button / Icon */}
                <button
                    onClick={state === 'listening' ? onStopListening : onStartListening}
                    className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${state === 'listening' ? 'bg-red-500 scale-110' :
                            state === 'speaking' ? 'bg-green-500' :
                                state === 'processing' ? 'bg-blue-500 animate-pulse' :
                                    'bg-slate-700 hover:bg-slate-600'
                        }`}
                >
                    <Mic className={`w-8 h-8 text-white ${state === 'processing' ? 'animate-bounce' : ''}`} />
                </button>

                {/* Wave Animation */}
                {(state === 'listening' || state === 'speaking') && (
                    <div className="absolute inset-0 flex items-center justify-center gap-1">
                        {/* Simple visualizer bars */}
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className={`absolute inset-0 border-2 rounded-full opacity-0 animate-ping ${state === 'listening' ? 'border-red-400' : 'border-green-400'
                                }`} style={{ animationDelay: `${i * 0.4}s`, animationDuration: '2s' }} />
                        ))}
                    </div>
                )}
            </div>

            {/* Status Text */}
            <div className="text-center space-y-4 max-w-lg">
                <h2 className="text-2xl font-semibold text-slate-200">
                    {state === 'listening' ? 'Listening...' :
                        state === 'processing' ? 'Thinking...' :
                            state === 'speaking' ? 'Speaking...' :
                                'Tap to Speak'}
                </h2>

                {transcript && state !== 'idle' && (
                    <p className="text-lg text-slate-400 font-medium">
                        "{transcript}"
                    </p>
                )}

                {state === 'speaking' && response && (
                    <p className="text-base text-slate-300 bg-slate-800/50 p-4 rounded-xl backdrop-blur-sm">
                        {response}
                    </p>
                )}
            </div>
        </div>
    );
};

export default VoiceAssistant;
