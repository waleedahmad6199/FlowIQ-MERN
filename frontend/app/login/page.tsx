/**
 * -------------------------------------------------------
 * File: login/page.tsx
 *
 * Purpose:
 * User authentication and session entry point.
 *
 * Responsibilities:
 * - Render an interactive split-pane UI containing a login form and branding
 * - Validate user inputs locally using Zod (`loginSchema`)
 * - Dispatch login payloads securely via `authService.login`
 * - Populate global Zustand state stores (`auth-store`) with session JWTs
 * - Handle visual feedback on loading states and invalid credentials errors
 * -------------------------------------------------------
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { loginSchema, LoginInput } from "@/types/validation";
import { authService } from "@/services/api-auth";
import { useAuthStore } from "@/store/auth-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { AnimatedText } from "@/components/ui/animated-text";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof LoginInput, string>>
  >({});

  const [formData, setFormData] = useState<LoginInput>({
    email: "",
    password: "",
  });

  const handleInputChange = (field: keyof LoginInput, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (globalError) setGlobalError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setGlobalError(null);
    setFieldErrors({});

    try {
      const validated = loginSchema.safeParse(formData);
      if (!validated.success) {
        const flattened = validated.error.flatten().fieldErrors;
        setFieldErrors({
          email: flattened.email?.[0],
          password: flattened.password?.[0],
        });
        return;
      }

      const response = await authService.login(validated.data);

      if (response.success && response.data) {
        if (response.data.accessToken) {
          setAccessToken(response.data.accessToken);
        }
        setUser(response.data.user);
        router.replace("/dashboard");
      } else {
        setGlobalError(
          response.error || "Invalid credentials. Please try again.",
        );
      }
    } catch (err) {
      setGlobalError(
        "Unable to connect to the authentication service. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden p-4 md:p-8">
      {/* Retained Architectural Ambient Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute left-1/3 top-1/2 -z-10 h-[500px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[150px]" />
        <div className="absolute right-1/4 top-1/3 -z-10 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(hsl(var(--foreground)/0.06)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* Master Split-Screen Container */}
      <GlassCard
        tilt
        heavy
        className="glass-panel-heavy w-full max-w-[960px] rounded-2xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden shadow-2xl p-0 border border-border/60"
      >
        {/* LEFT COLUMN: Authentication Form (7 Columns) */}
        <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-between">
          {/* Top Brand Mark (Visible on small screens where right panel hides) */}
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
                text="Sign in"
                as="h1"
                className="text-2xl font-semibold tracking-tight text-foreground"
              />
              <p className="text-sm text-muted-foreground">
                Enter your credentials to access your workspace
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

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Email Field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-foreground/80"
                >
                  Email or Username
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    id="email"
                    type="text"
                    autoComplete="email"
                    placeholder="name@company.com or username"
                    disabled={loading}
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    aria-invalid={!!fieldErrors.email}
                    aria-describedby={
                      fieldErrors.email ? "email-error" : undefined
                    }
                    className={`h-10 pl-9 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                      fieldErrors.email
                        ? "border-destructive focus-visible:ring-destructive/20"
                        : ""
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p
                    id="email-error"
                    className="text-xs font-medium text-destructive animate-in slide-in-from-top-1"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium text-foreground/80"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                    <Lock className="h-4 w-4" />
                  </div>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    disabled={loading}
                    value={formData.password}
                    onChange={(e) =>
                      handleInputChange("password", e.target.value)
                    }
                    aria-invalid={!!fieldErrors.password}
                    aria-describedby={
                      fieldErrors.password ? "password-error" : undefined
                    }
                    className={`h-10 pl-9 pr-10 rounded-lg border-border/60 bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/50 transition-all focus-visible:border-primary focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 ${
                      fieldErrors.password
                        ? "border-destructive focus-visible:ring-destructive/20"
                        : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    id="password-error"
                    className="text-xs font-medium text-destructive animate-in slide-in-from-top-1"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Primary Action Button */}
              <Button
                type="submit"
                className="mt-2 h-10 w-full rounded-lg bg-primary font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99]"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-border/40 text-center">
              <p className="text-xs text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>

          {/* Footer Security Badging */}
          <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground/60">
            <span>256-bit End-to-End Encryption</span>
            <span>v4.8.2</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Brand Showcase & Telemetry Panel (5 Columns) */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-muted/30 via-muted/10 to-transparent border-l border-border/40 p-10 flex-col justify-between relative overflow-hidden">
          {/* Subtle Right Panel Ambient Glow */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 h-48 w-48 rounded-full bg-primary/10 blur-[60px] pointer-events-none" />

          {/* Top Brand Identity */}
          <div className="flex items-center gap-2.5 z-10">
            <div className="bg-white rounded-md p-0.5 flex items-center justify-center shadow-md shadow-primary/20">
              <Image src="/favicon.png" alt="FlowIQ" width={28} height={28} className="rounded" />
            </div>
            <span className="font-bold tracking-tight text-foreground text-base">
              FlowIQ
            </span>
          </div>

          {/* Center Visual Mock: Telemetry & Workflow Abstract */}
          <div className="my-auto py-8 z-10">
            <div className="rounded-xl border border-border/60 bg-background/50 backdrop-blur-md p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary animate-pulse" />
                  <span className="text-xs font-medium text-foreground">
                    Global Cluster Status
                  </span>
                </div>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary border border-primary/20">
                  99.99% Uptime
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Edge Routing (ap-south-1)</span>
                  <span className="text-foreground font-mono">12ms</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Active Workspaces</span>
                  <span className="text-foreground font-mono">14,208</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Brand Motto & Value Prop */}
          <div className="space-y-2 z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" />
              <span>Next-Gen Infrastructure</span>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Supercharge your engineering workflow.
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Deploy instantly, scale effortlessly, and collaborate securely
              across your entire production ecosystem.
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
