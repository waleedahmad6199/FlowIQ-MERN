'use client';

import { useState, useEffect } from 'react';
import { userService } from '@/services/api-users';
import { History } from 'lucide-react';

const RETENTION_OPTIONS = [
  { value: null, label: 'Never (keep all)' },
  { value: 24, label: '24 hours' },
  { value: 168, label: '7 days' },
  { value: 720, label: '1 month' },
  { value: 8760, label: '1 year' },
];

export function HistorySection() {
  const [retention, setRetention] = useState<number | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    userService.getHistoryRetention()
      .then((res) => {
        if (res.success && res.data) {
          setRetention(res.data.retention);
          setUpdatedAt(res.data.updatedAt);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleChange = async (value: string) => {
    const newVal = value === '' ? null : Number(value);
    setSaving(true);
    setMessage('');
    try {
      const res = await userService.setHistoryRetention(newVal);
      if (res.success && res.data) {
        setRetention(res.data.retention);
        setUpdatedAt(res.data.updatedAt);
        setMessage('History retention updated');
      }
    } catch {
      setMessage('Failed to update retention');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-10 rounded skeleton" />;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2">
        <History className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Automatically clear activity history after a set period.
          {updatedAt && retention && (
            <span className="block text-xs mt-1">
              Timer started {new Date(updatedAt).toLocaleDateString()} — history will be cleared every {RETENTION_OPTIONS.find((o) => o.value === retention)?.label?.toLowerCase()}.
            </span>
          )}
        </p>
      </div>

      <select
        value={retention ?? ''}
        onChange={(e) => handleChange(e.target.value)}
        disabled={saving}
        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
      >
        {RETENTION_OPTIONS.map((opt) => (
          <option key={opt.label} value={opt.value ?? ''}>
            {opt.label}
          </option>
        ))}
      </select>

      {message && (
        <p className={`text-xs ${message.includes('Failed') ? 'text-destructive' : 'text-green-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
