import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';

interface SignUpSuccessProps {
  firstName: string;
  onContinue: () => void;
}

export function SignUpSuccessScreen({ firstName, onContinue }: SignUpSuccessProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="auth-success-screen signup-success-screen"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.35s ease, transform 0.35s ease',
      }}
    >
      {/* Purple gradient top strip — includes status bar height */}
      <div className="auth-success-top-strip" />

      {/* Content */}
      <div className="auth-success-card">
        {/* Check icon */}
        <div
          className={`auth-success-icon ${visible ? 'scale-in' : ''}`}
        >
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <path
              d="M8 20l8.5 8.5 15.5-17"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2>
          Account created!
        </h2>

        <p className="auth-success-copy">
          Account created successfully. Please log in to continue.
        </p>

        {/* Feature pills */}
        <div className="auth-success-features">
          {['Mood-based picks', 'Budget aware', 'Nearby places', 'AI recommended'].map((pill) => (
            <span key={pill}>
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="auth-success-actions">
        <Button variant="primary" onClick={onContinue} className="auth-success-button">
          Continue to Log In
        </Button>
        <p className="auth-success-note">
          Welcome to Moodly, {firstName}.
        </p>
      </div>
    </div>
  );
}

interface LoginSuccessProps {
  firstName: string;
  onContinue: () => void;
}

export function LoginSuccessScreen({ firstName, onContinue }: LoginSuccessProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="auth-success-screen login-success-screen"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.35s ease, transform 0.35s ease',
      }}
    >
      {/* Purple top strip */}
      <div className="auth-success-top-strip" />

      <div className="auth-success-card">
        {/* Icon */}
        <div
          className={`auth-success-icon ${visible ? 'scale-in' : ''}`}
        >
          {/* Moodly face mark — big version */}
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
            <circle cx="15" cy="18" r="3" fill="white" />
            <circle cx="29" cy="18" r="3" fill="white" />
            <path
              d="M13 27 Q22 35 31 27"
              stroke="white"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>

        <h2>
          Welcome back,{'\n'}{firstName}!
        </h2>

        <p className="auth-success-copy">
          Ready to find your next favorite activity?
        </p>
      </div>

      <div className="auth-success-actions">
        <Button variant="primary" onClick={onContinue} className="auth-success-button">
          Continue
        </Button>
        <p className="auth-success-note">
          Home screen coming in the next version.
        </p>
      </div>
    </div>
  );
}
