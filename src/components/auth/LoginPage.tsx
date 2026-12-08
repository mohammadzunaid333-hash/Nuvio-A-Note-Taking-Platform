import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AuthService } from '../../services/auth';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  RotateCw,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { NuvioLogo } from '../common/NuvioLogo';

type AuthMode = 'signin' | 'signup' | 'forgot-password';

export const LoginPage: React.FC = () => {
  const { setUser, showToast } = useApp();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const clearMessages = () => {
    setErrorMessage('');
    setSuccessMessage('');
  };

  // Google Sign-In (Real Firebase)
  const handleGoogleSignIn = async () => {
    clearMessages();
    setLoading(true);

    try {
      const profile = await AuthService.signInWithGoogle();
      setUser(profile);
      showToast('Authenticated with Google', `Welcome back, ${profile.name}`, 'success');
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      setErrorMessage(err.message || 'Google sign-in could not be completed.');
    } finally {
      setLoading(false);
    }
  };

  // Email Sign In
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const profile = await AuthService.loginWithEmail(cleanEmail, password);
      setUser(profile);
      showToast('Signed in successfully', `Welcome back, ${profile.name}`, 'success');
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Email Sign Up
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!cleanEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify and re-type.');
      return;
    }

    setLoading(true);
    try {
      const profile = await AuthService.registerWithEmail(cleanName, cleanEmail, password);
      setUser(profile);
      showToast('Account created successfully', `Welcome to NUVIO, ${profile.name}!`, 'success');
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration could not be completed.');
    } finally {
      setLoading(false);
    }
  };

  // Password Recovery
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage('Please enter the email address associated with your account.');
      return;
    }

    setLoading(true);
    try {
      await AuthService.requestPasswordReset(cleanEmail);
      setSuccessMessage(
        `A password reset link has been dispatched to ${cleanEmail}. Please check your inbox and spam folders.`
      );
      showToast('Password reset email sent', cleanEmail, 'info');
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-white px-4 py-12 select-none">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Header with Official NUVIO Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center mb-1">
            <NuvioLogo size="lg" alt="NUVIO Logo" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#202020]">
            {mode === 'signin' && 'Sign in to NUVIO'}
            {mode === 'signup' && 'Create your NUVIO account'}
            {mode === 'forgot-password' && 'Reset your password'}
          </h1>
          <p className="text-xs text-[#777777]">
            {mode === 'signin' && 'Unified workspace for notes, docs, and AI intelligence'}
            {mode === 'signup' && 'Get started with your distraction-free workspace'}
            {mode === 'forgot-password' && 'We will send a secure recovery link to your inbox'}
          </p>
        </div>

        {/* Auth Container Card */}
        <div className="border border-[#EAEAEA] rounded-xl p-6 bg-white shadow-2xs space-y-4">
          {/* Error & Success Banners */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-[11px] leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-2.5 text-xs text-emerald-800 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-[11px] leading-relaxed">{successMessage}</div>
            </div>
          )}

          {/* MODE: FORGOT PASSWORD */}
          {mode === 'forgot-password' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#777777] block">
                  Registered Email Address
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-3.5 h-3.5 absolute left-3 text-[#999999]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-9 pr-3 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full py-2 bg-[#202020] hover:bg-[#333333] disabled:opacity-40 text-white rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending Recovery Link...</span>
                  </>
                ) : (
                  <>
                    <span>Send Reset Email</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  clearMessages();
                }}
                className="w-full text-center text-xs text-[#777777] hover:text-[#202020] transition-colors flex items-center justify-center gap-1 pt-1"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back to sign in</span>
              </button>
            </form>
          )}

          {/* MODES: SIGN IN & SIGN UP */}
          {mode !== 'forgot-password' && (
            <>
              {/* Google Sign-In Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-2 px-3 border border-[#EAEAEA] hover:border-[#CCCCCC] bg-white hover:bg-[#FAFAFA] text-[#202020] rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-2.5 shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {/* Official Google SVG Logo */}
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Minimal Divider */}
              <div className="relative flex items-center justify-center py-1">
                <div className="border-t border-[#EAEAEA] w-full" />
                <span className="bg-white px-2.5 text-[10px] text-[#999999] uppercase tracking-wider font-medium">
                  or
                </span>
              </div>

              {/* Email Form */}
              <form
                onSubmit={mode === 'signin' ? handleEmailSignIn : handleEmailSignUp}
                className="space-y-3.5"
              >
                {/* Full Name (Sign Up only) */}
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#777777] block">
                      Full Name
                    </label>
                    <div className="relative flex items-center">
                      <User className="w-3.5 h-3.5 absolute left-3 text-[#999999]" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Mohammed Zunaid"
                        className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-9 pr-3 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777] transition-colors"
                      />
                    </div>
                  </div>
                )}

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[#777777] block">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-3.5 h-3.5 absolute left-3 text-[#999999]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-9 pr-3 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777] transition-colors"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-medium text-[#777777] block">
                      Password
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot-password');
                          clearMessages();
                        }}
                        className="text-[10px] text-[#777777] hover:text-[#202020] hover:underline transition-colors"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <Lock className="w-3.5 h-3.5 absolute left-3 text-[#999999]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Min. 6 characters' : 'Enter your password'}
                      className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-9 pr-9 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 text-[#999999] hover:text-[#555555]"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password (Sign Up only) */}
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#777777] block">
                      Confirm Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="w-3.5 h-3.5 absolute left-3 text-[#999999]" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-type your password"
                        className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded-md pl-9 pr-3 py-2 text-xs text-[#202020] placeholder-[#999999] focus:outline-none focus:border-[#777777] transition-colors"
                      />
                    </div>
                  </div>
                )}

                {/* Remember Session checkbox (Sign In only) */}
                {mode === 'signin' && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <input
                      type="checkbox"
                      id="remember-me"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#CCCCCC] text-[#202020] focus:ring-0 cursor-pointer w-3.5 h-3.5"
                    />
                    <label htmlFor="remember-me" className="text-[11px] text-[#777777] cursor-pointer">
                      Keep me signed in
                    </label>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-[#202020] hover:bg-[#333333] disabled:opacity-40 text-white rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer pt-2"
                >
                  {loading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>{mode === 'signin' ? 'Signing in...' : 'Creating Account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          {/* Mode Switcher Footer */}
          {mode !== 'forgot-password' && (
            <div className="pt-2 border-t border-[#EAEAEA] text-center text-xs text-[#777777]">
              {mode === 'signin' ? (
                <p>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      clearMessages();
                    }}
                    className="font-medium text-[#202020] hover:underline"
                  >
                    Sign up
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      clearMessages();
                    }}
                    className="font-medium text-[#202020] hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Security Assurance footer */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#888888]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Secured with Firebase Authentication</span>
        </div>
      </div>
    </div>
  );
};
