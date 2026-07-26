'use client';

import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useNotificationPrefsStore, type NotificationPrefs } from '@/store/notification-prefs-store';

interface RowProps {
  id: keyof NotificationPrefs;
  label: string;
  description: string;
}

function PrefRow({ id, label, description }: RowProps) {
  const value = useNotificationPrefsStore((s) => s[id]);
  const setPref = useNotificationPrefsStore((s) => s.setPref);

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-sm font-medium cursor-pointer">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={id}
        checked={value}
        onCheckedChange={(v) => setPref(id, v)}
        aria-label={label}
      />
    </div>
  );
}

export function NotificationsSection() {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground pb-2">
        Choose which events send you notifications and through which channels.
      </p>

      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pt-2 pb-1">
        Email
      </p>
      <PrefRow id="emailTaskAssigned"  label="Task assigned to you"    description="Get an email when a task is assigned to you." />
      <PrefRow id="emailComments"      label="New comments"            description="Receive emails for comments on your tasks." />
      <PrefRow id="emailMentions"      label="Mentions"                description="Receive emails when someone @mentions you." />
      <PrefRow id="emailDigest"        label="Weekly digest"           description="A weekly summary of activity in your workspaces." />

      <Separator className="my-3" />

      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pb-1">
        Push
      </p>
      <PrefRow id="pushTaskAssigned"   label="Task assigned to you"    description="Browser push notification for new assignments." />
      <PrefRow id="pushComments"       label="New comments"            description="Push notification for comments on your tasks." />
      <PrefRow id="pushMentions"       label="Mentions"                description="Push notification when someone @mentions you." />

      <Separator className="my-3" />

      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pb-1">
        In-app
      </p>
      <PrefRow id="inAppAll"           label="All in-app notifications" description="Show notification bell alerts inside FlowIQ." />
    </div>
  );
}
