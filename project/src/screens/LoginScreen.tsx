import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Input, PasswordInput } from '../components/ui/Input';
import { Checkbox } from '../components/ui/Checkbox';
import { ErrorMessage } from '../components/ui/StatusMessage';
import { BackButton } from '../components/ui/BackButton';
import { loginUser } from '../store/authStore';
import { useAuth } from '../contexts/AuthContext';

interface Props {
  onBack: () => void;
  onSuccess: (firstName: string) => void;
  onSignUp: () => void;
  onForgotPassword: () => void;
}

export function LoginScreen({ onBack, onSuccess, onSignUp, onForgotPassword }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);

  function clearErrors() {
    setEmailError('');
    setPasswordError('');
    setGlobalError('');
  }

  function validate(): boolean {
    let valid = true;
    if (!email.trim()) {
      setEmailError('Email is required.');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address.');
      valid = false;
    }
    if (!password) {
      setPasswordError('Password is required.');
      valid = false;
    }
    return valid;
  }

  async function handleLogin() {
    clearErrors();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const result = loginUser({ email, password });
    if (!result.success) {
      if (result.error.includes('No account')) {
        setEmailError(result.error);
      } else {
        setPasswordError(result.error);
      }
      setLoading(false);
      return;
    }
    login(result.user, rememberMe);
    setLoading(false);
    onSuccess(result.user.firstName);
  }

  return (
    <div className="login-screen">

      {/* Editorial header */}
      <div className="login-header">
        <BackButton onClick={onBack} />
        <div className="login-heading">
          <span className="login-eyebrow">WELCOME TO MOODLY</span>
          <h1>
            Welcome back
          </h1>
          <p>
            Log in to continue your Moodly experience.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="login-form-shell">
        <div className="login-form">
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
            className={emailError ? 'login-input login-input-error' : 'login-input'}
          />

          {/* Password + forgot link */}
          <div className="login-password-field">
            <div className="login-password-heading">
              <label>
                Password
              </label>
              <button
                type="button"
                onClick={onForgotPassword}
                className="login-forgot-link"
              >
                Forgot password?
              </button>
            </div>
            <PasswordInput
              placeholder="Your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError('');
              }}
              error={passwordError}
              autoComplete="current-password"
              className={passwordError ? 'login-input login-input-error' : 'login-input'}
            />
          </div>

          <div className="login-remember">
            <Checkbox
              id="remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              label="Remember me"
            />
          </div>

          {globalError && <ErrorMessage message={globalError} />}

          <div className="login-submit">
            <Button
              variant="primary"
              onClick={handleLogin}
              loading={loading}
              disabled={loading}
              className="login-primary-button"
            >
              Log In
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="login-signup-footer">
          <span>Don't have an account?</span>
          <button
            onClick={onSignUp}
            className="login-signup-link"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
