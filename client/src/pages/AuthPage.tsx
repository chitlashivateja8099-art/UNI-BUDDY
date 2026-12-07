import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  BookOpen,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { isFirebaseClientConfigured, sendFirebasePasswordReset } from '../services/firebase';
import type { UserRole } from '../types';

type AuthMode = 'signin' | 'signup' | 'forgot';

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: 'Student', label: 'Student', desc: 'Exploring courses & campus life' },
  { value: 'Parent', label: 'Parent', desc: 'Comparing fees, hostels & safety' },
  { value: 'Applicant', label: 'Applicant', desc: 'Tracking admissions & exams' },
];

export function AuthPage() {
  const { login, register, loginWithGoogle, systemStatus } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Student');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetCode, setResetCode] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        await login(email, password);
      } else if (mode === 'signup') {
        await register(name, email, password, role);
      } else if (mode === 'forgot') {
        if (resetStep === 'request') {
          if (isFirebaseClientConfigured) {
            await sendFirebasePasswordReset(email);
            setNotice('Password reset email sent via Firebase Authentication.');
          } else {
            const res = await apiRequest<{ message: string; demoResetCode: string }>(
              '/api/auth/forgot-password',
              {
                method: 'POST',
                body: JSON.stringify({ email }),
              }
            );
            setDemoCodeHint(res.demoResetCode);
            setNotice(res.message);
            setResetStep('verify');
          }
        } else {
          const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, resetCode, newPassword }),
          });
          setNotice(res.message);
          setMode('signin');
          setResetStep('request');
          setPassword('');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await loginWithGoogle(role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoStudentLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('student@unibuddy.edu', 'UniBuddy@2026');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex flex-col lg:flex-row">
      {/* Left Editorial Showcase Panel */}
      <div className="lg:w-[46%] bg-gradient-to-br from-[#3A2212] via-[#4A2E1B] to-[#2C1B10] text-[#FAF6F0] p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #C69F59 1px, transparent 1px), radial-gradient(circle at 80% 70%, #C69F59 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        <div className="relative z-10">
          <Logo size="lg" light />
          <div className="mt-12 max-w-md">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF6F0]/10 border border-[#C69F59]/30 text-[#E6C78B] text-xs font-medium tracking-wide">
              <Sparkles size={13} />
              AI-Powered University Guidance
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold leading-[1.12] mt-5 text-[#FFFDF9]">
              Your Academic Journey, Clearly Guided.
            </h1>
            <p className="mt-4 text-[#DFD2C0] text-sm sm:text-base leading-relaxed">
              Explore 12+ premier Indian universities, compare fees and placements side-by-side, and
              speak naturally with UniBuddy’s university-scoped AI & voice assistant.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: BookOpen, title: 'University-Scoped AI', desc: 'Zero cross-campus mixups' },
              { icon: ShieldCheck, title: 'Verified Reference Info', desc: 'Clear official links & disclaimers' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-[#FAF6F0]/8 border border-[#C69F59]/20 p-4 backdrop-blur-sm"
              >
                <item.icon size={18} className="text-[#E6C78B] mb-2" />
                <p className="text-sm font-semibold text-[#FFFDF9]">{item.title}</p>
                <p className="text-xs text-[#D8C7B0] mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#FAF6F0]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D8C7B0]">
            <span>
              Auth Mode:{' '}
              <strong className="text-[#E6C78B]">
                {isFirebaseClientConfigured ? 'Firebase Authentication' : 'Local SQLite Auth (Demo Ready)'}
              </strong>
            </span>
            <span>
              AI Engine:{' '}
              <strong className="text-[#E6C78B]">
                {systemStatus?.geminiConfigured ? 'Gemini Live' : 'Demo Knowledge Mode'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md bg-[#FFFDF9] border border-[#E6D9C7] rounded-3xl shadow-warm-lg p-7 sm:p-9"
        >
          {/* Mode Tabs */}
          {mode !== 'forgot' ? (
            <div className="flex rounded-2xl bg-[#F4EDE2] p-1 mb-7">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setNotice('');
                }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[#FFFDF9] text-[#2C1B10] shadow-sm'
                    : 'text-[#6E5846] hover:text-[#2C1B10]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                  setNotice('');
                }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#FFFDF9] text-[#2C1B10] shadow-sm'
                    : 'text-[#6E5846] hover:text-[#2C1B10]'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setResetStep('request');
                  setError('');
                  setNotice('');
                }}
                className="text-xs font-semibold text-[#9A7430] hover:underline cursor-pointer"
              >
                ← Back to Sign In
              </button>
              <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] mt-2">
                Reset Your Password
              </h2>
              <p className="text-xs text-[#6E5846] mt-1">
                Recover access to your UniBuddy account.
              </p>
            </div>
          )}

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="auth-err"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 rounded-xl bg-[#FDF2F0] border border-[#E5B8B0] px-4 py-3 text-xs font-medium text-[#8C2D19]"
              >
                {error}
              </motion.div>
            )}

            {notice && (
              <motion.div
                key="auth-ok"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 rounded-xl bg-[#F4F7EE] border border-[#C6D4AE] px-4 py-3 text-xs font-medium text-[#3D5220]"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                  <div>
                    <p>{notice}</p>
                    {demoCodeHint && (
                      <p className="mt-1 font-mono font-bold text-[#2C1B10]">
                        Demo Reset Code: {demoCodeHint}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]"
                  />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ananya Kulkarni"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] placeholder:text-[#9E8A78] focus:outline-none focus:border-[#9A7430] focus:ring-2 focus:ring-[#9A7430]/15"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] placeholder:text-[#9E8A78] focus:outline-none focus:border-[#9A7430] focus:ring-2 focus:ring-[#9A7430]/15"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#4A2E1B]">Password</label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setNotice('');
                      }}
                      className="text-xs font-medium text-[#9A7430] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] placeholder:text-[#9E8A78] focus:outline-none focus:border-[#9A7430] focus:ring-2 focus:ring-[#9A7430]/15"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5846] hover:text-[#2C1B10] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'forgot' && resetStep === 'verify' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
                    Reset Code
                  </label>
                  <div className="relative">
                    <KeyRound
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]"
                    />
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="Enter reset code"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm uppercase font-mono text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
                  />
                </div>
              </>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#4A2E1B] mb-2">
                  I am joining UniBuddy as a:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => {
                    const active = role === r.value;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#4A2E1B] border-[#4A2E1B] text-[#FFFDF9] shadow-sm'
                            : 'bg-[#FAF6F0] border-[#E2D5C3] text-[#4A2E1B] hover:border-[#B68D40]'
                        }`}
                      >
                        <p className="text-xs font-bold">{r.label}</p>
                        <p
                          className={`text-[10px] mt-0.5 leading-tight ${
                            active ? 'text-[#E6D9C7]' : 'text-[#6E5846]'
                          }`}
                        >
                          {r.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] disabled:opacity-60 text-[#FFFDF9] font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'signin'
                  ? 'Sign In to Dashboard'
                  : mode === 'signup'
                  ? 'Create UniBuddy Account'
                  : resetStep === 'request'
                  ? 'Send Reset Code'
                  : 'Update Password'}
              </span>
              <ArrowRight size={16} />
            </button>
          </form>

          {mode !== 'forgot' && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E6D9C7]" />
                <span className="text-[11px] uppercase tracking-wider text-[#8C7561] font-medium">
                  or continue with
                </span>
                <div className="h-px flex-1 bg-[#E6D9C7]" />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#D8C7B0] text-[#2C1B10] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-2H12z"
                    />
                  </svg>
                  <span>
                    {isFirebaseClientConfigured
                      ? 'Continue with Google (Firebase)'
                      : 'Continue with Google (Demo OAuth)'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleDemoStudentLogin}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F4EDE2]/70 hover:bg-[#EAE0D0] border border-[#E2D5C3] text-[#4A2E1B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Quick Demo Access — Sign in as Aarav Sharma (student@unibuddy.edu)
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
