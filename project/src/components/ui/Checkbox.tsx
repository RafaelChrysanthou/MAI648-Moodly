import React, { InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode;
  error?: string;
}

export function Checkbox({ label, error, id, checked, onChange, ...props }: CheckboxProps) {
  const checkId = id ?? `chk-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <div>
      <label htmlFor={checkId} className="flex items-start gap-3 cursor-pointer select-none">
        <div className="relative mt-[1px] flex-shrink-0">
          <input
            type="checkbox"
            id={checkId}
            checked={checked}
            onChange={onChange}
            className="sr-only"
            {...props}
          />
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200"
            style={{
              background: checked
                ? 'linear-gradient(135deg, #7B60F7 0%, #5138D8 100%)'
                : 'transparent',
              border: checked ? 'none' : '1.5px solid #C8C0E8',
              boxShadow: checked ? '0 2px 8px rgba(108,76,245,0.3)' : 'none',
            }}
          >
            {checked && (
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path
                  d="M1.5 5.5l3 3 5-5"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        </div>
        <span className="text-[calc(13px+var(--moodly-text-increase))] leading-relaxed" style={{ color: '#77727F' }}>
          {label}
        </span>
      </label>
      {error && (
        <p className="mt-1.5 ml-8 text-[calc(12px+var(--moodly-text-increase))] font-medium" style={{ color: '#D94A4A' }}>
          {error}
        </p>
      )}
    </div>
  );
}
