/**
 * -------------------------------------------------------
 * File: team-management.tsx
 *
 * Purpose:
 * Interface for viewing and managing members of a workspace or project.
 *
 * Responsibilities:
 * - Display a table listing current members, their roles, and emails
 * - Provide a text filter input to search through members natively
 * - Expose placeholders for inviting members or modifying their roles
 * -------------------------------------------------------
 */
'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './select';

interface TeamManagementProps {
  members: any[];
}

export function TeamManagement({ members = [] }: TeamManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Team Members</h2>

      {/* Search */}
      <Input placeholder="Search members..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

      {/* Member list */}
      <Card>
        <CardContent className="p-0 overflow-auto">
          {members.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No team members found. Add one to get started.
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b bg-muted/50 sticky top-0">
                <tr>
                  <th className="text-left p-3 text-xs font-medium">Name</th>
                  <th className="text-left p-3 text-xs font-medium">Email</th>
                  <th className="text-left p-3 text-xs font-medium">Role</th>
                  <th className="text-right p-3 text-xs font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-t hover:bg-muted/50 transition-colors">
                    <td className="p-3 text-sm">{member.name}</td>
                    <td className="p-3 text-sm text-muted-foreground">{member.email}</td>
                    <td className="p-3 text-sm">
                      <Select><SelectTrigger className="h-auto px-2 py-1"><SelectValue /></SelectTrigger></Select>
                    </td>
                    <td className="p-3 text-right text-sm">
                      <Button variant="ghost" size="sm"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M7.5 1A2.5 2.5 0 0 0 5 3.5v7A2.5 2.5 0 0 0 7.5 13h1A2.5 2.5 0 0 0 11 9.5v-7A2.5 2.5 0 0 0 8.5 1h-1zm-.5 4.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/></svg></Button>
                      <Button variant="ghost" size="sm"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M7.5 1A2.5 2.5 0 0 0 5 3.5v1h5V3.5a2.5 2.5 0 0 0-2.5-2.5zM4 7.89l.68-.83L4 6.06V2.5h1v2.5h1.32l-.68.83L4 7.89z"/></svg></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Add Member Button */}
          <div className="p-4 border-t">
            <Button variant="outline" size="sm"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M8 7.5a1 1 0 1 1-2 0V4a1 1 0 0 1 2 0v3.5z"/></svg> Add Member</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default TeamManagement;
