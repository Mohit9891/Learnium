import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// A valid Google Web client ID always ends with .apps.googleusercontent.com.
const CLIENT_ID_VALID =
  GOOGLE_CLIENT_ID.length > 20 && GOOGLE_CLIENT_ID.endsWith('.apps.googleusercontent.com');

// Google Identity Services can only be initialized once per page, so the
// callback reads the latest handlers from here instead of closing over the
// first render (which could be stale after a route change).
let gsiInitialized = false;
let authHandlers = {
  login: null,
  navigate: null,
  from: '/exams',
  setError: () => {},
  setIsSubmitting: () => {},
};

// GIS accepts widths between 200 and 400px.
const MIN_BUTTON_WIDTH = 200;
const MAX_BUTTON_WIDTH = 400;
const DEFAULT_BUTTON_WIDTH = 300;

function clampWidth(width) {
  return Math.max(MIN_BUTTON_WIDTH, Math.min(MAX_BUTTON_WIDTH, Math.round(width) || DEFAULT_BUTTON_WIDTH));
}

// Google Identity Services button: renders the real Google button when
// VITE_GOOGLE_CLIENT_ID is set; falls back to the legacy redirect link.
export default function GoogleSignInButton({ from = '/exams' }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const [error, setError] = useState('');
  const [gisReady, setGisReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Measured width of the space the card gives us. The Google iframe has a
  // fixed pixel width, so a hard-coded 320px used to overflow mobile cards.
  const [buttonWidth, setButtonWidth] = useState(0);

  useEffect(() => {
    authHandlers = { login, navigate, from, setError, setIsSubmitting };
  }, [login, navigate, from]);

  useEffect(() => {
    if (!CLIENT_ID_VALID) return;
    if (window.google?.accounts?.id) {
      setGisReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setGisReady(true);
    script.onerror = () => setError('Could not load Google sign-in. Check your connection and reload.');
    document.head.appendChild(script);
    return () => {
      // Keep the script cached for other pages; just mark not ready on unmount.
      setGisReady(false);
    };
  }, []);

  // Keep the button width in sync with the card so it never spills out.
  // Measured before paint (useLayoutEffect) to avoid a one-frame overflow,
  // with both ResizeObserver and window resize as triggers.
  useLayoutEffect(() => {
    const el = buttonRef.current;
    if (!el) return undefined;
    const measure = () => {
      const next = clampWidth(el.getBoundingClientRect().width);
      setButtonWidth((prev) => (prev === next ? prev : next));
    };
    measure();
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (!gisReady || !CLIENT_ID_VALID || !window.google?.accounts?.id) return;
    try {
      // Only initialize once globally to avoid "called multiple times" warning
      if (!gsiInitialized) {
        gsiInitialized = true;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            const {
              login: signIn,
              navigate: goTo,
              from: target,
              setError: showError,
              setIsSubmitting: setBusy,
            } = authHandlers;
            setBusy(true);
            try {
              const res = await api.post('/auth/google', { idToken: response.credential });
              signIn(res.data.user, res.data.token);
              goTo(target, { replace: true });
            } catch (err) {
              showError(err.response?.data?.message || 'Google sign-in failed. Try again.');
            } finally {
              setBusy(false);
            }
          },
          // Catches popup-level failures (e.g. invalid_client) and shows them
          // inline instead of leaving the user on a dead Google error page.
          error_callback: (err) => {
            const showError = authHandlers.setError;
            if (err?.type === 'invalid_client') {
              showError(
                'Google rejected this app\'s client ID (invalid_client). Make sure VITE_GOOGLE_CLIENT_ID matches the Web client ID in Google Cloud Console → Credentials, and that you redeployed after changing it.'
              );
            } else if (err?.type === 'origin_mismatch') {
              showError(
                `Google doesn't allow sign-in from this address (origin_mismatch). In Google Cloud Console → Credentials → your Web client → Authorized JavaScript origins, add exactly: ${window.location.origin}`
              );
            } else {
              showError('Google sign-in was blocked. Close the popup and try again.');
            }
          },
        });
      }
      if (buttonRef.current) {
        const width = clampWidth(buttonWidth);
        buttonRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width,
        });
      }
    } catch {
      setError('Could not initialize Google sign-in.');
      setIsSubmitting(false);
    }
  }, [gisReady, buttonWidth]);

  if (!CLIENT_ID_VALID) {
    return (
      <div className="w-full">
        <a
          href={`${API_BASE}/auth/google`}
          className="block w-full text-center py-3 rounded-md border border-hairline-cool text-ink-deep font-ui text-sm font-bold uppercase tracking-[0.2px] hover:border-violet transition"
        >
          Continue with Google
        </a>
        {GOOGLE_CLIENT_ID && (
          <p className="mt-2 text-caption text-amber-700 bg-amber-50 rounded-md px-3 py-2">
            Google button disabled: VITE_GOOGLE_CLIENT_ID doesn't look like a real Web client ID (it must end with
            .apps.googleusercontent.com). Using redirect sign-in instead.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* GIS injects its iframe here. Keep this node empty in React so React
          never reconciles against Google-managed DOM (that caused the squeezed,
          duplicated status text). */}
      <div ref={buttonRef} className="flex min-h-[40px] w-full items-center justify-center" />
      {!gisReady && !error && (
        <p className="mt-2 text-caption text-ink/50 text-center">Loading Google sign-in...</p>
      )}
      {isSubmitting && (
        <p className="mt-2 text-caption text-ink/50 text-center">Signing in with Google...</p>
      )}
      {error && <p className="mt-2 text-caption text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</p>}
    </div>
  );
}
