const STEPS = [
    {
        number: '01',
        title: 'Copy the URL',
        description: 'Go to any public Instagram Reel or Post. Tap Share → Copy Link.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        number: '02',
        title: 'Paste & Fetch',
        description: 'Paste the URL into the box above and click "Fetch & Download".',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="2" />
            </svg>
        ),
    },
    {
        number: '03',
        title: 'Preview & Download',
        description: 'See a preview of the media, then tap Download to save it.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
];

export default function HowItWorksSection() {
    return (
        <section id="how-it-works" className="py-24 px-4 relative">
            {/* Background accent */}
            <div className="absolute inset-0 bg-surface/30 pointer-events-none" aria-hidden="true" />

            <div className="relative max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-white/10 text-xs font-medium text-text-secondary mb-4">
                        Simple Process
                    </div>
                    <h2 className="font-poppins font-bold text-3xl sm:text-4xl text-white mb-4">
                        How it <span className="gradient-text-green">works</span>
                    </h2>
                    <p className="text-text-secondary max-w-lg mx-auto">
                        Three steps and you're done. No signups, no installs, no nonsense.
                    </p>
                </div>

                {/* Steps */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                    {/* Connector line (desktop) */}
                    <div className="hidden md:block absolute top-12 left-[calc(16.67%+1.5rem)] right-[calc(16.67%+1.5rem)] h-px bg-gradient-to-r from-purple-DEFAULT/50 via-purple-light/50 to-green-DEFAULT/50" aria-hidden="true" />

                    {STEPS.map((step, i) => (
                        <div key={step.number} className="relative flex flex-col items-center text-center">
                            {/* Number circle */}
                            <div
                                className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center mb-6 transition-all duration-300 hover:scale-105 ${i === 2
                                        ? 'bg-green-gradient shadow-lg shadow-green-DEFAULT/30'
                                        : 'bg-purple-gradient shadow-lg shadow-purple-DEFAULT/30'
                                    }`}
                            >
                                <div className="text-white mb-1">{step.icon}</div>
                                <span className="text-white/70 text-[10px] font-mono font-bold">{step.number}</span>
                            </div>

                            <h3 className="font-poppins font-semibold text-white text-lg mb-2">
                                {step.title}
                            </h3>
                            <p className="text-text-secondary text-sm max-w-[22ch] leading-relaxed">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>

                {/* CTA */}
                <div className="text-center mt-14">
                    <a
                        href="#hero"
                        className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-purple-gradient text-white font-semibold font-poppins hover:shadow-2xl hover:shadow-purple-DEFAULT/30 hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Try It Now — It's Free
                    </a>
                </div>
            </div>
        </section>
    );
}
