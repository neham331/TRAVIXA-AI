import { 
  Brain, 
  FileText, 
  MapPin, 
  CheckCircle, 
  AlertTriangle,
  ChevronRight
} from 'lucide-react';

function ExplanationPanel({ explanation }) {
  if (!explanation) return null;

  const { 
    reasoning_steps, 
    sources_used, 
    confidence_score, 
    location_relevance,
    language_detected 
  } = explanation;

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'text-green-400 bg-green-400/10';
    if (score >= 0.6) return 'text-yellow-400 bg-yellow-400/10';
    return 'text-red-400 bg-red-400/10';
  };

  const getConfidenceLabel = (score) => {
    if (score >= 0.8) return 'High Confidence';
    if (score >= 0.6) return 'Medium Confidence';
    return 'Low Confidence';
  };

  return (
    <div className="ml-11 mt-2 space-y-3 animate-fadeIn">
      {/* Confidence Score */}
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${getConfidenceColor(confidence_score)}`}>
        {confidence_score >= 0.6 ? (
          <CheckCircle className="w-3.5 h-3.5" />
        ) : (
          <AlertTriangle className="w-3.5 h-3.5" />
        )}
        <span>{getConfidenceLabel(confidence_score)} ({Math.round(confidence_score * 100)}%)</span>
      </div>

      {/* Reasoning Steps */}
      {reasoning_steps && reasoning_steps.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4 text-purple-400" />
            <h4 className="text-sm font-medium text-slate-200">Reasoning Process</h4>
          </div>
          <div className="space-y-2">
            {reasoning_steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs text-purple-400">{step.step_number}</span>
                </div>
                <p className="text-xs text-slate-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sources Used */}
      {sources_used && sources_used.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-blue-400" />
            <h4 className="text-sm font-medium text-slate-200">Sources Used ({sources_used.length})</h4>
          </div>
          <div className="space-y-2">
            {sources_used.map((source, idx) => (
              <div key={idx} className="bg-slate-900/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-slate-300">{source.source_name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    source.relevance_score >= 0.7 ? 'bg-green-400/10 text-green-400' :
                    source.relevance_score >= 0.5 ? 'bg-yellow-400/10 text-yellow-400' :
                    'bg-slate-600/50 text-slate-400'
                  }`}>
                    {Math.round(source.relevance_score * 100)}% match
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {source.content.substring(0, 150)}...
                </p>
                {source.metadata?.state && (
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span className="text-xs text-slate-500">
                      {source.metadata.state} • {source.metadata.category}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Location Relevance */}
      {location_relevance && (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-green-400" />
            <h4 className="text-sm font-medium text-slate-200">Location Context</h4>
          </div>
          <p className="text-xs text-slate-400">{location_relevance}</p>
        </div>
      )}

      {/* Language Info */}
      {language_detected && (
        <div className="text-xs text-slate-500 flex items-center gap-1">
          <ChevronRight className="w-3 h-3" />
          Query language detected: {language_detected}
        </div>
      )}
    </div>
  );
}

export default ExplanationPanel;
