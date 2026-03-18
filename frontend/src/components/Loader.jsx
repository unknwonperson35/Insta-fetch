export default function Loader() {
    return (
        <div className="flex flex-col items-center justify-center gap-5 py-12 animate-fade-in">
            {/* Spinning ring */}
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-purple-DEFAULT/20"></div>
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-DEFAULT animate-spin"></div>
                <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-green-DEFAULT animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
            </div>

            {/* Animated status text */}
            <div className="text-center">
                <p className="text-text-secondary text-sm font-medium font-inter tracking-wide animate-pulse-slow">
                    Fetching media info…
                </p>
                <p className="text-text-muted text-xs mt-1">
                    This may take a few seconds
                </p>
            </div>

            {/* Shimmer placeholder cards */}
            <div className="w-full max-w-md space-y-3 mt-2">
                <div className="h-40 rounded-xl shimmer-bg"></div>
                <div className="h-5 w-3/4 rounded shimmer-bg"></div>
                <div className="h-4 w-1/2 rounded shimmer-bg"></div>
                <div className="h-10 rounded-lg shimmer-bg mt-2"></div>
            </div>
        </div>
    );
}
