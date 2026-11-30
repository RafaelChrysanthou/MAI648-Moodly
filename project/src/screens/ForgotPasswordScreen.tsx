import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BackButton } from '../components/ui/BackButton';
import { emailExists } from '../store/authStore';

interface Props {
  onBack: () => void;
  onBackToLogin: () => void;
}

type Stage = 'form' | 'sent';

export function ForgotPasswordScreen({ onBack, onBackToLogin }: Props) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState<Stage>('form');

  async function handleSend() {
    setEmailError('');
    if (!email.trim()) {
      setEmailError('Email is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    if (!emailExists(email)) {
      setEmailError("We couldn't find an account with that email.");
      setLoading(false);
      return;
    }
    setLoading(false);
    setStage('sent');
  }

  /* ── Success state ── */
  if (stage === 'sent') {
    return (
      <div className="forgot-screen forgot-sent-screen">
        {/* Header */}
        <div className="forgot-header forgot-sent-header">
          <BackButton onClick={onBack} />
        </div>

        {/* Success content */}
        <div className="forgot-sent-card">
          {/* Email icon */}
          <div className="forgot-sent-icon scale-in">
            <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
              <rect x="4" y="9" width="30" height="20" rx="4" stroke="white" strokeWidth="2" />
              <path d="M4 13l15 10 15-10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <h2>
            Check your email
          </h2>
          <p className="forgot-sent-copy">
            We've sent a reset link to{' '}
            <span>{email}</span>
          </p>

          {/* Prototype note */}
          <div className="forgot-prototype-note">
            <p>
              Prototype — no real email was sent. In production a secure link would arrive here.
            </p>
          </div>
        </div>

        <div className="forgot-sent-actions">
          <Button variant="secondary" onClick={onBackToLogin} className="forgot-secondary-button">
            Back to Log In
          </Button>
        </div>
      </div>
    );
  }

  /* ── Form state ── */
  return (
    <div className="forgot-screen">

      {/* Editorial header */}
      <div className="forgot-header">
        <BackButton onClick={onBack} />
        <div className="forgot-heading">
          <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>
          {/* Lock icon */}
          <div className="forgot-lock-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="11" width="16" height="11" rx="3" stroke="#6C4CF5" strokeWidth="1.8" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#6C4CF5" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="12" cy="16.5" r="1.5" fill="#6C4CF5" />
            </svg>
          </div>

          <h1>
            Forgot password?
          </h1>
          <p>
            Enter the email associated with your Moodly account.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="forgot-form-shell">
        <div className="forgot-form">
          <Input
            label="Email"
            placeholder="alex@example.com"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError('');
            }}
            error={emailError}
            autoComplete="email"
            inputMode="email"
            className={emailError ? 'forgot-input forgot-input-error' : 'forgot-input'}
          />
          <div className="forgot-submit">
            <Button
              variant="primary"
              onClick={handleSend}
              loading={loading}
              disabled={loading}
              className="forgot-primary-button"
            >
              Send Reset Link
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
