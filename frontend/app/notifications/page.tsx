/**
 * -------------------------------------------------------
 * File: notifications/page.tsx
 *
 * Purpose:
 * Central inbox for all asynchronous events targeting the user.
 *
 * Responsibilities:
 * - Render lists of actionable Workspace Invitations (Accept/Reject/Block)
 * - Render lists of general system alerts (Task Updates, Mentions, Assignments)
 * - Provide controls to mark individual or all notifications as read
 * - Deduplicate badge counters synchronized with `useUIStore`
 * -------------------------------------------------------
 */
'use client';

import { useState, useEffect } from 'react';
import { notificationService } from '@/services/api-notifications';
import { invitationService } from '@/services/api-invitations';
import { userService } from '@/services/api-users';
import { useAuthStore } from '@/store/auth-store';
import { useUIStore } from '@/store/ui-store';
import { useConfirm } from '@/hooks/use-confirm';
import { AnimatedText } from '@/components/ui/animated-text';
import { Button } from '@/components/ui/button';
import type { Notification, Invitation } from '@/types';
import { CheckCheck, Bell, UserPlus, Check, X, Ban } from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useAuthStore();
  const setActiveNotificationCount = useUIStore((s) => s.setActiveNotificationCount);
  const { confirm: showConfirm, dialog: confirmDialog } = useConfirm();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const fetchData = async () => {
    if (!user?.id) return;
    try {
      const [notifRes, invRes] = await Promise.all([
        notificationService.list(user.id),
        invitationService.listPending(),
      ]);
      const items = notifRes.data ?? [];
      setNotifications(items);
      setActiveNotificationCount(items.filter((n) => !n.read).length);
      setInvitations(invRes.data ?? []);
    } catch {
      setNotifications([]);
      setInvitations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setActiveNotificationCount(0);
    } catch {}
  };

  const markRead = async (id: string) => {
    try {
      await notificationService.markRead([id]);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      setActiveNotificationCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const handleAcceptInvite = async (invId: string) => {
    try {
      const res = await invitationService.accept(invId);
      if (res.success) {
        setActionMsg('You have joined the workspace!');
        setInvitations((prev) => prev.filter((i) => i.id !== invId));
      }
    } catch {
      setActionMsg('Failed to accept invitation');
    }
  };

  const handleRejectInvite = async (invId: string) => {
    try {
      const res = await invitationService.reject(invId);
      if (res.success) {
        setActionMsg('Invitation rejected');
        setInvitations((prev) => prev.filter((i) => i.id !== invId));
      }
    } catch {
      setActionMsg('Failed to reject invitation');
    }
  };

  const handleBlockInviter = async (inv: Invitation) => {
    const ok = await showConfirm({ title: 'Block user', message: `Block ${inv.inviter.name}? They will not be able to send you invitations.`, confirmLabel: 'Block', variant: 'destructive' });
    if (!ok) return;
    try {
      const res = await userService.blockUser(inv.inviter.id);
      if (res.success) {
        setActionMsg(`Blocked ${inv.inviter.name}`);
        setInvitations((prev) => prev.filter((i) => i.id !== inv.id));
      } else {
        setActionMsg(res.error || 'Failed to block user');
      }
    } catch {
      setActionMsg('Failed to block user');
    }
  };

  const typeIcon = (type: Notification['type']) => {
    switch (type) {
      case 'task': return 'T';
      case 'comment': return 'C';
      case 'mention': return '@';
      case 'assignment': return 'A';
      case 'system': return 'S';
      case 'workspace_invite': return 'W';
      case 'invitation_response': return 'R';
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <AnimatedText text="Notifications" as="h1" className="text-3xl font-bold tracking-tight" />
        {notifications.length > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4 mr-1" />
            Mark all read
          </Button>
        )}
      </div>

      {actionMsg && (
        <div className="mb-4 p-3 rounded-md bg-primary/10 text-primary text-sm border border-primary/30">{actionMsg}</div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl skeleton" />
          ))}
        </div>
      ) : (
        <>
          {invitations.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Pending Invitations
              </h2>
              <div className="space-y-2">
                {invitations.map((inv) => (
                  <div key={inv.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-primary/30 bg-primary/5">
                    <div>
                      <p className="text-sm font-medium">You have been invited to join workspace &quot;{inv.workspaceName}&quot;</p>
                      <p className="text-xs text-muted-foreground">by {inv.inviter.name} &middot; {new Date(inv.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                      <Button size="sm" onClick={() => handleAcceptInvite(inv.id)}>
                        <Check className="h-4 w-4 mr-1" />
                        Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleRejectInvite(inv.id)}>
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleBlockInviter(inv)}>
                        <Ban className="h-4 w-4 mr-1" />
                        Block
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {notifications.length === 0 && invitations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Bell className="h-12 w-12 mb-4 opacity-30" />
              <p className="text-lg font-medium">No notifications yet</p>
              <p className="text-sm">We will let you know when something arrives.</p>
            </div>
          ) : (
            <div>
              {notifications.length > 0 && <h2 className="text-lg font-semibold mb-3">Recent Activity</h2>}
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => !n.read && markRead(n.id)}
                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer hover:bg-muted/30 ${
                      n.read
                        ? 'border-border/50 opacity-70'
                        : 'border-primary/30 bg-primary/5'
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary shadow-inner">
                      {typeIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{n.title}</p>
                      {n.message && (
                        <p className="text-xs text-muted-foreground truncate">{n.message}</p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </div>
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {confirmDialog}
    </div>
  );
}
