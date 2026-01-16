import { ButtonHTMLAttributes } from 'react';

interface FingerprintButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
}

export default function FingerprintButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}: FingerprintButtonProps) {
  const baseStyles = 'relative px-8 py-4 rounded-lg font-semibold transition-all duration-300 fingerprint-overlay overflow-hidden group';

  const variantStyles = {
    primary: 'bg-gradient-to-r from-electric-teal to-subtle-magenta text-[#E0E0E0] hover:shadow-xl hover:shadow-electric-teal/50 hover:scale-105',
    secondary: 'bg-transparent border-2 border-electric-teal text-electric-teal hover:bg-electric-teal/10 hover:shadow-lg hover:shadow-electric-teal/30',
    outline: 'bg-transparent border border-electric-teal/30 text-[#E0E0E0] hover:border-electric-teal hover:bg-electric-teal/5'
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      <span className="relative z-10">{children}</span>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute inset-0 fingerprint-pattern animate-pulse"></div>
      </div>
    </button>
  );
}
