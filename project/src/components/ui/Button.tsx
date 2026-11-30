import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = true,
  children,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const base =
    'relative flex items-center justify-center gap-2 font-semibold text-[calc(15px+var(--moodly-text-increase))] select-none outline-none transition-all duration-150 active:scale-[0.97]';

  const height = 'h-[54px] px-6 rounded-[16px]';

  const variants: Record<string, string> = {
    primary: [
      'text-white',
      'focus-visible:ring-2 focus-visible:ring-purple/50 focus-visible:ring-offset-2',
      isDisabled ? 'opacity-50 cursor-not-allowed active:scale-100' : '',
    ].join(' '),

    secondary: [
      'bg-white text-purple border border-purple/25',
      'focus-visible:ring-2 focus-visible:ring-purple/30 focus-visible:ring-offset-2',
      isDisabled
        ? 'opacity-50 cursor-not-allowed active:scale-100'
        : 'hover:bg-lavender-soft hover:border-purple/40',
    ].join(' '),

    ghost: [
      'bg-transparent text-secondary-text',
      isDisabled ? 'opacity-50 cursor-not-allowed active:scale-100' : 'hover:text-main-text',
    ].join(' '),
  };

  const width = fullWidth ? 'w-full' : '';

  const primaryBg = isDisabled
    ? 'linear-gradient(135deg, #9B82F8 0%, #7B60F7 100%)'
    : 'linear-gradient(135deg, #7B60F7 0%, #5138D8 100%)';

  return (
    <button
      className={`${base} ${height} ${variants[variant]} ${width} ${className}`}
      disabled={isDisabled}
      style={
        variant === 'primary'
          ? {
              background: primaryBg,
              boxShadow: isDisabled ? 'none' : '0 8px 24px rgba(108, 76, 245, 0.30)',
            }
          : undefined
      }
      {...props}
    >
      {loading ? (
        <>
          <Spinner color={variant === 'primary' ? 'white' : '#6C4CF5'} />
          <span>Please wait…</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

function Spinner({ color }: { color: string }) {
  return (
    <svg className="animate-spin" width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="7" stroke={color} strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M9 2a7 7 0 0 1 7 7" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
