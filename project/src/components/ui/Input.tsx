import React, { InputHTMLAttributes, useState, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, icon, rightElement, className = '', id, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-[calc(13px+var(--moodly-text-increase))] font-medium"
          style={{ color: '#17151F' }}
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-4 pointer-events-none" style={{ color: '#77727F' }}>
            {icon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full h-[54px] text-[calc(15px+var(--moodly-text-increase))] outline-none
            transition-all duration-200
            ${icon ? 'pl-11' : 'pl-[18px]'}
            ${rightElement ? 'pr-12' : 'pr-[18px]'}
            ${className}
          `}
          style={{
            background: '#F7F5FF',
            border: error ? '1.5px solid rgba(217, 74, 74, 0.6)' : '1.5px solid #E8E3F5',
            borderRadius: '14px',
            color: '#17151F',
            fontFamily: 'inherit',
          }}
          onFocus={(e) => {
            if (!error) {
              e.currentTarget.style.border = '1.5px solid #6C4CF5';
              e.currentTarget.style.boxShadow = '0 0 0 4px rgba(108, 76, 245, 0.10)';
            }
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            e.currentTarget.style.boxShadow = 'none';
            e.currentTarget.style.border = error
              ? '1.5px solid rgba(217, 74, 74, 0.6)'
              : '1.5px solid #E8E3F5';
            props.onBlur?.(e);
          }}
          placeholder={props.placeholder}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-3">{rightElement}</span>
        )}
      </div>
      {error && (
        <p className="text-[calc(12px+var(--moodly-text-increase))] font-medium flex items-center gap-1.5" style={{ color: '#D94A4A' }}>
          <ErrorDot />
          {error}
        </p>
      )}
    </div>
  );
});

function ErrorDot() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
      <circle cx="7" cy="7" r="6.5" stroke="#D94A4A" strokeWidth="1.2" />
      <path d="M7 4v3.5" stroke="#D94A4A" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="7" cy="10" r="0.8" fill="#D94A4A" />
    </svg>
  );
}

interface PasswordInputProps extends Omit<InputProps, 'type' | 'rightElement'> {}

export function PasswordInput({ ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <Input
      {...props}
      type={show ? 'text' : 'password'}
      rightElement={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="p-2 rounded-lg transition-opacity duration-150 hover:opacity-70"
          style={{ color: '#77727F' }}
          tabIndex={-1}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
}

function EyeIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
      <path
        d="M1.5 9.5s3.2-6 8-6 8 6 8 6-3.2 6-8 6-8-6-8-6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
      <path
        d="M2 2l15 15M8 8.2a2.5 2.5 0 0 0 3.3 3.3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M5.4 5.7C3.2 7 1.5 9.5 1.5 9.5s3.2 6 8 6c1.7 0 3.2-.6 4.5-1.5M9.5 3.5c4.1.3 7 6 7 6s-.8 1.5-2.3 3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
