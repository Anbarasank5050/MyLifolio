import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

export default function AuthScreen({ initialError = '' }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } }
        });

        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage('Account created. To continue without email verification, turn off Confirm email in your Supabase Auth settings, then sign in.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (signInError) throw signInError;
      }
    } catch (requestError) {
      setError(requestError.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setMessage('');
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-950/40">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Kinetix LMS</h1>
          <p className="mt-2 text-sm text-slate-400">Your personal learning workspace</p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950 p-1 mb-6">
            <button
              type="button"
              onClick={() => changeMode('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => changeMode('signup')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${mode === 'signup' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Create account
            </button>
          </div>

          <h2 className="text-lg font-bold">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-1 mb-6 text-sm text-slate-400">
            {mode === 'signup' ? 'Your learning data will be saved to your account.' : 'Sign in to open your learning workspace.'}
          </p>

          {!isSupabaseConfigured && (
            <div role="alert" className="mb-5 rounded-xl border border-amber-800 bg-amber-950/50 p-3 text-sm text-amber-200">
              Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 flex gap-2 rounded-xl border border-rose-900 bg-rose-950/50 p-3 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div role="status" className="mb-5 rounded-xl border border-emerald-900 bg-emerald-950/50 p-3 text-sm text-emerald-200">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">Name</span>
                <span className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 focus-within:border-indigo-500">
                  <User className="h-4 w-4 text-slate-500" />
                  <input
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Email</span>
              <span className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 focus-within:border-indigo-500">
                <Mail className="h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Password</span>
              <span className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 focus-within:border-indigo-500">
                <Lock className="h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={!isSupabaseConfigured || submitting}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Each account has its own private learning workspace.
          </p>
        </section>
      </div>
    </main>
  );
}
