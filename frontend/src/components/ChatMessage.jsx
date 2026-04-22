import { useState } from 'react';
import { User, Sparkles, AlertCircle, Clock, Eye, Volume2, StopCircle } from 'lucide-react';
import { useTTS } from '../hooks/useTTS';

function ChatMessage({ message, onShowExplanation, showExplanationButton, language }) {
  const { type, content, timestamp, metadata } = message;

  // Prefer the language the message was actually written in, fallback to UI language
  const messageLanguage = metadata?.response_language || language;

  // Initialize TTS with the correct language for this specific message
  const { speak, stop, isSpeaking, supported } = useTTS(messageLanguage);

  const [isPlayingThis, setIsPlayingThis] = useState(false);

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSpeak = () => {
    if (isSpeaking && isPlayingThis) {
      stop();
      setIsPlayingThis(false);
    } else {
      // Explicitly pass the content and the correct language
      speak(content, messageLanguage);
      setIsPlayingThis(true);
    }
  };

  // Helper to render markdown content safely
  const renderContent = (text) => {
    if (!text) return null;

    return text.split('\n').map((line, idx) => {
      // Bold text
      const boldLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

      // Bullet points
      if (line.startsWith('- ') || line.startsWith('• ')) {
        return (
          <li key={idx} className="ml-4 list-disc"
            dangerouslySetInnerHTML={{ __html: boldLine.substring(2) }} />
        );
      }

      // Emoji headers or just empty lines
      if (line.trim() === '') return <br key={idx} />;

      return (
        <p key={idx} className="mt-1 first:mt-0"
          dangerouslySetInnerHTML={{ __html: boldLine }} />
      );
    });
  };

  if (type === 'user') {
    return (
      <div className="flex justify-end animate-in slide-in-from-right-5 duration-300">
        <div className="flex items-start gap-3 max-w-[80%]">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl rounded-tr-md px-4 py-3 text-white shadow-lg shadow-blue-500/20">
            <p className="text-sm whitespace-pre-wrap">{content}</p>
            <div className="flex items-center justify-end gap-1 mt-1">
              <Clock className="w-3 h-3 text-blue-200/70" />
              <span className="text-xs text-blue-200/70">{formatTime(timestamp)}</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-slate-300" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className="flex justify-start animate-in slide-in-from-left-5 duration-300">
        <div className="flex items-start gap-3 max-w-[80%]">
          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-4 h-4 text-red-400" />
          </div>
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl rounded-tl-md px-4 py-3">
            <p className="text-sm text-red-300">{content}</p>
          </div>
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="flex justify-start animate-in slide-in-from-left-5 duration-300">
      <div className="flex items-start gap-3 max-w-[90%]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="space-y-2 w-full">
          <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
            <div className="text-sm text-slate-200 leading-relaxed">
              {renderContent(content)}
            </div>
          </div>

          {/* Metadata bar */}
          <div className="flex flex-wrap items-center gap-3 px-1">
            {supported && (
              <button
                onClick={handleSpeak}
                className={`text-xs flex items-center gap-1 transition-colors ${isSpeaking && isPlayingThis ? 'text-blue-400 animate-pulse' : 'text-slate-500 hover:text-blue-400'
                  }`}
                title="Read aloud"
              >
                {isSpeaking && isPlayingThis ? <StopCircle className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {isSpeaking && isPlayingThis ? 'Stop' : 'Listen'}
              </button>
            )}

            {metadata?.detected_language && (
              <span className="text-xs text-slate-500 border-l border-slate-700 pl-3">
                {metadata.detected_language} → {metadata.response_language}
              </span>
            )}

            {showExplanationButton && (
              <button
                onClick={onShowExplanation}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors ml-auto"
              >
                <Eye className="w-3 h-3" />
                Explain
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;
