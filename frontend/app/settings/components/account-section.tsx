'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import authService from '@/services/api-auth';
import userService from '@/services/api-users';

export function AccountSection() {
  const { user, setUser } = useAuthStore();

  // ── Profile ────────────────────────────────────────────────────────────────
  const [name, setName]   = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg]       = useState('');

  const saveProfile = async () => {
    setProfileSaving(true);
    setProfileMsg('');
    try {
      const res = await authService.updateProfile(name);
      if (res.data) setUser(res.data);
      setProfileMsg('Profile updated.');
    } catch {
      setProfileMsg('Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  // ── Password ───────────────────────────────────────────────────────────────
  const [currentPw, setCurrentPw]   = useState('');
  const [newPw, setNewPw]           = useState('');
  const [confirmPw, setConfirmPw]   = useState('');
  const [pwSaving, setPwSaving]     = useState(false);
  const [pwMsg, setPwMsg]           = useState('');

  const changePassword = async () => {
    if (newPw !== confirmPw) { setPwMsg('New passwords do not match.'); return; }
    if (newPw.length < 8)    { setPwMsg('Password must be at least 8 characters.'); return; }
    setPwSaving(true);
    setPwMsg('');
    try {
      await authService.changePassword(currentPw, newPw);
      setPwMsg('Password changed successfully.');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (err: any) {
      setPwMsg(err?.message ?? 'Failed to change password.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold">Profile information</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="settings-name">Display name</Label>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-email">Email address</Label>
            <Input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled
              title="Email changes require re-verification — contact support."
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={saveProfile} disabled={profileSaving} size="sm">
            {profileSaving ? 'Saving…' : 'Save changes'}
          </Button>
          {profileMsg && (
            <p className={`text-xs ${profileMsg.includes('Failed') ? 'text-destructive' : 'text-green-600 dark:text-green-400'}`}>
              {profileMsg}
            </p>
          )}
        </div>
      </div>

      <Separator />

      {/* Password */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold">Change password</h3>

        <div className="space-y-3 max-w-sm">
          <div className="space-y-1.5">
            <Label htmlFor="settings-current-pw">Current password</Label>
            <Input
              id="settings-current-pw"
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-new-pw">New password</Label>
            <Input
              id="settings-new-pw"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-confirm-pw">Confirm new password</Label>
            <Input
              id="settings-confirm-pw"
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              autoComplete="new-password"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={changePassword} disabled={pwSaving || !currentPw || !newPw} size="sm">
            {pwSaving ? 'Updating…' : 'Update password'}
          </Button>
          {pwMsg && (
            <p className={`text-xs ${pwMsg.includes('Failed') || pwMsg.includes('match') || pwMsg.includes('least') ? 'text-destructive' : 'text-green-600 dark:text-green-400'}`}>
              {pwMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
