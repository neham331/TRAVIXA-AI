import { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  Globe,
  Lightbulb,
  MessageSquare,
  List
} from 'lucide-react';
import { sendQuery, detectLocation, getHealth } from './services/api';
import ChatMessage from './components/ChatMessage';
import LocationDisplay from './components/LocationDisplay';
import ExplanationPanel from './components/ExplanationPanel';
import LanguageSelector from './components/LanguageSelector';
import SchemesBrowser from './components/SchemesBrowser'; // New import
import VoiceInput from './components/VoiceInput'; // New import
import VoiceAssistant from './components/VoiceAssistant'; // Phase 5
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useTTS } from './hooks/useTTS';
import { Headphones } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'schemes'
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [showExplanation, setShowExplanation] = useState(null);
  const [systemStatus, setSystemStatus] = useState('checking');

  // Phase 5: Voice Assistant State
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [voiceState, setVoiceState] = useState('idle'); // 'idle', 'listening', 'processing', 'speaking'
  const { isListening, transcript, startListening, stopListening, isSupported: isSpeechSupported } = useSpeechRecognition();
  const { speak, stop: stopSpeaking, isSpeaking: isTTSSpeaking } = useTTS(selectedLanguage);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initial setup
  useEffect(() => {
    const initialize = async () => {
      // Check system health
      const health = await getHealth();
      setSystemStatus(health?.status === 'healthy' ? 'online' : 'offline');

      // Detect location
      const locationData = await detectLocation();
      if (locationData?.location) {
        setLocation(locationData.location);
      }

      // Add welcome message
      setMessages([{
        id: 'welcome',
        type: 'assistant',
        content: getWelcomeMessage(),
        timestamp: new Date(),
      }]);
    };

    initialize();
  }, []);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  // Phase 5: Voice Assistant Loop
  useEffect(() => {
    if (isVoiceMode) {
      if (isListening) setVoiceState('listening');
      else if (isTTSSpeaking) setVoiceState('speaking');
      // processing is set manually during fetch
    }
  }, [isListening, isTTSSpeaking, isVoiceMode]);

  // Handle auto-submit when listening ends in Voice Mode
  useEffect(() => {
    if (isVoiceMode && !isListening && transcript) {
      handleVoiceSubmit(transcript);
    }
  }, [isListening, isVoiceMode, transcript]);

  const handleVoiceSubmit = async (text) => {
    setVoiceState('processing');
    setInput(text); // Visual feedback

    // Add user message
    const userMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await sendQuery({
        query: text,
        location: location,
        language_preference: selectedLanguage,
        include_explanation: true,
      });

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        content: response.answer,
        timestamp: new Date(response.timestamp),
        metadata: {
          detected_language: response.detected_language,
          response_language: response.response_language,
          processing_time: response.processing_time_ms,
          location: response.location_context,
          explanation: response.explanation,
        },
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Speak response and loop back to listening
      if (isVoiceMode) {
        setVoiceState('speaking');
        // Small delay to ensure state updates
        setTimeout(() => {
          speak(response.answer, response.response_language, () => {
            if (isVoiceMode) {
              setVoiceState('listening');
              startListening(response.response_language); // Listen in same lang
            }
          });
        }, 500);
      }

    } catch (error) {
      console.error(error);
      setVoiceState('idle');
      // Error handling...
    }
  };

  const toggleVoiceMode = () => {
    if (isVoiceMode) {
      setIsVoiceMode(false);
      stopListening();
      stopSpeaking();
      setVoiceState('idle');
    } else {
      setIsVoiceMode(true);
      setActiveTab('chat');
      setVoiceState('listening');
      startListening(selectedLanguage || 'en-US');
    }
  };

  const getWelcomeMessage = () => {
    return `👋 **Welcome to TRAVIXA-AI!**

I'm your Location-Aware Multilingual Knowledge Assistant. I can help you with:

🏛️ **Government Schemes** - PM Kisan, Ayushman Bharat, State schemes
📍 **Location-Aware** - Information relevant to your location
🌐 **Multilingual** - Ask in English, हिन्दी, or తెలుగు
🔍 **Explainable AI** - See my reasoning and sources

**Try asking:**
- "What is Rythu Bandhu scheme?"
- "రైతు బంధు పథకం గురించి చెప్పండి"
- "PM Kisan के लिए कौन पात्र है?"`;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendQuery({
        query: userMessage.content,
        location: location,
        language_preference: selectedLanguage,
        include_explanation: true,
      });

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        content: response.answer,
        timestamp: new Date(response.timestamp),
        metadata: {
          detected_language: response.detected_language,
          response_language: response.response_language,
          processing_time: response.processing_time_ms,
          location: response.location_context,
          explanation: response.explanation,
        },
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        id: `error-${Date.now()}`,
        type: 'error',
        content: error.detail || 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      // Focus input after response
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleVoiceTranscript = (transcript) => {
    setInput(transcript);
    // Optional: auto-submit
    // handleSubmit(); 
  };

  const handleExampleClick = (example) => {
    setInput(example);
    inputRef.current?.focus();
  };

  const examples = [
    "What is PM Kisan Samman Nidhi?",
    "రైతు బంధు పథకం అర్హత ఏమిటి?",
    "आयुष्मान भारत योजना के फायदे",
    "How to apply for Kalyana Lakshmi?",
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col font-sans text-slate-200">
      {/* Header */}
      <header className="glass sticky top-0 z-50 px-4 py-3 border-b border-slate-700/50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                TRAVIXA-AI
              </h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Knowledge Assistant</p>
            </div>
          </div>

          {/* Navigation Tabs (Desktop) */}
          <div className="hidden md:flex bg-slate-800/50 p-1 rounded-xl border border-slate-700/50">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'chat'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <MessageSquare className="w-4 h-4" /> Chat
            </button>
            <button
              onClick={() => setActiveTab('schemes')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'schemes'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <List className="w-4 h-4" /> Browse Schemes
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LocationDisplay location={location} />
            </div>
            <LanguageSelector
              selected={selectedLanguage}
              onChange={setSelectedLanguage}
            />
            <div className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full bg-slate-800/50 border border-slate-700 ${systemStatus === 'online' ? 'text-green-400' :
              systemStatus === 'offline' ? 'text-red-400' : 'text-yellow-400'
              }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${systemStatus === 'online' ? 'bg-green-400' :
                systemStatus === 'offline' ? 'bg-red-400' : 'bg-yellow-400'
                } animate-pulse`} />
              {systemStatus === 'online' ? 'Online' :
                systemStatus === 'offline' ? 'Offline' : 'Checking...'}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="md:hidden flex mt-3 bg-slate-800/50 p-1 rounded-xl border border-slate-700/50">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 ${activeTab === 'chat'
              ? 'bg-slate-700 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
              }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Chat
          </button>
          <button
            onClick={() => setActiveTab('schemes')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 ${activeTab === 'schemes'
              ? 'bg-slate-700 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
              }`}
          >
            <List className="w-3.5 h-3.5" /> Schemes
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative flex flex-col">
        {activeTab === 'chat' ? (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
              <div className="max-w-4xl mx-auto space-y-6">
                {messages.map((message) => (
                  <div key={message.id}>
                    <ChatMessage
                      message={message}
                      onShowExplanation={() => setShowExplanation(
                        showExplanation === message.id ? null : message.id
                      )}
                      showExplanationButton={message.type === 'assistant' && message.metadata?.explanation}
                    />
                    {showExplanation === message.id && message.metadata?.explanation && (
                      <ExplanationPanel explanation={message.metadata.explanation} />
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-3 px-4 py-3 animate-pulse">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-blue-400/80 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 rounded-full bg-blue-400/80 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 rounded-full bg-blue-400/80 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-sm text-slate-400 font-medium">Thinking...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Example Queries */}
            {messages.length <= 1 && (
              <div className="px-4 pb-4 hidden md:block">
                <div className="max-w-4xl mx-auto">
                  <p className="text-xs text-slate-500 mb-2 flex items-center gap-1 font-medium uppercase tracking-wide">
                    <Lightbulb className="w-3 h-3" /> Try these examples:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {examples.map((example, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleExampleClick(example)}
                        className="text-xs px-3 py-1.5 rounded-full bg-slate-800/50 hover:bg-slate-700 
                                 text-slate-300 hover:text-white transition-colors border border-slate-700/50 hover:border-blue-500/30"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Input Area */}
            <footer className="glass border-t border-slate-700/50 px-4 py-4 backdrop-blur-md bg-slate-900/80">
              <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
                <div className="flex items-center gap-2 bg-slate-800/80 rounded-2xl px-2 py-2 border border-slate-700 focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/20 transition-all shadow-lg shadow-black/20">
                  <Globe className="w-5 h-5 text-slate-400 ml-2 flex-shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about government schemes..."
                    className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none text-sm px-2 py-1"
                    disabled={isLoading}
                  />

                  {/* Voice Input Button */}
                  <VoiceInput onTranscript={handleVoiceTranscript} />

                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="p-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 
                             text-white disabled:opacity-50 disabled:cursor-not-allowed
                             hover:from-blue-600 hover:to-purple-700 transition-all shadow-md shadow-blue-500/20"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 text-center mt-2">
                  MAIA provides information about government schemes. Always verify with official sources.
                </p>
              </form>
            </footer>
          </>
        ) : (
          <SchemesBrowser userLocation={location} />
        )}

        {/* Voice Assistant Overlay */}
        <VoiceAssistant
          isOpen={isVoiceMode}
          onClose={toggleVoiceMode}
          onMinimize={() => { /* Optional: Implement minimize */ }}
          isMinimized={false}
          state={voiceState}
          transcript={transcript || (voiceState === 'speaking' ? messages[messages.length - 1]?.content : '')}
          response={messages[messages.length - 1]?.type === 'assistant' ? messages[messages.length - 1]?.content : ''}
          onStartListening={() => startListening(selectedLanguage)}
          onStopListening={stopListening}
        />

        {/* FAB for Voice Mode */}
        {isSpeechSupported && !isVoiceMode && (
          <button
            onClick={toggleVoiceMode}
            className="fixed bottom-6 right-6 p-4 rounded-full bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-lg shadow-pink-500/30 hover:scale-110 transition-transform z-40"
          >
            <Headphones className="w-6 h-6" />
          </button>
        )}
      </main>
    </div>
  );
}

export default App;

