import type { User } from '@supabase/supabase-js';
import React, { useState } from 'react';
import { isCloudConfigured, supabase } from '../lib/supabase';

export type SyncStatus = 'guest' | 'syncing' | 'saved' | 'error';

interface AuthModalProps {
  user: User | null;
  syncStatus: SyncStatus;
  onClose: () => void;
  onSignOut: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  user,
  syncStatus,
  onClose,
  onSignOut,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setInfo(null);
    setBusy(true);

    try {
      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpErr) {
          setError(signUpErr.message);
        } else if (data.session) {
          onClose();
        } else {
          setInfo('Account created! Check your email to confirm, then sign in.');
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
        } else {
          onClose();
        }
      }
    } catch {
      setError('Something went wrong — please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) return;
    setError(null);
    setBusy(true);
    try {
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setBusy(false);
      }
    } catch {
      setError('Could not start Google Sign-In.');
      setBusy(false);
    }
  };

  const handleSignOutClick = async () => {
    setBusy(true);
    await onSignOut();
    setBusy(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="card auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-header">
          <h2>{user ? '☁️ Cloud Account' : '🔑 Sign In & Save Progress'}</h2>
          <button className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {!isCloudConfigured ? (
          <div className="auth-unconfigured">
            <p>
              <strong>Guest Mode Active:</strong> Your progress is currently saved in this browser.
            </p>
            <p>
              To enable per-user accounts and cloud sync across devices, add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (see{' '}
              <code>DEPLOY.md</code>).
            </p>
          </div>
        ) : user ? (
          <div className="auth-signed-in">
            <p className="auth-email">
              Signed in as <strong>{user.email}</strong>
            </p>
            <p className="auth-sync-note">
              {syncStatus === 'syncing'
                ? '☁️ Syncing your character, stars, and word lists...'
                : syncStatus === 'error'
                  ? '⚠️ Cloud sync paused — changes are still saved locally.'
                  : '✅ Your character, stars, custom words, and level progress are safely synced to the cloud!'}
            </p>
            <button
              className="btn btn-secondary"
              disabled={busy}
              onClick={handleSignOutClick}
            >
              Sign Out (Switch to Guest Mode)
            </button>
          </div>
        ) : (
          <>
            <p className="auth-intro">
              Sign in so each player keeps their own character, stars, custom words, and level progress on any device. Any guest progress you already have will be saved to your account!
            </p>

            <button
              type="button"
              className="btn btn-google"
              disabled={busy}
              onClick={handleGoogleSignIn}
            >
              <span>G</span> Continue with Google
            </button>

            <div className="auth-divider">
              <span>or use email</span>
            </div>

            <div className="auth-mode-tabs">
              <button
                type="button"
                className={`tab-btn ${mode === 'signin' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setInfo(null);
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setInfo(null);
                }}
              >
                Create Account
              </button>
            </div>

            <form className="vocab-form" onSubmit={handleEmailAuth}>
              <label className="vocab-field">
                <span>Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="parent@example.com"
                  autoComplete="email"
                />
              </label>

              <label className="vocab-field">
                <span>Password</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
              </label>

              {error && <div className="vocab-error">{error}</div>}
              {info && <div className="auth-info">{info}</div>}

              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy
                  ? 'Please wait...'
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Sign In'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
