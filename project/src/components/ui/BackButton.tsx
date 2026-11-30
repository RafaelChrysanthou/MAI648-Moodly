import React from 'react';

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Go back"
      className="flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-150 active:scale-95"
      style={{
        background: 'rgba(108, 76, 245, 0.08)',
        color: '#6C4CF5',
      }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path
          d="M11.5 14L6 9l5.5-5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
