import { X, Printer, ExternalLink, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useTranslation } from '../utils/translations';

export default function SchemeDetailsModal({ scheme, onClose, language = 'en' }) {
    if (!scheme) return null;

    const t = useTranslation(language);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/50">
                    <div>
                        <span className="text-xs font-medium text-blue-400 uppercase tracking-wider mb-1 block">
                            {scheme.category} • {scheme.state}
                        </span>
                        <h2 className="text-xl font-bold text-white leading-tight">{scheme.scheme_name || scheme.name}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrint}
                            className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title={t.print}
                        >
                            <Printer className="w-5 h-5" />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-slate-400 transition-colors"
                            title={t.close}
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 scroll-smooth printable-content">
                    <div className="space-y-8">

                        {/* Description */}
                        <section>
                            <p className="text-slate-300 text-lg leading-relaxed">{scheme.description}</p>
                        </section>

                        {/* Eligibility */}
                        <section className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/50">
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <div className="w-1 h-6 bg-blue-500 rounded-full" /> {t.eligibility}
                            </h3>
                            <ul className="space-y-3">
                                {Array.isArray(scheme.eligibility) ? scheme.eligibility.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-slate-300">
                                        <CheckCircle2 className="w-5 h-5 text-blue-500/80 flex-shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                )) : (
                                    <p className="text-slate-300">{scheme.eligibility}</p>
                                )}
                            </ul>
                        </section>

                        {/* Benefits */}
                        <section className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/50">
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <div className="w-1 h-6 bg-green-500 rounded-full" /> {t.benefits}
                            </h3>
                            <ul className="space-y-3">
                                {Array.isArray(scheme.benefits) ? scheme.benefits.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-slate-300">
                                        <ChevronRight className="w-5 h-5 text-green-500/80 flex-shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                )) : (
                                    <p className="text-slate-300">{scheme.benefits}</p>
                                )}
                            </ul>
                        </section>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Documents */}
                            <section>
                                <h3 className="text-base font-semibold text-white mb-3 uppercase tracking-wider text-slate-400">
                                    {t.documents}
                                </h3>
                                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 h-full">
                                    <ul className="space-y-2">
                                        {Array.isArray(scheme.documents_required) ? scheme.documents_required.map((item, idx) => (
                                            <li key={idx} className="flex items-center gap-2 text-slate-300 text-sm">
                                                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                                                <span>{item}</span>
                                            </li>
                                        )) : (
                                            <p className="text-slate-300 text-sm">{scheme.documents_required}</p>
                                        )}
                                    </ul>
                                </div>
                            </section>

                            {/* How to Apply */}
                            <section>
                                <h3 className="text-base font-semibold text-white mb-3 uppercase tracking-wider text-slate-400">
                                    {t.howToApply}
                                </h3>
                                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 h-full">
                                    <p className="text-slate-300 text-sm whitespace-pre-line leading-relaxed">
                                        {scheme.how_to_apply}
                                    </p>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-between items-center">
                    <div className="text-xs text-slate-500">
                        ID: {scheme.id}
                    </div>
                    {scheme.official_link && (
                        <a
                            href={scheme.official_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium shadow-lg shadow-blue-500/20"
                        >
                            {t.officialLink} <ExternalLink className="w-4 h-4" />
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
