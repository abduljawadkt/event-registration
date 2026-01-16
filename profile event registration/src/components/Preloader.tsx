import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const pulseAnimation = `
  @keyframes fingerprint-pulse {
    0%, 100% {
      opacity: 0.8;
      transform: scale(1) rotate(0deg);
    }
    25% {
      opacity: 1;
      transform: scale(1.15) rotate(5deg);
    }
    50% {
      opacity: 0.9;
      transform: scale(1.2) rotate(0deg);
    }
    75% {
      opacity: 1;
      transform: scale(1.15) rotate(-5deg);
    }
  }

  @keyframes fingerprint-glow {
    0%, 100% {
      filter: drop-shadow(0 0 15px rgba(239, 68, 68, 0.4)) drop-shadow(0 0 30px rgba(239, 68, 68, 0.2));
    }
    50% {
      filter: drop-shadow(0 0 30px rgba(239, 68, 68, 0.8)) drop-shadow(0 0 50px rgba(239, 68, 68, 0.4));
    }
  }

  @keyframes fingerprint-float {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-20px);
    }
  }

  @keyframes fade-out {
    from { opacity: 1; }
    to { opacity: 0; }
  }
`;

interface PreloaderProps {
  onLoadComplete?: () => void;
  duration?: number;
}

export default function Preloader({ onLoadComplete, duration = 2000 }: PreloaderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setIsLoading(false);
        onLoadComplete?.();
      }, 500);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onLoadComplete]);

  if (!isLoading) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]",
        fadeOut && "animate-[fade-out_0.5s_ease-out_forwards]"
      )}
    >
      <style>{pulseAnimation}</style>
      <div className="flex items-center justify-center">
        <div
          className="relative"
          style={{
            animation: 'fingerprint-pulse 1.5s ease-in-out infinite, fingerprint-glow 1.5s ease-in-out infinite, fingerprint-float 3s ease-in-out infinite'
          }}
        >
          <img
            src="/untitled-2-02.png"
            alt="Loading"
            className="h-40 w-40 object-contain"
          />
        </div>
      </div>
    </div>
  );
}
