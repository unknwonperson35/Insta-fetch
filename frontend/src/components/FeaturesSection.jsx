const FEATURES = [
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        title: 'Lightning Fast',
        description: 'Media info extracted in under 5 seconds. No waiting, no buffering.',
        color: 'purple',
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        title: 'No Login Required',
        description: 'Works with any public Instagram URL. Zero accounts, zero tracking.',
        color: 'green',
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),
        title: 'HD Quality',
        description: 'Downloads the highest resolution media available from Instagram.',
        color: 'purple',
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path d="M12 2a10 10 0 100 20A10 10 0 0012 2z" stroke="currentColor" strokeWidth="2" />
                <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        ),
        title: 'No Storage',
        description: 'Media never stored on our servers. Direct streaming links only.',
        color: 'green',
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M12 18h.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        ),
        title: 'Mobile First',
        description: 'Designed for phones. Works perfectly on any screen size.',
        color: 'purple',
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                <path d="M8 12l2.5 2.5L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        title: 'Always Free',
        description: 'No subscriptions, no paywalls, no hidden fees. Ever.',
        color: 'green',
    },
];

export default function FeaturesSection() {
    return (
        <section id="features" className="py-24 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-white/10 text-xs font-medium text-text-secondary mb-4">
                        Why InstaFetch?
                    </div>
                    <h2 className="font-poppins font-bold text-3xl sm:text-4xl text-white mb-4">
                        Everything you need,{' '}
                        <span className="gradient-text">nothing you don't</span>
                    </h2>
                    <p className="text-text-secondary max-w-xl mx-auto text-base">
                        Built with a single focus: get you the media you want, fast and clean.
                    </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {FEATURES.map((feature, i) => (
                        <div
                            key={feature.title}
                            className="glass glass-hover rounded-2xl p-6 border border-white/8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 group"
                            style={{ animationDelay: `${i * 0.05}s` }}
                        >
                            <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 ${feature.color === 'purple'
                                        ? 'bg-purple-DEFAULT/20 text-purple-light group-hover:bg-purple-DEFAULT/30'
                                        : 'bg-green-DEFAULT/20 text-green-DEFAULT group-hover:bg-green-DEFAULT/30'
                                    }`}
                            >
                                {feature.icon}
                            </div>
                            <h3 className="font-poppins font-semibold text-base text-white mb-2">
                                {feature.title}
                            </h3>
                            <p className="text-text-secondary text-sm leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
