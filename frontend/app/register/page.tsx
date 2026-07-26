// src/app/register/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Sparkles,
  Layers,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
} from "lucide-react";
import { registerSchema, RegisterInput } from "@/types/validation";
import { authService } from "@/services/api-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { AnimatedText } from "@/components/ui/animated-text";
import { useAuthStore } from "@/store/auth-store";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof RegisterInput, string>>
  >({});

  // Step: 'email' = enter email to get code, 'verify' = enter code + details
  const [step, setStep] = useState<'email' | 'verify'>('email');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const [formData, setFormData] = useState<RegisterInput>({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const handleInputChange = (field: keyof RegisterInput, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (globalError) setGlobalError(null);
  };

  // Dynamic Password Strength Assessment
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleSendCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setGlobalError(null);

    try {
      if (!formData.email.trim()) {
        setGlobalError('Email is required');
        return;
      }
      const res = await authService.sendVerificationCode(formData.email.trim());
      if (!res.success) {
        setGlobalError(res.error || res.message || 'Failed to send code');
        return;
      }
      setVerifiedEmail(formData.email.trim());
      setStep('verify');
    } catch (err: any) {
      setGlobalError(err?.response?.data?.message || 'Unable to send verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setGlobalError(null);
    setFieldErrors({});
    setCodeError(null);

    try {
      const validated = registerSchema.safeParse(formData);
      if (!validated.success) {
        const flattened = validated.error.flatten().fieldErrors;
        setFieldErrors({
          username: flattened.username?.[0],
          firstName: flattened.firstName?.[0],
          lastName: flattened.lastName?.[0],
          email: flattened.email?.[0],
          password: flattened.password?.[0],
        });
        return;
      }

      if (!code || code.length !== 6) {
        setCodeError('Please enter the 6-digit code');
        return;
      }

      const response = await authService.verifyAndRegister({
        ...validated.data,
        code,
      });

      if (!response.success) {
        setGlobalError(response.error || response.message || 'Verification failed. Please try again.');
        return;
      }

      // Auto-login: store tokens and redirect
      if (response.data) {
        useAuthStore.getState().setTokens(response.data);
      }
      router.replace('/dashboard');
    } catch (err: any) {
      setGlobalError(
        err?.response?.data?.message || 'Unable to connect to the registration service. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden p-4 md:p-8">
      {/* Retained Architectural Ambient Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute right-1/3 top-1/2 -z-10 h-[500px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[150px]" />
        <div className="absolute left-1/4 bottom-1/3 -z-10 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(hsl(var(--foreground)/0.06)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* Master Split-Screen Container */}
      <GlassCard className="glass-panel-heavy w-full max-w-[960px] rounded-2xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden shadow-2xl p-0 border border-border/60">
        {/* LEFT COLUMN: Brand Showcase & Architecture Preview (5 Columns) */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-bl from-muted/30 via-muted/10 to-transparent border-r border-border/40 p-10 flex-col justify-between relative overflow-hidden order-2 lg:order-1">
          {/* Subtle Left Panel Ambient Glow */}
          <div className="absolute top-0 left-0 -mt-12 -ml-12 h-48 w-48 rounded-full bg-primary/10 blur-[60px] pointer-events-none" />

          {/* Top Brand Identity */}
          <div className="flex items-center gap-2.5 z-10">
            <div className="bg-white rounded-md p-0.5 flex items-center justify-center shadow-md shadow-primary/20">
              <Image src="/favicon.png" alt="FlowIQ" width={28} height={28} className="rounded" />
            </div>
            <span className="font-bold tracking-tight text-foreground text-base">
              FlowIQ
            </span>
          </div>

          {/* Center Visual Mock: Enterprise Stack Preview */}
          <div className="my-auto py-8 z-10">
            <div className="rounded-xl border border-border/60 bg-background/50 backdrop-blur-md p-4 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium text-foreground">
                    Production Ecosystem
                  </span>
                </div>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary border border-primary/20">
                  SOC-2 Compliant
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>Instant serverless edge compute</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>Automated CI/CD preview pipelines</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>Role-based enterprise access control</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Trust Quote */}
          <div className="space-y-2.5 z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" />
              <span>Join 10,000+ teams</span>
            </div>
            <blockquote className="text-xs text-muted-foreground leading-relaxed italic border-l-2 border-primary/40 pl-3">
              &ldquo;Migrating our infrastructure to Nexus reduced our
              deployment pipelines by 65%. It is built for engineering
              rigor.&rdquo;
            </blockquote>
          </div>
        </div>

        {/* RIGHT COLUMN: Registration Form (7 Columns) */}
        <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-between order-1 lg:order-2">
          {/* Top Brand Mark (Visible only on mobile/tablet) */}
          <div className="flex items-center gap-2 lg:hidden mb-6">
            <div className="bg-white rounded-md p-0.5 flex items-center justify-center">
              <Image src="/favicon.png" alt="FlowIQ" width={22} height={22} className="rounded" />
            </div>
            <span className="font-semibold tracking-tight text-foreground text-sm">
              FlowIQ
            </span>
          </div>

          <div className="max-w-[360px] w-full mx-auto my-auto py-2">
            <div className="flex flex-col space-y-1.5 mb-6">
              <AnimatedText
                text={step === 'email' ? 'Create your account' : 'Verify your email'}
                as="h1"
                className="text-2xl font-semibold tracking-tight text-foreground"
              />
              <p className="text-sm text-muted-foreground">
                {step === 'email'
                  ? 'Start building with enterprise-grade cloud tools'
                  : `Enter the code sent to ${verifiedEmail}`}
              </p>
            </div>

            {/* Global Error Banner */}
            {globalError && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs font-medium text-destructive animate-in fade-in-50"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{globalError}</span>
              </div>
            )}

            {step === 'email' ? (
              <form onSubmit={handleSendCode} className="space-y-4" noValidate>
                {/* Email Field */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="register-email"
                    className="block text-xs font-medium text-foreground/80"
                  >
                    Work email
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <Mail className="h-4 w-4" />
                    </div>
                    <Input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@company.com"
                      disabled={loading}
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="h-10 pl-9 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </div>
                </div>

                {/* Send Code Button */}
                <Button
                  type="submit"
                  className="mt-4 h-10 w-full rounded-lg bg-primary font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99]"
                  disabled={loading || !formData.email.trim()}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending code...
                    </>
                  ) : (
                    'Send verification code'
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndRegister} className="space-y-4" noValidate>
                {/* Back to email step */}
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading}
                >
                  <ArrowLeft className="h-3 w-3" />
                  Change email
                </button>

                {/* Verification Code */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="code"
                    className="block text-xs font-medium text-foreground/80"
                  >
                    Verification code
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <Input
                      id="code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="000000"
                      maxLength={6}
                      disabled={loading}
                      value={code}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setCode(val);
                        setCodeError(null);
                      }}
                      aria-invalid={!!codeError}
                      className={`h-10 pl-9 tracking-[8px] text-center text-lg font-mono rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                        codeError ? 'border-destructive focus-visible:ring-destructive/20' : ''
                      }`}
                    />
                  </div>
                  {codeError && (
                    <p className="text-xs font-medium text-destructive animate-in slide-in-from-top-1">
                      {codeError}
                    </p>
                  )}
                </div>

                {/* Username Field */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="username"
                    className="block text-xs font-medium text-foreground/80"
                  >
                    Username
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <User className="h-4 w-4" />
                    </div>
                    <Input
                      id="username"
                      type="text"
                      autoComplete="username"
                      placeholder="janedoe"
                      disabled={loading}
                      value={formData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                      aria-invalid={!!fieldErrors.username}
                      aria-describedby={fieldErrors.username ? 'username-error' : undefined}
                      className={`h-10 pl-9 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                        fieldErrors.username ? 'border-destructive focus-visible:ring-destructive/20' : ''
                      }`}
                    />
                  </div>
                  {fieldErrors.username && (
                    <p id="username-error" className="text-xs font-medium text-destructive animate-in slide-in-from-top-1">
                      {fieldErrors.username}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* First Name Field */}
                  <div className="space-y-1.5">
                    <label htmlFor="firstName" className="block text-xs font-medium text-foreground/80">
                      First name
                    </label>
                    <Input
                      id="firstName"
                      type="text"
                      autoComplete="given-name"
                      placeholder="Jane"
                      disabled={loading}
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      aria-invalid={!!fieldErrors.firstName}
                      aria-describedby={fieldErrors.firstName ? 'firstName-error' : undefined}
                      className={`h-10 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                        fieldErrors.firstName ? 'border-destructive focus-visible:ring-destructive/20' : ''
                      }`}
                    />
                    {fieldErrors.firstName && (
                      <p id="firstName-error" className="text-xs font-medium text-destructive">
                        {fieldErrors.firstName}
                      </p>
                    )}
                  </div>

                  {/* Last Name Field */}
                  <div className="space-y-1.5">
                    <label htmlFor="lastName" className="block text-xs font-medium text-foreground/80">
                      Last name
                    </label>
                    <Input
                      id="lastName"
                      type="text"
                      autoComplete="family-name"
                      placeholder="Doe"
                      disabled={loading}
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      aria-invalid={!!fieldErrors.lastName}
                      aria-describedby={fieldErrors.lastName ? 'lastName-error' : undefined}
                      className={`h-10 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                        fieldErrors.lastName ? 'border-destructive focus-visible:ring-destructive/20' : ''
                      }`}
                    />
                    {fieldErrors.lastName && (
                      <p id="lastName-error" className="text-xs font-medium text-destructive">
                        {fieldErrors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <label htmlFor="password" className="block text-xs font-medium text-foreground/80">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <Lock className="h-4 w-4" />
                    </div>
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Create a strong password"
                      disabled={loading}
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      aria-invalid={!!fieldErrors.password}
                      aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                      className={`h-10 pl-9 pr-10 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                        fieldErrors.password ? 'border-destructive focus-visible:ring-destructive/20' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={loading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Real-time Dynamic Password Strength Meter */}
                  {formData.password && formData.password.length > 0 && (
                    <div className="pt-1.5 space-y-1 animate-in fade-in-50">
                      <div className="grid grid-cols-3 gap-1 h-1">
                        <div className={`rounded-full transition-colors ${passwordStrength >= 1 ? 'bg-amber-500' : 'bg-muted'}`} />
                        <div className={`rounded-full transition-colors ${passwordStrength >= 2 ? 'bg-blue-500' : 'bg-muted'}`} />
                        <div className={`rounded-full transition-colors ${passwordStrength >= 3 ? 'bg-primary' : 'bg-muted'}`} />
                      </div>
                      <span className="text-[10px] text-muted-foreground block text-right">
                        {passwordStrength === 1 && 'Weak password'}
                        {passwordStrength === 2 && 'Good strength'}
                        {passwordStrength === 3 && 'Strong password'}
                      </span>
                    </div>
                  )}

                  {fieldErrors.password && (
                    <p id="password-error" className="text-xs font-medium text-destructive animate-in slide-in-from-top-1">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                {/* Verify & Register Button */}
                <Button
                  type="submit"
                  className="mt-4 h-10 w-full rounded-lg bg-primary font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99]"
                  disabled={loading || code.length !== 6}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    'Create account'
                  )}
                </Button>
              </form>
            )}

            <div className="mt-6 pt-6 border-t border-border/40 text-center">
              <p className="text-xs text-muted-foreground">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Legal Compliance Disclaimer */}
          <div className="mt-4 text-center text-[11px] text-muted-foreground/60">
            By registering, you agree to our{' '}
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            .
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

