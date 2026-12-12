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
      await login({ email, password });
      navigate('/');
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
    <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-6xl grid-cols-1 overflow-hidden rounded-[2rem] border border-white/10 bg-[#11111A] shadow-2xl lg:grid-cols-12">
      {/* LEFT VISUAL PANEL */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 lg:col-span-6 lg:flex">
        <img
          src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80"
          alt="Live concert crowd"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080D] via-[#08080D]/60 to-purple-900/50" />

        <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs font-semibold text-[#C4FF4D] backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          <span>EventHub Live Pass</span>
        </div>

        <div className="relative z-10 space-y-4">
          <h2 className="font-display text-4xl font-bold leading-tight text-white">
            Your Next Great Experience Starts Here.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-zinc-200">
            Discover experiences. Find your people. Make memories. Instant digital tickets with
            live seat locks.
          </p>
        </div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div className="flex flex-col justify-center p-7 sm:p-12 lg:col-span-6">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8B5CF6]/20 text-[#C4FF4D] border border-[#8B5CF6]/30">
              <Ticket className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-bold text-white">Welcome back</h1>
            <p className="text-sm text-zinc-400">
              Sign in to explore upcoming events and access your tickets.
            </p>
            <p className="text-xs font-medium text-purple-300 lg:hidden">
              Your Next Great Experience Starts Here.
            </p>
          </div>

          {registeredMessage && (
            <div className="rounded-2xl border border-[#C4FF4D]/40 bg-[#C4FF4D]/10 px-4 py-3 text-sm text-[#C4FF4D]">
              {registeredMessage}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-white/10 bg-[#08080D] py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#C4FF4D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/10 bg-[#08080D] py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#C4FF4D] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C4FF4D] py-3 text-sm font-bold text-[#08080D] shadow-lg shadow-[#C4FF4D]/15 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-2xl border border-white/10 bg-[#08080D] p-4 text-xs text-zinc-400 space-y-2.5">
            <p className="font-semibold text-zinc-300">Quick Demo Access (Seeded Accounts)</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('user@eventhub.com', 'User@123')}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-zinc-200 transition hover:border-[#C4FF4D] hover:text-white"
              >
                Fill Demo User
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@eventhub.com', 'Admin@123')}
                className="rounded-full border border-purple-500/30 bg-purple-500/15 px-3 py-1.5 text-purple-200 transition hover:border-purple-400 hover:text-white"
              >
                Fill Admin
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-zinc-400">
            New to EventHub?{' '}
            <Link to="/register" className="font-semibold text-[#C4FF4D] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
