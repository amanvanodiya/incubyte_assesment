import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Sparkles, Ticket } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const registeredMessage = (location.state as { message?: string } | null)?.message;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email, password });
      navigate(loggedInUser.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-6xl grid-cols-1 overflow-hidden rounded-[2rem] border border-[#ECEAF2] bg-white card-shadow-soft lg:grid-cols-12">
      {/* LEFT VISUAL PANEL */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 lg:col-span-6 lg:flex">
        <img
          src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80"
          alt="Live concert crowd"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#252238]/85 via-[#252238]/35 to-[#8155E8]/40" />

        <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#8155E8] shadow-sm backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          <span>EventHub Live Pass</span>
        </div>

        <div className="relative z-10 space-y-3">
          <h2 className="font-display text-4xl font-bold leading-tight text-white">
            Your Next Great Experience Starts Here.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-white/90">
            Discover experiences. Find your people. Make memories. Instant digital tickets with
            live seat locks.
          </p>
        </div>
      </div>

      {/* RIGHT LIGHT FORM PANEL */}
      <div className="flex flex-col justify-center bg-white p-7 sm:p-12 lg:col-span-6">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEE7FF] text-[#8155E8]">
              <Ticket className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-bold text-[#252238]">Welcome back</h1>
            <p className="text-sm text-[#777487]">
              Sign in to explore upcoming events and access your tickets.
            </p>
            <p className="text-xs font-semibold text-[#8155E8] lg:hidden">
              Your Next Great Experience Starts Here.
            </p>
          </div>

          {registeredMessage && (
            <div className="rounded-2xl border border-[#C3EBD4] bg-[#E4F7EC] px-4 py-3 text-sm font-medium text-[#177245]">
              {registeredMessage}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A5A2B1]" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A5A2B1]" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8155E8] py-3 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-4 text-xs text-[#777487] space-y-2.5">
            <p className="font-bold text-[#252238]">Quick Demo Access (Seeded Accounts)</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('user@eventhub.com', 'User@123')}
                className="rounded-full border border-[#DDD2FE] bg-[#EEE7FF] px-3.5 py-1.5 font-semibold text-[#6338D6] transition hover:bg-[#E4D9FF]"
              >
                Fill Demo User
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@eventhub.com', 'Admin@123')}
                className="rounded-full border border-[#C9E0FE] bg-[#E4F0FF] px-3.5 py-1.5 font-semibold text-[#2357B8] transition hover:bg-[#D4E6FE]"
              >
                Fill Admin
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-[#777487]">
            New to EventHub?{' '}
            <Link to="/register" className="font-bold text-[#8155E8] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
