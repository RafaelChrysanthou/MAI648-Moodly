import React, { ReactNode } from 'react';

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: '390px',
        height: '844px',
        maxWidth: '100vw',
        maxHeight: '100dvh',
        borderRadius: '50px',
        background: '#17121d',
        boxShadow:
          '0 50px 120px rgba(0,0,0,0.7), 0 0 0 0.5px rgba(255,255,255,0.06) inset, 0 0 0 8px #1C1828',
      }}
    >
      {/* Status bar — floats over content */}
      <div
        className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between"
        style={{ height: '46px', padding: '0 28px' }}
      >
        <span
          className="font-semibold tabular-nums"
          style={{
            color: '#17151F',
            letterSpacing: '0.2px',
            fontSize: 'calc(12.5px + var(--moodly-text-increase))',
          }}
        >
          9:41
        </span>
        <div className="flex items-center gap-[6px]">
          {/* Signal bars */}
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <rect x="0"  y="6"  width="3" height="6"  rx="1" fill="#17151F" />
            <rect x="4.5" y="4" width="3" height="8"  rx="1" fill="#17151F" />
            <rect x="9"  y="2"  width="3" height="10" rx="1" fill="#17151F" />
            <rect x="13.5" y="0" width="2.5" height="12" rx="1" fill="#17151F" />
          </svg>
          {/* Wi-Fi */}
          <svg width="16" height="13" viewBox="0 0 16 13" fill="none">
            <circle cx="8" cy="11.5" r="1.2" fill="#17151F" />
            <path d="M4.8 8a4.8 4.8 0 0 1 6.4 0" stroke="#17151F" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M1.5 4.8a9 9 0 0 1 13 0" stroke="#17151F" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          {/* Battery */}
          <div className="flex items-center gap-px">
            <div
              style={{
                width: '25px',
                height: '12px',
                borderRadius: '4px',
                border: '1.2px solid #17151F',
                padding: '1.5px',
              }}
            >
              <div
                style={{
                  width: '75%',
                  height: '100%',
                  borderRadius: '2px',
                  background: '#17151F',
                }}
              />
            </div>
            <div
              style={{
                width: '2.5px',
                height: '5px',
                borderRadius: '0 1.5px 1.5px 0',
                background: '#17151F',
              }}
            />
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="absolute inset-0 overflow-hidden">
        {children}
      </div>

      {/* Home indicator */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{
          bottom: '8px',
          width: '136px',
          height: '4px',
          background: 'rgba(23,21,31,0.16)',
        }}
      />
    </div>
  );
}
