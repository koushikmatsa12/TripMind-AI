import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              width?: number;
              logo_alignment?: 'left' | 'center';
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  mode?: 'signin' | 'signup';
  onSuccess: () => void;
  onError: (message: string) => void;
}

const GSI_SCRIPT_ID = 'google-identity-services-script';

const GoogleMark: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.05v3.14C3.06 21.14 7.21 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.39.38-2.02V6.84H1.05A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.05 5.16l3.98-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.06 2.86 1.05 6.84l3.98 3.14c.98-2.94 3.73-5.23 6.97-5.23Z"
    />
  </svg>
);

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  mode = 'signin',
  onSuccess,
  onError,
}) => {
  const { googleLogin } = useAuth();
  const { theme } = useTheme();
  const buttonContainerRef = useRef<HTMLDivElement>(null);

  const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  const [clientId, setClientId] = useState<string>(envClientId);
  const [isCheckingConfig, setIsCheckingConfig] = useState<boolean>(!envClientId);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [gsiReady, setGsiReady] = useState<boolean>(false);
  const [scriptFailed, setScriptFailed] = useState<boolean>(false);
  const [showSetupNote, setShowSetupNote] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadProviderConfig = async () => {
      if (envClientId) {
        setClientId(envClientId);
        setIsCheckingConfig(false);
        return;
      }
      try {
        const providers = await api.getAuthProviders();
        if (active && providers?.google?.enabled && providers.google.client_id) {
          setClientId(providers.google.client_id);
        }
      } catch {
        // Non-fatal: fallback UI stays available cleanly
      } finally {
        if (active) setIsCheckingConfig(false);
      }
    };
    loadProviderConfig();
    return () => {
      active = false;
    };
  }, [envClientId]);

  useEffect(() => {
    if (!clientId) return;
    let active = true;

    const initGoogleButton = () => {
      if (!active || !window.google?.accounts?.id || !buttonContainerRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response: { credential?: string }) => {
            if (!response.credential) {
              onError('Google sign-in did not return an ID token.');
              return;
            }
            setIsVerifying(true);
            onError('');
            try {
              await googleLogin(response.credential);
              onSuccess();
            } catch (err: any) {
              onError(err.message || 'Google sign-in failed');
            } finally {
              setIsVerifying(false);
            }
          },
        });

        buttonContainerRef.current.innerHTML = '';
        const containerWidth = Math.min(Math.max(buttonContainerRef.current.offsetWidth || 320, 240), 400);
        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          width: containerWidth,
          logo_alignment: 'center',
        });
        setGsiReady(true);
      } catch {
        setScriptFailed(true);
      }
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return () => {
        active = false;
      };
    }

    let script = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = GSI_SCRIPT_ID;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const onLoad = () => initGoogleButton();
    const onScriptError = () => {
      if (active) setScriptFailed(true);
    };

    script.addEventListener('load', onLoad);
    script.addEventListener('error', onScriptError);
    return () => {
      active = false;
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onScriptError);
    };
  }, [clientId, theme, mode, googleLogin, onSuccess, onError]);

  const handleFallbackClick = () => {
    if (!clientId) {
      setShowSetupNote(v => !v);
      return;
    }
    if (scriptFailed) {
      onError('Google sign-in script failed to load. Check your connection or browser blocker.');
    }
  };

  return (
    <div className="space-y-2.5">
      {clientId && !scriptFailed ? (
        <div className="relative">
          <div
            ref={buttonContainerRef}
            className="w-full flex justify-center min-h-[42px]"
          />
          {isVerifying && (
            <div className="mt-1.5 text-center text-[11px] font-medium text-[#6B655E] dark:text-zinc-400">
              Verifying Google account...
            </div>
          )}
          {!gsiReady && !isVerifying && (
            <button
              type="button"
              disabled
              className="w-full py-3 px-5 rounded-full border border-[#E5DEC9] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-[#222222] dark:text-zinc-200 flex items-center justify-center gap-2.5 opacity-70"
            >
              <GoogleMark />
              <span>Loading Google Sign-In...</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            disabled={isCheckingConfig}
            onClick={handleFallbackClick}
            className="w-full py-3 px-5 rounded-full border border-[#E5DEC9] dark:border-zinc-700 bg-[#FFFDF9] hover:bg-[#FAF6EE] dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold text-[#222222] dark:text-white flex items-center justify-center gap-2.5 shadow-sm transition-colors disabled:opacity-60"
          >
            <GoogleMark />
            <span>{mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
          </button>

          {showSetupNote && !clientId && (
            <p className="text-[11px] text-[#6B655E] dark:text-zinc-400 bg-[#FAF6EE] dark:bg-zinc-800/80 border border-[#EAE3D5] dark:border-zinc-700 rounded-xl px-3.5 py-2.5 leading-relaxed">
              Google Sign-In needs a <code className="font-mono font-semibold">GOOGLE_CLIENT_ID</code> from Google Cloud Console in{' '}
              <code className="font-mono">backend/.env</code> (and your domain in Authorized JavaScript Origins). Email &amp; password above works immediately.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
