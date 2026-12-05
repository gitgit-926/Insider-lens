import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, Info, Lock, Shield } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isExternalAuthConfigured, signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: string } | null)?.from && (location.state as { from?: string }).from !== '/login'
      ? (location.state as { from: string }).from
      : '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const result = await signIn({ email, password, rememberMe });
    setSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.error ?? 'Authentication could not be completed.');
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-[400px] space-y-5">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-primary shadow-sm">
            <Shield className="h-5 w-5" strokeWidth={1.85} />
          </div>
          <h1 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
            InsiderLens
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Behavior-Aware Insider Threat Monitoring &amp; Investigation
          </p>
        </div>

        {/* Centred Authentication Panel */}
        <div className="rounded-md border border-border bg-card p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-foreground">Sign in to your workspace</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Enter your security operations credentials to continue.
            </p>
          </div>

          {!isExternalAuthConfigured ? (
            <div className="mb-4 flex items-start gap-2 rounded border border-border bg-secondary px-3 py-2 text-[11px] text-muted-foreground">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-info" />
              <span>
                External identity provider integration is not yet configured. Sign-in establishes a
                local analyst session in this browser.
              </span>
            </div>
          ) : null}

          {errorMsg ? (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded border border-status-critical/35 bg-status-critical/10 px-3 py-2 text-xs text-status-critical"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-medium text-foreground">
                Email address
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@organisation.org"
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-foreground"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice((prev) => !prev)}
                  className="text-[11px] font-medium text-primary hover:underline focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pr-9"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {forgotNotice ? (
              <div className="rounded border border-border bg-secondary px-3 py-2 text-[11px] text-muted-foreground">
                Password recovery workflows will connect to the central identity provider when
                directory authentication is provisioned. Contact your system administrator for
                assistance.
              </div>
            ) : null}

            <div className="flex items-center justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-input accent-primary"
                />
                <span>Remember me on this workstation</span>
              </label>
            </div>

            <Button type="submit" disabled={submitting} className="w-full h-9 text-xs font-medium">
              <Lock className="h-3.5 w-3.5" />
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </div>

        {/* Security Notice Footer */}
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          Authorised security operations access only. Recorded telemetry and behavioural alerts
          support human review and do not establish malicious intent.
        </p>
      </div>
    </div>
  );
}
