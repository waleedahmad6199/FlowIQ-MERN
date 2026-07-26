/**
 * -------------------------------------------------------
 * File: frontend/app/profile/page.tsx
 *
 * Purpose:
 * Renders the user profile settings page.
 *
 * Responsibilities:
 * - Allow the user to update their first and last name
 * - Handle avatar file uploads directly to Cloudinary
 * - Support avatar URL input and avatar deletion
 * - Provide a zoomable preview of the current avatar
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/auth-store';
import { userService } from '@/services/api-users';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Upload, Link as LinkIcon, Trash2, ZoomIn } from 'lucide-react';

/**
 * ProfilePage Component
 * 
 * Main entry point for the /profile route.
 * Handles the display and editing of personal information and profile picture.
 */
export default function ProfilePage() {
  const { user, setUser } = useAuthStore();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  /**
   * Handles file selection for avatar upload.
   * Uploads the file via the API and updates the local state with the new URL.
   * @param e - The React change event from the file input
   */
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSaving(true);
    setMessage('');
    try {
      const res = await userService.uploadAvatar(file);
      const newAvatarUrl = res.data?.data?.avatarUrl || res.data?.data?.secure_url || res.data?.avatarUrl;
      setAvatar(newAvatarUrl);
      setUser({ ...user!, avatar: newAvatarUrl });
      setMessage('Avatar uploaded successfully.');
    } catch (err: any) {
      setMessage(err?.response?.data?.message || 'Failed to upload avatar');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Saves all profile changes (name and/or new avatar URL) to the backend.
   * Also updates the global auth store upon success.
   */
  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) return;
    setSaving(true);
    setMessage('');
    try {
      await userService.updateProfile({ firstName: firstName.trim(), lastName: lastName.trim() });
      if (avatar !== user?.avatar) {
        await userService.updateAvatar(avatar);
      }
      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      setUser({ ...user!, firstName: firstName.trim(), lastName: lastName.trim(), name: fullName, avatar });
      setMessage('Profile updated successfully.');
    } catch (err: any) {
      setMessage(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight mb-6">Profile Settings</h1>

      <GlassCard>
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
          <p className="text-sm text-muted-foreground mb-6">First name and last name can be changed.</p>

          {message && (
            <div className={`mb-4 p-3 rounded-md text-sm border ${message.includes('success') ? 'bg-green-500/10 text-green-600 border-green-500/30' : 'bg-destructive/10 text-destructive border-destructive'}`}>
              {message}
            </div>
          )}

          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="relative shrink-0 group">
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center text-3xl font-medium text-primary-foreground overflow-hidden border-2 border-transparent hover:border-primary/50 transition-colors shadow-sm relative cursor-zoom-in">
                      {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : (firstName?.charAt(0)?.toUpperCase() || 'U')}
                      {avatar && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <ZoomIn className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                  </DialogTrigger>
                  {avatar && (
                    <DialogContent className="sm:max-w-md flex items-center justify-center bg-transparent border-none shadow-none p-0 overflow-hidden">
                      <img src={avatar} alt="Full Profile" className="max-w-[90vw] max-h-[85vh] rounded-lg object-contain bg-black/50" />
                    </DialogContent>
                  )}
                </Dialog>
              </div>

              <div className="flex-1 w-full space-y-3">
                <div>
                  <p className="text-sm font-medium">Profile Picture</p>
                  <p className="text-xs text-muted-foreground mt-1">Upload a file, use a URL, or remove your avatar entirely.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-xs font-medium cursor-pointer transition-colors shadow-sm">
                    <Upload className="h-3.5 w-3.5" />
                    Upload File
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={saving} />
                  </label>

                  <button 
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border hover:bg-accent rounded-md text-xs font-medium transition-colors shadow-sm"
                  >
                    <LinkIcon className="h-3.5 w-3.5" />
                    Upload URL
                  </button>

                  {avatar && (
                    <button 
                      onClick={() => setAvatar('')}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-destructive hover:bg-destructive/10 rounded-md text-xs font-medium transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                {showUrlInput && (
                  <div className="pt-2 animate-in fade-in slide-in-from-top-1">
                    <Input 
                      placeholder="Paste image URL..." 
                      value={avatar} 
                      onChange={(e) => setAvatar(e.target.value)} 
                      className="h-8 text-xs max-w-sm"
                      autoFocus
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">First Name</label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Last Name</label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Username</label>
              <Input value={user?.username || ''} readOnly className="bg-muted/50 cursor-not-allowed" />
              <p className="text-xs text-muted-foreground mt-1">Username cannot be changed.</p>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <Input value={user?.email || ''} readOnly className="bg-muted/50 cursor-not-allowed" />
              <p className="text-xs text-muted-foreground mt-1">Email cannot be changed.</p>
            </div>

            <Button onClick={handleSave} disabled={saving || !firstName.trim() || !lastName.trim()}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
