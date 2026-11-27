'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert, KeyRound, UserCheck, CheckCircle2, Shield, User } from 'lucide-react';
import PublicShell from '@/components/layout/PublicShell';
import { api, setToken } from '@/lib/api';
import { HOME } from '@/lib/session';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [answer, setAnswer] = useState('');
  const [question, setQuestion] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [challengeLoading, setChallengeLoading] = useState(false);

  const newQuestion = useCallback(async () => {
    setAnswer('');
    setQuestion('');
    setChallengeLoading(true);
    try {
      const c = await api<{ question: string }>('/api/auth/challenge', { auth: false });
      setQuestion(c.question);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not load a security question. Please try again.');
    } finally {
      setChallengeLoading(false);
    }
  }, []);

  useEffect(() => {
    newQuestion();
  }, [newQuestion]);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r: any = await api('/api/auth/login', {
        body: { email, password, answer: answer.trim() },
        auth: false
      });
      setToken(r.token);
      window.location.href = HOME[r.user.role];
    } catch (e: unknown) {
      setToken(null);
      setErr(e instanceof Error ? e.message : 'Authentication error. Please verify your credentials and math challenge.');
      setBusy(false);
      newQuestion();
    }
  }

  return (
    <PublicShell>
      <div className="container-x max-w-md py-12">
        <form onSubmit={go} className="card-pad space-y-4 border-t-4 border-t-[#0b2545] shadow-md bg-white">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield size={22} className="text-[#ea580c]" />
              <h1 className="text-xl font-bold text-[#0b2545]">Official Staff Sign In</h1>
            </div>
          </div>

          {err && (
            <p role="alert" className="rounded bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
              {err}
            </p>
          )}

          <div>
            <label className="label" htmlFor="em">Official Email ID</label>
            <input
              id="em"
              type="email"
              autoComplete="username"
              className="input text-xs"
              placeholder="officer@margdrishti.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="pw">Account Password</label>
            <input
              id="pw"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="input text-xs"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Mathematical Security Challenge */}
          <div className="rounded border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="label mb-0" htmlFor="ans">
                Verify You Are a Human:
              </label>
              <button
                type="button"
                onClick={newQuestion}
                className="flex items-center gap-1 text-[11px] text-[#0b2545] font-semibold hover:underline disabled:opacity-50"
                aria-label="Generate a new question"
                disabled={challengeLoading}
              >
                <RefreshCw size={11} /> {challengeLoading ? 'Generating…' : 'New Equation'}
              </button>
            </div>
            <p className="text-2xl font-bold tracking-wider text-[#0b2545] font-mono" aria-live="polite" aria-busy={challengeLoading}>
              {question || (challengeLoading ? 'Loading…' : 'Unavailable')}
            </p>
            <input
              id="ans"
              className="input text-xs max-w-[12rem] font-mono text-center"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Your answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
            />
            <p className="text-[10px] text-slate-500">
              Anti-automation security verification.
            </p>
          </div>

          <button
            type="submit"
            className="btn-primary w-full text-xs py-2.5"
            disabled={busy || challengeLoading || !question}
          >
            {busy ? 'Authenticating Officer Credentials…' : 'Authenticate & Enter Dashboard'}
          </button>
        </form>
      </div>
    </PublicShell>
  );
}
