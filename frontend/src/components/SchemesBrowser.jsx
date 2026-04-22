import { useState, useEffect } from 'react';
import { Search, MapPin, Filter, ChevronRight, Heart, Bookmark } from 'lucide-react';
import { getSchemes } from '../services/api';
import SchemeDetailsModal from './SchemeDetailsModal';
import { useTranslation } from '../utils/translations';

export default function SchemesBrowser({ userLocation, language }) {
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedScheme, setSelectedScheme] = useState(null);
    const [savedSchemes, setSavedSchemes] = useState([]);
    const [showSavedOnly, setShowSavedOnly] = useState(false);
    const [filters, setFilters] = useState({
        state: userLocation?.state || '',
        category: '',
        search: ''
    });

    const t = useTranslation(language);

    // Load saved schemes from localStorage on mount
    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('savedSchemes') || '[]');
        setSavedSchemes(saved);
    }, []);

    useEffect(() => {
        loadSchemes();
    }, [filters.state, filters.category]);

    const loadSchemes = async () => {
        setLoading(true);
        try {
            const data = await getSchemes({
                state: filters.state === 'All States' ? '' : filters.state,
                category: filters.category === 'All Categories' ? '' : filters.category
            });
            setSchemes(data.schemes || []);
        } catch (error) {
            console.error('Failed to load schemes:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSave = (e, scheme) => {
        e.stopPropagation();
        let newSaved;
        if (savedSchemes.some(s => s.id === scheme.id)) {
            newSaved = savedSchemes.filter(s => s.id !== scheme.id);
        } else {
            newSaved = [...savedSchemes, scheme];
        }
        setSavedSchemes(newSaved);
        localStorage.setItem('savedSchemes', JSON.stringify(newSaved));
    };

    const filteredSchemes = (showSavedOnly ? savedSchemes : schemes).filter(scheme =>
        (scheme.scheme_name || scheme.name).toLowerCase().includes(filters.search.toLowerCase()) ||
        scheme.category.toLowerCase().includes(filters.search.toLowerCase())
    );

    const states = [t.allStates, 'Telangana', 'Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Central'];
    const categories = [t.allCategories, 'Agriculture', 'Women Welfare', 'Education', 'Healthcare', 'Social Security', 'Employment', 'Housing'];

    return (
        <div className="flex flex-col h-full bg-slate-900/50">
            {/* Filters Bar */}
            <div className="p-4 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 space-y-3">
                {/* Search and Main Controls */}
                <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder={t.searchPlaceholder}
                            value={filters.search}
                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                            className="w-full bg-slate-800 text-white pl-9 pr-4 py-2 rounded-xl border border-slate-700 focus:border-blue-500 outline-none text-sm"
                        />
                    </div>

                    <button
                        onClick={() => setShowSavedOnly(!showSavedOnly)}
                        className={`p-2 rounded-xl border transition-all ${showSavedOnly
                            ? 'bg-pink-500/20 border-pink-500 text-pink-400'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                        title="View Saved Schemes"
                    >
                        <Bookmark className={`w-5 h-5 ${showSavedOnly ? 'fill-pink-400' : ''}`} />
                    </button>
                </div>

                {/* Dropdown Filters */}
                {!showSavedOnly && (
                    <div className="flex gap-3 overflow-x-auto pb-1">
                        <select
                            value={filters.state}
                            onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value }))}
                            className="bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700 focus:border-blue-500 outline-none text-sm min-w-[120px]"
                        >
                            {states.map(state => (
                                <option key={state} value={state}>{state}</option>
                            ))}
                        </select>

                        <select
                            value={filters.category}
                            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                            className="bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700 focus:border-blue-500 outline-none text-sm min-w-[140px]"
                        >
                            {categories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Schemes Grid */}
            <div className="flex-1 overflow-y-auto p-4 scale-in-center">
                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : filteredSchemes.length === 0 ? (
                    <div className="text-center text-slate-400 mt-10">
                        <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>{showSavedOnly ? "No saved schemes yet." : t.noSchemesFound}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredSchemes.map((scheme) => {
                            const isSaved = savedSchemes.some(s => s.id === scheme.id);
                            return (
                                <div
                                    key={scheme.id}
                                    className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:border-blue-500/50 transition-all group flex flex-col relative"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                            {scheme.category}
                                        </span>
                                        <button
                                            onClick={(e) => toggleSave(e, scheme)}
                                            className="p-1.5 rounded-full hover:bg-slate-700 transition-colors"
                                        >
                                            <Heart className={`w-4 h-4 transition-colors ${isSaved ? 'fill-pink-500 text-pink-500' : 'text-slate-400'}`} />
                                        </button>
                                    </div>

                                    <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors flex-1">
                                        {scheme.scheme_name || scheme.name}
                                    </h3>

                                    <div className="flex items-center gap-2 mb-3 text-slate-400 text-xs">
                                        {scheme.state !== 'Central' && (
                                            <span className="flex items-center gap-1">
                                                <MapPin className="w-3 h-3" /> {scheme.state}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-auto pt-3 border-t border-slate-700/50 flex justify-end">
                                        <button
                                            onClick={() => setSelectedScheme(scheme)}
                                            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                        >
                                            {t.viewDetails} <ChevronRight className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Scheme Details Modal */}
            {selectedScheme && (
                <SchemeDetailsModal
                    scheme={selectedScheme}
                    onClose={() => setSelectedScheme(null)}
                    language={language}
                />
            )}
        </div>
    );
}
