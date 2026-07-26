/**
 * -------------------------------------------------------
 * File: forgot-password/page.tsx
 *
 * Purpose:
 * Multi-step password recovery authentication flow.
 *
 * Responsibilities:
 * - Step 1: Accept user email and dispatch a recovery code (OTP) via `authService.forgotPassword`
 * - Step 2: Accept the 6-digit verification code from the user
 * - Step 3: Accept and validate a new password and confirm-password
 * - Step 4: Display a success screen prompting the user to return to login
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { authService } from '@/services/api-auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { GlassCard } from '@/components/ui/glass-card';
import { Loader2, AlertCircle, Eye, EyeOff, KeyRound, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

type Step = 'email' | 'code' | 'password' | 'done';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authService.forgotPassword(email.trim());
      if (!res.success) {
        setError(res.error || res.message || 'Failed to send code');
        return;
      }
      setStep('code');
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (code.length !== 6) {
      setError('Please enter the 6-digit code');
      setLoading(false);
      return;
    }

    // Code is verified client-side when we proceed — actual verification happens with the password reset
    setStep('password');
    setLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const res = await authService.verifyResetCode(email.trim(), code, password);
      if (!res.success) {
        setError(res.error || res.message || 'Invalid or expired code');
        return;
      }
      setStep('done');
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'done') {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-6 relative">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -z-10 mix-blend-screen" />
        <GlassCard heavy className="w-full max-w-md">
          <CardHeader>
            <div className="flex justify-center mb-2">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-center">Password reset</CardTitle>
            <CardDescription className="text-center">Your password has been reset successfully.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/login" className="text-primary font-medium hover:underline">Sign in with your new password</Link>
          </CardContent>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-6 relative">
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -z-10 mix-blend-screen" />
      <GlassCard heavy className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center">
            {step === 'email' ? 'Reset Password' : step === 'code' ? 'Check your email' : 'New password'}
          </CardTitle>
          <CardDescription className="text-center text-base">
            {step === 'email' && 'Enter your email and we\'ll send you a reset code'}
            {step === 'code' && `Enter the code sent to ${email}`}
            {step === 'password' && 'Choose a new password for your account'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={handleSendCode}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-sm font-medium mb-1">Email Address</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <Mail className="h-4 w-4" />
                    </div>
                    <Input id="forgot-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} className="pl-9" />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading || !email.trim()}>
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : 'Send reset code'}
                </Button>
              </div>
            </form>
          )}

          {step === 'code' && (
            <form onSubmit={handleVerifyCode}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="reset-code" className="block text-sm font-medium mb-1">Verification code</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <Input
                      id="reset-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="000000"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      disabled={loading}
                      className="pl-9 tracking-[8px] text-center text-lg font-mono"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading || code.length !== 6}>
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</> : 'Continue'}
                </Button>
                <button type="button" onClick={() => setStep('email')} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto" disabled={loading}>
                  <ArrowLeft className="h-3 w-3" /> Change email
                </button>
              </div>
            </form>
          )}

          {step === 'password' && (
            <form onSubmit={handleResetPassword}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="new-password" className="block text-sm font-medium mb-1">New password</label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={loading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="confirm-password" className="block text-sm font-medium mb-1">Confirm password</label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading || !password || !confirmPassword}>
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Resetting...</> : 'Reset password'}
                </Button>
                <button type="button" onClick={() => setStep('code')} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto" disabled={loading}>
                  <ArrowLeft className="h-3 w-3" /> Back to code
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm">
            Remember your password?{' '}
            <Link href="/login" className="text-primary font-medium hover:underline">Back to login</Link>
          </p>
        </CardContent>
      </GlassCard>
    </div>
  );
}
