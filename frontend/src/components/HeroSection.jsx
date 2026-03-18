import { useState, useRef } from 'react';
import { fetchMediaInfo } from '../api/mediaApi.js';
import Loader from './Loader.jsx';
import ResultCard from './ResultCard.jsx';

const INSTAGRAM_REGEX = /https?:\/\/(www\.)?instagram\.com\/(reel|reels|p)\/[\w-]+\/?/i;

export default function HeroSection() {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const inputRef = useRef(null);

    const isValid = INSTAGRAM_REGEX.test(url.trim());

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedUrl = url.trim();

        if (!trimmedUrl) {
            setError('Please paste an Instagram Reel or Post URL.');
            inputRef.current?.focus();
            return;
        }

        if (!INSTAGRAM_REGEX.test(trimmedUrl)) {
            setError('That doesn\'t look like an Instagram link. Ensure it contains instagram.com/reel/ or /p/.');
            return;
        }

        setError('');
        setResult(null);
        setLoading(true);

        try {
            const data = await fetchMediaInfo(trimmedUrl);
            setResult(data);
        } catch (err) {
            setError('Unable to fetch media. Try another link.');
        } finally {
            setLoading(false);
        }
    };

    const handlePaste = (e) => {
        const pasted = e.clipboardData.getData('text').trim();
        if (pasted) {
            setUrl(pasted);
            setError('');
            if (result) setResult(null);
        }
    };

    const handleReset = () => {
        setResult(null);
        setError('');
        setUrl('');
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    return (
        <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10 md:py-20 overflow-hidden bg-[#0a0a0b] text-white">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-purple-600/10 blur-[120px] pointer-events-none" aria-hidden="true" />
            <div className="absolute bottom-[-10%] left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-blue-600/10 blur-[120px] pointer-events-none" aria-hidden="true" />

            <div className="relative z-10 w-full max-w-2xl mx-auto text-center flex flex-col items-center">
                {/* Heading */}
                <h1 className="font-poppins font-bold text-3xl md:text-5xl leading-tight mb-4 animate-slide-up tracking-tight">
                    Download Instagram{' '}
                    <br className="md:hidden" />
                    <span className="bg-gradient-to-r from-purple-400 to-blue-500 text-transparent bg-clip-text">Reels & Posts</span>
                </h1>

                {/* Subheading */}
                <p className="text-[#a1a1aa] text-sm md:text-base max-w-lg mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    Paste a public Instagram link below to instantly download media in HD quality. Fast, free, and completely anonymous.
                </p>

                {/* Capsule Format Form */}
                <form
                    onSubmit={handleSubmit}
                    className="w-full w-full animate-slide-up"
                    style={{ animationDelay: '0.2s' }}
                >
                    {/* Outer Form Container: Glass effect */}
                    <div className="relative flex flex-col md:flex-row gap-3 md:gap-2 items-center md:bg-white/5 md:backdrop-blur-xl md:border md:border-white/10 md:p-1.5 md:rounded-full shadow-2xl transition-all">

                        {/* Input Area */}
                        <div className="relative w-full flex-1">
                            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
                                    <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="1.8" />
                                    <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8" />
                                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                                </svg>
                            </div>

                            <input
                                ref={inputRef}
                                id="instagram-url-input"
                                type="url"
                                value={url}
                                onChange={(e) => {
                                    setUrl(e.target.value);
                                    if (error) setError('');
                                    if (result) setResult(null);
                                }}
                                onPaste={handlePaste}
                                placeholder="Paste Instagram link here…"
                                className={`w-full pl-14 pr-6 py-4 rounded-full md:bg-transparent bg-white/5 backdrop-blur-xl border md:border-transparent ${error ? 'border-red-500/50 focus:border-red-500/50'
                                        : 'border-white/10 focus:border-purple-500/50'} text-base font-inter text-white placeholder:text-gray-500 focus:outline-none transition-all`}
                                aria-label="Instagram URL"
                                autoComplete="off"
                                spellCheck={false}
                                disabled={loading}
                            />
                        </div>

                        {/* Download Button */}
                        <button
                            type="submit"
                            disabled={loading || !url}
                            className={`w-full md:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold text-base shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 whitespace-nowrap`}
                        >
                            <span className="tracking-wide">Download</span>
                            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 ml-0.5">
                                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>
                </form>

                {/* State Container below input (Loading, Error, Result) */}
                <div className="mt-8 transition-all duration-500 flex flex-col items-center w-full min-h-[140px]">

                    {/* Loading State */}
                    {loading && (
                        <div className="flex flex-col items-center justify-center animate-fade-in w-full py-6">
                            <Loader />
                            <p className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-blue-300 text-sm mt-5 font-medium animate-pulse tracking-wide">Fetching media...</p>
                        </div>
                    )}

                    {/* Error block */}
                    {error && !loading && (
                        <div id="url-error" role="alert" className="flex flex-col items-center animate-fade-in w-full max-w-lg mx-auto py-2">
                            <div className="flex items-start gap-3 w-full bg-red-500/10 border border-red-500/20 backdrop-blur-sm rounded-2xl px-5 py-4 mb-4 text-left">
                                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" aria-hidden="true">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                    <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                <div>
                                    <p className="font-medium text-red-300 text-sm">{error}</p>
                                    <p className="text-red-400/80 text-xs mt-1">Some Instagram posts may not be downloadable due to restrictions.</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => { setError(''); setUrl(''); setTimeout(() => inputRef.current?.focus(), 50); }}
                                className="px-6 py-2.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-medium text-white shadow-lg transition-all duration-200 active:scale-95"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* Result */}
                    {result && !loading && (
                        <div className="w-full animate-fade-in">
                            <ResultCard result={result} onReset={handleReset} />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
