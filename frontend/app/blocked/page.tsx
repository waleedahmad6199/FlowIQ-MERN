'use client';

import { useState, useEffect } from 'react';
import { userService, type BlockedUserEntry } from '@/services/api-users';
import { AnimatedText } from '@/components/ui/animated-text';
import { Button } from '@/components/ui/button';
import { UserX, Ban } from 'lucide-react';

export default function BlockedUsersPage() {
  const [blocked, setBlocked] = useState<BlockedUserEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBlocked = async () => {
    setLoading(true);
    try {
      const res = await userService.getBlockedUsers();
      if (res.success && res.data) setBlocked(res.data);
    } catch {
      setBlocked([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBlocked(); }, []);

  const handleUnblock = async (userId: string) => {
    try {
      const res = await userService.unblockUser(userId);
      if (res.success) {
        setBlocked((prev) => prev.filter((b) => b.userId !== userId));
      }
    } catch {}
  };

  return (
    <div>
      <AnimatedText text="Blocked Users" as="h1" className="text-3xl font-bold tracking-tight mb-6" />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl skeleton" />
          ))}
        </div>
      ) : blocked.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Ban className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-lg font-medium">No blocked users</p>
          <p className="text-sm">You can block users from the workspace members list.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {blocked.map((b) => (
            <div key={b.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center">
                  <UserX className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium">{b.firstName} {b.lastName}</p>
                  <p className="text-xs text-muted-foreground">{b.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">Blocked {new Date(b.blockedAt).toLocaleDateString()}</span>
                <Button variant="outline" size="sm" onClick={() => handleUnblock(b.userId)}>
                  Unblock
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
