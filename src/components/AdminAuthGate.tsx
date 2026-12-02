import { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, Lock, LogIn, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';

interface AdminAuthGateProps {
  user: User | null;
  authReady: boolean;
  isAuthorized: boolean;
  checkingRole: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onBackToShop: () => void;
}

export function AdminAuthGate({
  user,
  authReady,
  isAuthorized,
  checkingRole,
  onSignIn,
  onSignOut,
  onBackToShop,
}: AdminAuthGateProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete sign-in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady || checkingRole) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-10 text-center flex flex-col items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low flex items-center justify-center">
            <Lock className="w-5 h-5 text-light-secondary animate-pulse" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Verifying Studio Authorization
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Checking your administrator credentials...
          </p>
        </div>
      </div>
    );
  }

  if (user && !isAuthorized) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Storefront</span>
        </button>

        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-8 sm:p-10 shadow-sm flex flex-col gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-error">
                Access Denied
              </span>
              <h1 className="font-headline text-headline-lg text-light-on-surface mt-1">
                Unauthorized Account
              </h1>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant">
            Signed in as <strong className="font-semibold text-light-on-surface">{user.email}</strong>. This Google account does not have administrator privileges to manage products or customer orders.
          </p>

          {authError && (
            <p role="alert" className="font-body text-body-sm text-light-error">
              {authError}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{signingIn ? 'Switching...' : 'Switch Google Account'}</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Storefront</span>
      </button>

      <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-8 sm:p-10 shadow-sm flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
              GOODLUCK SHOEMART Studio Operations
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface mt-1">
              Admin Authorization Login
            </h1>
          </div>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant">
          Sign in with an authorized administrator Google account to upload new footwear silhouettes, adjust catalog pricing and stock, and manage customer order fulfillment.
        </p>

        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Access is verified against Firebase Authentication and enforced by Firestore security rules. Unverified or non-admin accounts cannot mutate inventory or view customer delivery records.
          </p>
        </div>

        {authError && (
          <p role="alert" className="font-body text-body-sm text-light-error">
            {authError}
          </p>
        )}

        <button
          type="button"
          disabled={signingIn}
          onClick={handleGoogleSignIn}
          className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
        </button>
      </div>
    </div>
  );
}
