import React from 'react';

export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      className="flex items-start gap-3 px-4 py-3.5 rounded-2xl"
      style={{
        background: 'rgba(217, 74, 74, 0.07)',
        border: '1px solid rgba(217, 74, 74, 0.2)',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 mt-px">
        <circle cx="8" cy="8" r="7.5" stroke="#D94A4A" strokeWidth="1.2" />
        <path d="M8 5v3.5" stroke="#D94A4A" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8" cy="11" r="0.8" fill="#D94A4A" />
      </svg>
      <p className="text-[calc(13px+var(--moodly-text-increase))] leading-relaxed" style={{ color: '#D94A4A' }}>
        {message}
      </p>
    </div>
  );
}

export function SuccessMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      className="flex items-start gap-3 px-4 py-3.5 rounded-2xl"
      style={{
        background: 'rgba(47, 158, 100, 0.07)',
        border: '1px solid rgba(47, 158, 100, 0.2)',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 mt-px">
        <circle cx="8" cy="8" r="7.5" stroke="#2F9E64" strokeWidth="1.2" />
        <path d="M4.5 8l2.5 2.5 4-4" stroke="#2F9E64" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="text-[calc(13px+var(--moodly-text-increase))] leading-relaxed" style={{ color: '#2F9E64' }}>
        {message}
      </p>
    </div>
  );
}
