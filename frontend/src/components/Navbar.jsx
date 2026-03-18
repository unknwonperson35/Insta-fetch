import { useState, useEffect } from 'react';

const NAV_LINKS = [
    { label: 'How it Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
];

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
                    ? 'glass border-b border-white/5 shadow-lg shadow-black/20'
                    : 'bg-transparent'
                }`}
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <a href="/" className="flex items-center gap-2.5 group" aria-label="InstaFetch Home">
                        <div className="w-8 h-8 rounded-lg bg-purple-gradient flex items-center justify-center shadow-md shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-shadow duration-300">
                            <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5 text-white" width="18" height="18">
                                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <span className="font-poppins font-bold text-lg text-white tracking-tight">
                            Insta<span className="gradient-text">Fetch</span>
                        </span>
                    </a>

                    {/* Desktop nav */}
                    <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-lg hover:bg-white/5 transition-all duration-200"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    {/* CTA */}
                    <a
                        href="#hero"
                        className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-gradient text-white text-sm font-semibold shadow-sm hover:shadow-purple-500/30 hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden="true">
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Download Now
                    </a>

                    {/* Mobile CTA */}
                    <a
                        href="#hero"
                        className="md:hidden w-9 h-9 rounded-lg bg-purple-gradient flex items-center justify-center shadow-sm hover:shadow-purple-500/30 transition-all duration-200"
                        aria-label="Download Now"
                    >
                        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden="true">
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </a>
                </div>
            </div>
        </header>
    );
}
