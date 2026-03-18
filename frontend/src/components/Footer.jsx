export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="border-t border-white/5 py-10 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-purple-gradient flex items-center justify-center shadow-sm shadow-purple-500/30">
                            <svg viewBox="0 0 24 24" fill="none" width="14" height="14" aria-hidden="true">
                                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <span className="font-poppins font-bold text-base text-white">
                            Insta<span className="gradient-text">Fetch</span>
                        </span>
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-6 text-sm text-text-muted">
                        <a href="#how-it-works" className="hover:text-text-secondary transition-colors duration-200">
                            How It Works
                        </a>
                        <a href="#features" className="hover:text-text-secondary transition-colors duration-200">
                            Features
                        </a>
                        <a href="#hero" className="hover:text-text-secondary transition-colors duration-200">
                            Download
                        </a>
                    </div>

                    {/* Copyright */}
                    <p className="text-text-muted text-xs text-center md:text-right">
                        © {year} InstaFetch. For personal use only.
                        <br className="md:hidden" />
                        <span className="hidden md:inline"> · </span>
                        Not affiliated with Instagram.
                    </p>
                </div>

                {/* Disclaimer */}
                <p className="mt-6 text-center text-text-muted text-[11px] max-w-2xl mx-auto leading-relaxed border-t border-white/5 pt-6">
                    InstaFetch is an independent tool. It is not affiliated with, endorsed by, or connected to Instagram or Meta Platforms, Inc. Only use this tool to download content you have the rights to or for personal, non-commercial purposes.
                </p>
            </div>
        </footer>
    );
}
