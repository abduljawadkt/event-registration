export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="absolute inset-0 bg-deep-charcoal network-bg"></div>

      <div className="absolute top-0 left-0 w-full h-full opacity-30">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute h-1 bg-gradient-to-r from-transparent via-electric-teal to-transparent animate-matrix-fall"
            style={{
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 200 + 100}px`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${Math.random() * 20 + 15}s`,
              opacity: Math.random() * 0.5 + 0.1
            }}
          ></div>
        ))}
      </div>

      <div className="absolute inset-0 animated-bg"></div>

      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-electric-teal/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-subtle-magenta/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
    </div>
  );
}
