import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Sparkles, User as UserIcon, UserPlus } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length === 0) {
      setError('Full name is required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/login', { state: { message: 'Account created successfully. Please sign in.' } });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to create account'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-6xl grid-cols-1 overflow-hidden rounded-[2rem] border border-[#ECEAF2] bg-white card-shadow-soft lg:grid-cols-12">
      {/* LEFT VISUAL PANEL */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 lg:col-span-6 lg:flex">
        <img
          src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80"
          alt="Festival stage lights"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#252238]/85 via-[#252238]/35 to-[#8155E8]/40" />

        <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#8155E8] shadow-sm backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Join The Community</span>
        </div>

        <div className="relative z-10 space-y-3">
          <h2 className="font-display text-4xl font-bold leading-tight text-white">
            Your Next Great Experience Starts Here.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-white/90">
            Create your free EventHub pass to save favorite shows, book seats in seconds, and
            manage your digital tickets.
          </p>
        </div>
      </div>

      {/* RIGHT LIGHT FORM PANEL */}
      <div className="flex flex-col justify-center bg-white p-7 sm:p-12 lg:col-span-6">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFE5F0] text-[#B8326A]">
              <UserPlus className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-bold text-[#252238]">Create your account</h1>
            <p className="text-sm text-[#777487]">
              Step into concerts, tech conferences, sports, and theatre.
            </p>
          </div>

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
              <label htmlFor="name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A5A2B1]" />
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A5A2B1]" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A5A2B1]" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-3 pl-10 pr-4 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8155E8] py-3 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-sm text-[#777487]">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#8155E8] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
