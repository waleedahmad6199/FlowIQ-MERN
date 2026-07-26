/**
 * -------------------------------------------------------
 * File: page.tsx
 *
 * Purpose:
 * Main marketing landing page for unauthenticated visitors.
 *
 * Responsibilities:
 * - Provide a visually striking introduction to the platform using GSAP animations
 * - Direct users to Authentication (`/login`) or Onboarding (`/register`)
 * - Display feature summaries, testimonials, and subscription pricing tables
 * -------------------------------------------------------
 */
"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { GlassCard } from "@/components/ui/glass-card";
import { AnimatedText } from "@/components/ui/animated-text";
import {
  ArrowRight,
  Box,
  Shield,
  Zap,
  Check,
  Users,
  BarChart3,
  Calendar,
  Star,
  Kanban,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Stagger in the core features
      gsap.from(".feature-card", {
        y: 100,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "back.out(1.2)",
        delay: 0.6,
      });

      // Fade in buttons
      gsap.from(".cta-buttons", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        delay: 0.8,
        ease: "power2.out",
      });

      // Animate product preview dashboard
      gsap.from(".dashboard-preview", {
        scale: 0.95,
        opacity: 0,
        duration: 1,
        delay: 1,
        ease: "power3.out",
      });
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className="flex min-h-screen flex-col items-center justify-center p-6 overflow-hidden relative bg-background selection:bg-primary/30"
    >
      {/* Ambient Decorative Background Shapes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-accent/10 rounded-full blur-3xl -z-10 mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute top-[60%] left-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl -z-10" />

      {/* --- HERO SECTION --- */}
      <main className="w-full max-w-6xl mx-auto flex flex-col items-center text-center mt-20 mb-20 z-10">
        <div className="mb-6 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium backdrop-blur-md dark:bg-black/20 text-foreground/80">
          <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse" />
          FlowIQ v2.0 is now live
        </div>

        <AnimatedText
          as="h1"
          text="Manage Your Work"
          className="text-5xl md:text-7xl font-bold tracking-tight mb-2 justify-center"
        />
        <AnimatedText
          as="h1"
          text="Without the Gravity"
          delay={0.2}
          className="text-5xl md:text-7xl font-bold tracking-tight mb-8 justify-center text-gradient"
        />

        <AnimatedText
          as="p"
          text="Streamline your team's workflow with a collaborative project management platform that feels as light as air."
          delay={0.4}
          className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto justify-center"
        />

        <div className="cta-buttons flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mb-20">
          <Link
            href="/register"
            className="w-full sm:w-auto rounded-full bg-foreground text-background px-8 py-4 text-base font-medium hover:scale-105 transition-transform active:scale-95 shadow-xl flex items-center justify-center group"
          >
            Get Started
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto rounded-full glass-panel px-8 py-4 text-base font-medium hover:bg-white/20 dark:hover:bg-black/40 transition-colors flex items-center justify-center"
          >
            Sign In
          </Link>
        </div>

        {/* Interactive Dashboard Mockup Preview */}
        <div className="dashboard-preview w-full rounded-2xl glass-panel p-4 md:p-6 shadow-2xl border border-white/10 dark:border-white/5 relative bg-white/5 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-4 mb-4 gap-4 sm:gap-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-destructive/60" />
              <span className="w-3 h-3 rounded-full bg-warning/60" />
              <span className="w-3 h-3 rounded-full bg-success/60" />
              <span className="ml-2 text-xs text-muted-foreground font-mono truncate max-w-[120px] sm:max-w-none">
                workspace_v2.flow
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs bg-white/10 dark:bg-black/20 px-3 py-1 rounded-md text-muted-foreground self-start sm:self-auto">
              <Sparkles className="w-3 h-3 text-amber-400 animate-pulse shrink-0" /> AI
              Co-pilot Active
            </div>
          </div>

          {/* Simulated Application Interface Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 text-left">
            <div className="hidden lg:flex flex-col gap-2 border-r border-white/10 pr-4 text-sm text-muted-foreground">
              <div className="bg-primary/10 text-primary p-2 rounded-lg font-medium flex items-center gap-2">
                <Kanban className="w-4 h-4" /> Active Boards
              </div>
              <div className="p-2 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2">
                <Users className="w-4 h-4" /> Team Sync
              </div>
              <div className="p-2 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Analytics Radar
              </div>
              <div className="p-2 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Sprint Calendar
              </div>
            </div>
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Column 1 */}
              <div className="bg-white/5 dark:bg-black/20 p-4 rounded-xl border border-white/5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-3">
                  To Do
                </span>
                <div className="bg-background/40 p-3 rounded-lg border border-white/5 mb-2 shadow-sm">
                  <h4 className="text-sm font-semibold mb-1 text-foreground">
                    Draft Architecture Guidelines
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    Refactor core context modules
                  </p>
                  <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-mono">
                    High Prio
                  </span>
                </div>
              </div>
              {/* Column 2 */}
              <div className="bg-white/5 dark:bg-black/20 p-4 rounded-xl border border-white/5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-3">
                  In Progress
                </span>
                <div className="bg-background/40 p-3 rounded-lg border border-white/5 mb-2 shadow-sm">
                  <h4 className="text-sm font-semibold mb-1 text-foreground">
                    Integrate GSAP Timelines
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    Fix viewport triggers dynamically
                  </p>
                  <span className="text-[10px] bg-sky-500/25 text-sky-400 px-2 py-0.5 rounded-full font-mono">
                    In Progress
                  </span>
                </div>
              </div>
              {/* Column 3 */}
              <div className="bg-white/5 dark:bg-black/20 p-4 rounded-xl border border-white/5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-3">
                  Done
                </span>
                <div className="bg-background/40 p-3 rounded-lg border border-white/5 mb-2 shadow-inner opacity-70">
                  <h4 className="text-sm font-line-through text-muted-foreground mb-1 line-through">
                    FlowIQ Engine Setup
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    Initialize architecture schemas
                  </p>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">
                    Completed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- FEATURE HIGHLIGHT GRID --- */}
      <section className="w-full max-w-6xl z-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          <GlassCard
            tilt
            className="feature-card flex flex-col items-center text-center"
          >
            <div className="p-4 rounded-full bg-amber-500/15 text-amber-400 mb-6 shadow-lg shadow-amber-500/5">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-3">Lightning Fast</h3>
            <p className="text-muted-foreground">
              Experience unparalleled speed and responsiveness in your daily
              workflow layout execution.
            </p>
          </GlassCard>

          <GlassCard
            tilt
            heavy
            className="feature-card flex flex-col items-center text-center relative md:-translate-y-8"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-2xl -z-10" />
            <div className="p-4 rounded-full bg-emerald-500/15 text-emerald-400 mb-6 shadow-lg shadow-emerald-500/5">
              <Shield className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-3">Enterprise Secure</h3>
            <p className="text-muted-foreground">
              Bank-grade encrypted end-points ensure your functional
              configurations remain completely protected.
            </p>
          </GlassCard>

          <GlassCard
            tilt
            className="feature-card flex flex-col items-center text-center"
          >
            <div className="p-4 rounded-full bg-sky-500/15 text-sky-400 mb-6 shadow-lg shadow-sky-500/5">
              <Box className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-3">Spatial Design</h3>
            <p className="text-muted-foreground">
              A beautiful, immersive canvas that transforms complex task
              configuration tracking into true joy.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* --- DEEP DIVE SOLUTIONS SECTION --- */}
      <section className="w-full max-w-6xl z-10 py-20 border-t border-white/5 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4">
              <Users className="w-3 h-3" /> Collaboration Core
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
              Asynchronous tracking built for hyperspeed teams.
            </h2>
            <p className="text-muted-foreground text-base mb-8 leading-relaxed">
              Engineered with advanced distributed micro-states, FlowIQ keeps
              multi-regional teams aligned automatically without system delays,
              cumbersome lockouts, or sync lag.
            </p>
            <ul className="space-y-4">
              {[
                "Real-time visual node tracking across spaces",
                "Automated smart state changes via inline AI command bars",
                "Granular analytical projection widgets",
              ].map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 text-sm font-medium text-foreground/90"
                >
                  <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check className="w-4 h-4" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 lg:mt-0">
            <GlassCard className="p-6 flex flex-col justify-between min-h-[160px]">
              <Users className="w-6 h-6 text-indigo-400 mb-4" />
              <div>
                <h4 className="font-bold mb-1 text-sm">Multi-Org Clustering</h4>
                <p className="text-xs text-muted-foreground">
                  Isolate and scale team units fluidly.
                </p>
              </div>
            </GlassCard>
            <GlassCard className="p-6 flex flex-col justify-between min-h-[160px] sm:translate-y-6">
              <BarChart3 className="w-6 h-6 text-pink-400 mb-4" />
              <div>
                <h4 className="font-bold mb-1 text-sm">Velocity Forecasts</h4>
                <p className="text-xs text-muted-foreground">
                  Predict launch metrics utilizing historical data trends.
                </p>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* --- TESTIMONIALS SECTION --- */}
      <section className="w-full max-w-6xl z-10 py-20 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Validated by Design Teams Globally
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto">
            Discover how leading modern organizations accelerated their shipping
            cycles with zero drag.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote:
                "FlowIQ redesigned our product lifecycle dynamics completely. The interface speed alone prevents task context switches.",
              user: "Elena Rostova",
              role: "Design Lead, NeuraCorp",
            },
            {
              quote:
                "The absolute lack of latency inside large data sets changes everything. It operates exactly how teams naturally visualize operations.",
              user: "Marcus Vance",
              role: "VP Engineering, Synthetix",
            },
            {
              quote:
                "Beautiful, minimalistic, and profoundly customizable. FlowIQ handles our entire scaling roadmap without breaking a single sweat.",
              user: "Siddharth Mehta",
              role: "CTO, Horizon Digital",
            },
          ].map((t, index) => (
            <GlassCard
              key={index}
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex gap-1 mb-4 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm italic text-muted-foreground leading-relaxed">
                  "{t.quote}"
                </p>
              </div>
              <div className="mt-6 border-t border-white/5 pt-4">
                <p className="text-sm font-bold">{t.user}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* --- TRANSPARENT PRICING SECTION --- */}
      <section className="w-full max-w-6xl z-10 py-20 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Flexible Subscriptions for Any Growth Phase
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto">
            Get premium productivity metrics without long-term commitments.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Plan 1 */}
          <GlassCard className="p-8 flex flex-col justify-between text-left">
            <div>
              <h3 className="text-lg font-bold text-muted-foreground mb-2">
                Starter
              </h3>
              <div className="text-3xl font-extrabold mb-4">
                $0{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  / forever
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-6">
                Perfect for small initial prototype tracks and individual
                setups.
              </p>
              <ul className="space-y-3 text-sm text-foreground/80 mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Up to 3 active
                  spaces
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Standard analytical
                  filters
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Core integration
                  pipelines
                </li>
              </ul>
            </div>
            <Link
              href="/register"
              className="w-full text-center py-3 px-4 rounded-full bg-white/5 hover:bg-white/10 dark:bg-white/5 dark:hover:bg-white/10 transition-colors border border-white/10 font-medium text-sm"
            >
              Deploy Free
            </Link>
          </GlassCard>
          {/* Plan 2 - Pro */}
          <GlassCard
            heavy
            className="p-8 flex flex-col justify-between text-left relative transform md:-translate-y-4 border-2 border-primary/40"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              Most Popular
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground mb-2">
                Pro Performance
              </h3>
              <div className="text-3xl font-extrabold mb-4">
                $15{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  / user / mo
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-6">
                Optimized configuration metrics tailored specifically for active
                engineering scales.
              </p>
              <ul className="space-y-3 text-sm text-foreground/80 mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Endless workspace
                  allocation
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> AI Assistant module
                  integration
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Advanced sub-task
                  automation matrices
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Priority
                  infrastructure channels
                </li>
              </ul>
            </div>
            <Link
              href="/register"
              className="w-full text-center py-3 px-4 rounded-full bg-foreground text-background font-medium hover:opacity-90 transition-opacity text-sm shadow-lg shadow-primary/10"
            >
              Upgrade to Pro
            </Link>
          </GlassCard>
          {/* Plan 3 */}
          <GlassCard className="p-8 flex flex-col justify-between text-left">
            <div>
              <h3 className="text-lg font-bold text-muted-foreground mb-2">
                Enterprise
              </h3>
              <div className="text-3xl font-extrabold mb-4">Custom</div>
              <p className="text-xs text-muted-foreground mb-6">
                Designed exclusively for heavily regulated data storage scales.
              </p>
              <ul className="space-y-3 text-sm text-foreground/80 mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Dedicated hardware
                  relays
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> Custom single
                  sign-on patterns
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> 24/7 dedicated
                  system architects
                </li>
              </ul>
            </div>
            <Link
              href="/contact"
              className="w-full text-center py-3 px-4 rounded-full bg-white/5 hover:bg-white/10 dark:bg-white/5 dark:hover:bg-white/10 transition-colors border border-white/10 font-medium text-sm"
            >
              Contact Architecture Team
            </Link>
          </GlassCard>
        </div>
      </section>

      {/* --- GLOBAL CALL TO ACTION --- */}
      <section className="w-full max-w-4xl z-10 py-16 text-center my-10 relative rounded-3xl overflow-hidden glass-panel border border-white/10 bg-gradient-to-r from-primary/5 to-accent/5 px-6">
        <div className="absolute inset-0 bg-radial-gradient from-primary/10 to-transparent pointer-events-none opacity-50" />
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
          Ready to lift the system weight?
        </h2>
        <p className="text-muted-foreground text-base max-w-lg mx-auto mb-8">
          Join thousands of developers and product operators optimizing
          operations in structural harmony.
        </p>
        <Link
          href="/register"
          className="inline-flex w-full sm:w-auto rounded-full bg-foreground text-background px-8 py-4 text-base font-medium hover:scale-105 transition-transform active:scale-95 shadow-xl items-center justify-center group"
        >
          Initialize Workspace Now
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </section>

      {/* --- FOOTER SECTION --- */}
      <footer className="w-full max-w-6xl z-10 pt-16 pb-8 border-t border-white/5 mt-20 text-sm text-muted-foreground">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12 text-center sm:text-left">
          <div>
            <h4 className="font-bold text-foreground mb-4">Engine</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="#features"
                  className="hover:text-foreground transition-colors"
                >
                  Core Nodes
                </Link>
              </li>
              <li>
                <Link
                  href="#security"
                  className="hover:text-foreground transition-colors"
                >
                  Cryptography Layer
                </Link>
              </li>
              <li>
                <Link
                  href="#pricing"
                  className="hover:text-foreground transition-colors"
                >
                  Scales & Tiers
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Resources</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/docs"
                  className="hover:text-foreground transition-colors"
                >
                  System Manuals
                </Link>
              </li>
              <li>
                <Link
                  href="/changelog"
                  className="hover:text-foreground transition-colors"
                >
                  Changelog Metrics
                </Link>
              </li>
              <li>
                <Link
                  href="/status"
                  className="hover:text-foreground transition-colors"
                >
                  Network Relays
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Company</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/about"
                  className="hover:text-foreground transition-colors"
                >
                  Origins
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="hover:text-foreground transition-colors"
                >
                  Engineering Openings
                </Link>
              </li>
              <li>
                <Link
                  href="/press"
                  className="hover:text-foreground transition-colors"
                >
                  Asset Packs
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Legal Strategy</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-foreground transition-colors"
                >
                  Data Custody
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-foreground transition-colors"
                >
                  Service Standards
                </Link>
              </li>
              <li>
                <Link
                  href="/security-compliance"
                  className="hover:text-foreground transition-colors"
                >
                  Compliance Audits
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-white/5 pt-6 text-xs gap-4 sm:gap-0">
          <div className="flex flex-col sm:flex-row items-center gap-2 mb-4 sm:mb-0 text-center sm:text-left">
            <span className="font-bold tracking-tight text-foreground">
              FlowIQ
            </span>
            <span>
              © {new Date().getFullYear()} FlowIQ Inc. All rights reserved.
            </span>
          </div>
          <div className="flex gap-4">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Twitter
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
