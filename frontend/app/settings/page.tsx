'use client';

import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { GlassCard }     from '@/components/ui/glass-card';
import { AnimatedText }  from '@/components/ui/animated-text';
import { AppearanceSection }    from './components/appearance-section';
import { NotificationsSection } from './components/notifications-section';
import { AccountSection }       from './components/account-section';
import { DangerZoneSection }    from './components/danger-zone-section';
import { HistorySection }       from './components/history-section';

export default function SettingsPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <AnimatedText
        text="Settings"
        as="h1"
        className="text-3xl font-bold tracking-tight mb-6"
      />

      {/* ── Appearance ───────────────────────────────────────────────────── */}
      <GlassCard>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <AppearanceSection />
        </CardContent>
      </GlassCard>

      {/* ── Notifications ────────────────────────────────────────────────── */}
      <GlassCard>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <NotificationsSection />
        </CardContent>
      </GlassCard>

      {/* ── Account ──────────────────────────────────────────────────────── */}
      <GlassCard>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent>
          <AccountSection />
        </CardContent>
      </GlassCard>

      {/* ── History ──────────────────────────────────────────────────────── */}
      <GlassCard>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          <HistorySection />
        </CardContent>
      </GlassCard>

      {/* ── Danger Zone ──────────────────────────────────────────────────── */}
      <GlassCard
        className="border-destructive/50 bg-destructive/5 hover:bg-destructive/10"
      >
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <DangerZoneSection />
        </CardContent>
      </GlassCard>
    </div>
  );
}
