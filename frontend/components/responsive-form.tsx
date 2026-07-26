/**
 * -------------------------------------------------------
 * File: responsive-form.tsx
 *
 * Purpose:
 * Data-entry form component that scales comfortably across device widths.
 *
 * Responsibilities:
 * - Dynamically map a provided array of `fields` into form inputs (text, email, textarea)
 * - Bind internal local state to track input values before submission
 * - Execute `onSubmit` callback wrapping form payload data safely
 * -------------------------------------------------------
 */
'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface ResponsiveFormProps {
  title: string;
  description?: string;
  fields: Array<{ name: string; type: 'text' | 'textarea' | 'email'; label: string; placeholder?: string; required?: boolean }>;
  onSubmit: (data: Record<string, string>) => void;
}

export function ResponsiveForm({ title, description = '', fields, onSubmit }: ResponsiveFormProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {description && <p className="text-sm text-muted-foreground mb-6">{description}</p>}

      <form onSubmit={(e) => { e.preventDefault(); setLoading(true); onSubmit(formData); setLoading(false); }} className="space-y-4">
        {fields.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name} className="block text-sm font-medium mb-1">{field.label}</label>
            {field.type === 'textarea' ? (
              <Textarea id={field.name} name={field.name} placeholder={field.placeholder} value={formData[field.name] || ''} onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })} required={field.required} />
            ) : (
              <Input id={field.name} type={field.type} placeholder={field.placeholder} value={formData[field.name] || ''} onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })} required={field.required} />
            )}
          </div>
        ))}

        <Button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</Button>
      </form>
    </div>
  );
}

export default ResponsiveForm;
