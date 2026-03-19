import { useState } from 'react';

function formatDuration(seconds) {
    if (!seconds) return null;
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

const METHOD_LABELS = {
    ytdlp: 'yt-dlp',
    meta: 'Meta',
    graphql: 'GraphQL',
};

export default function ResultCard({ result, onReset }) {
    const { title, thumbnail, download_url, duration, uploader, method } = result;
    const [downloading, setDownloading] = useState(false);

    // Open directly in new tab — avoids CORS restrictions on Instagram CDN.
    // The browser's native save dialog handles the actual file save.
    const handleDownload = () => {
        setDownloading(true);
        window.open(download_url, '_blank', 'noopener,noreferrer');
        // Brief delay so the button feedback is visible
        setTimeout(() => setDownloading(false), 1200);
    };

    return (
        <div className="w-full flex justify-center animate-slide-up pb-10">
            {/* Card Container */}
            <div className="w-full max-w-[420px] bg-white/5 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10 shadow-2xl hover:border-purple-500/30 transition-all duration-500 group">

                {/* Media Preview (Video/Image) */}
                <div className="relative aspect-[4/5] bg-black/50 overflow-hidden flex items-center justify-center border-b border-white/10 group-hover:border-purple-500/30 transition-all duration-500">
                    <video
                        controls
                        width="100%"
                        className="w-full h-full object-contain"
                        poster={thumbnail || undefined}
                    >
                        <source src={download_url} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </div>

                {/* Content Area */}
                <div className="p-6">
                    {/* Meta Status */}
                    <div className="mb-5 flex items-start justify-between gap-3">
                        <div className="flex-1">
                            {uploader && (
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="w-5 h-5 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(168,85,247,0.4)]">
                                        <svg viewBox="0 0 24 24" fill="none" className="w-3 h-3 text-white">
                                            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2.5" />
                                        </svg>
                                    </span>
                                    <span className="text-gray-400 text-xs font-medium truncate">{uploader}</span>
                                </div>
                            )}
                            <h3 className="text-gray-100 font-poppins font-medium text-sm leading-relaxed line-clamp-2">
                                {title || 'Instagram Media Download'}
                            </h3>
                        </div>

                        {/* Badges: File Format + Method */}
                        <div className="flex flex-col items-end gap-1.5">
                            <div className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-semibold text-purple-300 tracking-widest uppercase">
                                MP4
                            </div>
                            {method && (
                                <div className="px-2.5 py-1 rounded-md bg-green-500/10 border border-green-500/20 text-[10px] font-semibold text-green-400 tracking-widest uppercase">
                                    {METHOD_LABELS[method] || method}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                        <button
                            id="download-button"
                            onClick={handleDownload}
                            disabled={downloading}
                            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold text-sm shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300"
                            aria-label="Download media"
                        >
                            {downloading ? (
                                <>
                                    <svg className="w-4 h-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Downloading…
                                </>
                            ) : (
                                <>
                                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
                                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    Save to Device
                                </>
                            )}
                        </button>

                        <div className="flex gap-3">
                            {/* Copy URL button */}
                            <CopyButton url={download_url} />

                            {/* Reset button */}
                            <button
                                onClick={onReset}
                                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/5 hover:border-white/10 transition-all duration-200 active:scale-95 text-sm font-medium"
                                title="Download another post"
                            >
                                <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
                                    <path d="M10 19l-7-7m0 0l7-7m-7 7h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Download Another
                            </button>
                        </div>
                    </div>

                    <p className="mt-5 text-center text-gray-500 text-[10px] tracking-wide uppercase">
                        Requires permission from creator
                    </p>
                </div>
            </div>
        </div>
    );
}

function CopyButton({ url }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { } // fallback silently
    };

    return (
        <button
            onClick={handleCopy}
            className={`w-[60px] flex items-center justify-center rounded-xl border transition-all duration-300 active:scale-95 ${copied
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border-white/5 hover:border-white/10'
                }`}
            title="Copy Links"
        >
            {copied ? (
                <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-purple-400">
                    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
                    <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
            )}
        </button>
    );
}
