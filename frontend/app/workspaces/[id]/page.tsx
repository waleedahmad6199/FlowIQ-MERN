'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { workspaceService } from '@/services/api-workspaces';
import { projectService } from '@/services/api-projects';
import { chatService, type ChatMessage } from '@/services/api-chat';
import { memberService, type WorkspaceMemberItem } from '@/services/api-members';
import { userService } from '@/services/api-users';
import { fileService } from '@/services/api-file-uploads';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import socketService from '@/services/socket';
import { useAuthStore } from '@/store/auth-store';
import { useConfirm } from '@/hooks/use-confirm';
import type { Workspace, Project, WorkspaceFile } from '@/types';
import { File, Download, Trash2, Upload, MoreVertical } from 'lucide-react';

export default function WorkspaceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const currentUserId = useAuthStore((s) => s.user?.id);

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [members, setMembers] = useState<WorkspaceMemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviteCustomRole, setInviteCustomRole] = useState('');
  const [editingRole, setEditingRole] = useState<{userId: string, role: string} | null>(null);
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { confirm: showConfirm, dialog: confirmDialog } = useConfirm();

  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      workspaceService.get(id),
      projectService.list({ workspaceId: id }),
      chatService.getMessages(id),
      memberService.list(id),
      fileService.listWorkspaceFiles(id),
    ])
      .then(([wsRes, projRes, chatRes, memRes, filesRes]) => {
        if (wsRes.success && wsRes.data) {
          setWorkspace(wsRes.data as Workspace);
          setEditName(wsRes.data.name);
          setEditDescription(wsRes.data.description || '');
        } else {
          setError(wsRes.error || 'Failed to load workspace');
        }
        if (projRes.success && projRes.data) {
          setProjects(projRes.data.data);
        }
        if (chatRes.success && chatRes.data) {
          setMessages(chatRes.data.data);
        }
        if (memRes.success && memRes.data) {
          setMembers(memRes.data);
        }
        if (filesRes.success && filesRes.data) {
          setFiles(filesRes.data);
        }
      })
      .catch((err) => setError(err?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  useEffect(() => {
    socketService.connect().then(() => {
      socketService.joinWorkspace(id);
    }).catch(() => {});

    const unsubMessage = socketService.onWorkspaceMessage((msg: any) => {
      setMessages((prev) => prev.some((m) => m.id === msg.id) ? prev : [...prev, msg as ChatMessage]);
    });

    const unsubProject = socketService.onWorkspaceProjectCreated((proj: any) => {
      setProjects((prev) => prev.some((p) => p.id === proj.id) ? prev : [...prev, proj as Project]);
    });

    const unsubMemberAdded = socketService.onWorkspaceMemberAdded(() => {
      memberService.list(id).then(res => {
        if (res.success && res.data) setMembers(res.data);
      });
    });

    const unsubMemberRemoved = socketService.onWorkspaceMemberRemoved(({ userId: removedId }: any) => {
      setMembers((prev) => prev.filter((m) => m.userId !== removedId));
    });

    const unsubFileUploaded = socketService.onWorkspaceFileUploaded((file: WorkspaceFile) => {
      setFiles((prev) => prev.some((f) => f.id === file.id) ? prev : [file, ...prev]);
    });

    const unsubFileDeleted = socketService.onWorkspaceFileDeleted(({ fileId }: { fileId: string }) => {
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
    });

    return () => {
      unsubMessage();
      unsubProject();
      unsubMemberAdded();
      unsubMemberRemoved();
      unsubFileUploaded();
      unsubFileDeleted();
      socketService.leaveWorkspace(id);
    };
  }, [id]);

  const handleSave = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const res = await workspaceService.update({ id, name: editName.trim(), description: editDescription });
      if (res.success) {
        setWorkspace((prev) => prev ? { ...prev, name: editName.trim(), description: editDescription } : prev);
        setEditing(false);
      } else {
        setError(res.error || 'Failed to update');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const ok = await showConfirm({ title: 'Delete workspace', message: 'Delete this workspace? This cannot be undone.', confirmLabel: 'Delete', variant: 'destructive' });
    if (!ok) return;
    try {
      await workspaceService.delete(id);
      router.push('/workspaces');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete');
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    setChatSending(true);
    const text = chatInput.trim();
    setChatInput('');
    try {
      await chatService.sendMessage(id, text);
    } catch (err: any) {
      setError(err?.message || 'Failed to send message');
    } finally {
      setChatSending(false);
    }
  };

  const handleAddMember = async () => {
    if (!inviteEmail.trim() || !inviteUsername.trim()) return;
    setInviteError('');
    setInviteSuccess('');
    setInviting(true);
    
    const finalRole = inviteRole === 'other' ? inviteCustomRole.trim() : inviteRole;

    try {
      const res = await memberService.add(id, inviteEmail.trim(), inviteUsername.trim(), finalRole);
      if (res.success) {
        setInviteEmail('');
        setInviteUsername('');
        setInviteRole('member');
        setInviteCustomRole('');
        setInviteSuccess(res.message || 'Invitation sent successfully');
      } else {
        setInviteError(res.error || 'Failed to invite member');
      }
    } catch (err: any) {
      setInviteError(err?.message || 'Failed to invite member');
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    const ok = await showConfirm({ title: 'Remove member', message: 'Remove this member from the workspace?', confirmLabel: 'Remove', variant: 'destructive' });
    if (!ok) return;
    try {
      await memberService.remove(id, userId);
      setMembers((prev) => prev.filter((m) => m.userId !== userId));
    } catch (err: any) {
      setError(err?.message || 'Failed to remove member');
    }
  };

  const handleBlockMember = async (userId: string, name: string) => {
    const ok = await showConfirm({ title: 'Block user', message: `Block ${name}? They will not be able to receive invitations from you.`, confirmLabel: 'Block', variant: 'destructive' });
    if (!ok) return;
    try {
      const res = await userService.blockUser(userId);
      if (!res.success) {
        setError(res.error || 'Failed to block user');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to block user');
    }
  };

  const handleTransferOwnership = async (userId: string, name: string) => {
    const ok = await showConfirm({ title: 'Transfer Ownership', message: `Are you sure you want to transfer ownership to ${name}? You will be demoted to a regular member.`, confirmLabel: 'Transfer', variant: 'destructive' });
    if (!ok) return;
    try {
      const res = await workspaceService.transferOwnership(id, userId);
      if (res.success || res.message === 'Ownership transferred successfully') { // Axios standard unwrap handles res.success in my setup
        setMembers((prev) => prev.map((m) => {
          if (m.userId === currentUserId) return { ...m, role: 'member' };
          if (m.userId === userId) return { ...m, role: 'admin' };
          return m;
        }));
      } else {
        setError((res as any).error || 'Failed to transfer ownership');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to transfer ownership');
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!newRole.trim()) return;
    try {
      const res = await workspaceService.updateMembership(id, userId, newRole.trim());
      if (res.success || res.message === 'Role updated successfully') {
        setMembers((prev) => prev.map((m) => (m.userId === userId ? { ...m, role: newRole.trim() } : m)));
        setEditingRole(null);
      } else {
        setError((res as any).error || 'Failed to update role');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update role');
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const res = await fileService.uploadWorkspaceFile(id, file);
      if (!res.success) {
        setError(res.error || 'Failed to upload file');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload file');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteFile = async (fileId: string, fileName: string) => {
    const ok = await showConfirm({ title: 'Delete file', message: `Delete "${fileName}"?`, confirmLabel: 'Delete', variant: 'destructive' });
    if (!ok) return;
    try {
      await fileService.deleteWorkspaceFile(fileId);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete file');
    }
  };

  const handleDownloadFile = async (fileId: string) => {
    try {
      await fileService.downloadFile(fileId);
    } catch (err: any) {
      setError(err?.message || 'Failed to download file');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼';
    if (mimeType.startsWith('video/')) return '🎬';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar') || mimeType.includes('7z') || mimeType.includes('gzip')) return '📦';
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('text') || mimeType.includes('document') || mimeType.includes('sheet') || mimeType.includes('presentation')) return '📝';
    return '📎';
  };

  if (loading) return <div className="p-6 text-center text-muted-foreground">Loading...</div>;
  if (error && !workspace) return <div className="p-6 text-center text-destructive">{error}</div>;
  if (!workspace) return <div className="p-6 text-center text-muted-foreground">Workspace not found.</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      {error && <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive">{error}</div>}

      <GlassCard className="p-6 mb-6">
        {editing ? (
          <div className="space-y-3">
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Workspace name" />
            <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Description" />
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
              <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{workspace.name}</h1>
              {workspace.description && <p className="text-muted-foreground mt-1">{workspace.description}</p>}
              <p className="text-xs text-muted-foreground mt-2">Created {new Date(workspace.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
        )}
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: Projects + Members */}
        <div className="lg:col-span-2 space-y-6">
          {/* Projects */}
          <GlassCard className="p-6">
            <h2 className="text-lg font-semibold mb-4">Projects</h2>
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground mb-4">No projects in this workspace yet.</p>
            ) : (
              <div className="space-y-2 mb-4">
                {projects.map((p) => (
                  <Link key={p.id} href={`/projects/${p.id}`} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border hover:bg-accent hover:border-primary/30 transition-all">
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      {p.description && <p className="text-sm text-muted-foreground mt-1">{p.description}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md shrink-0">{new Date(p.createdAt).toLocaleDateString()}</span>
                  </Link>
                ))}
              </div>
            )}
            <Link href="/projects/new"><Button variant="outline" size="sm">+ New Project</Button></Link>
          </GlassCard>

          {/* Chat */}
          <GlassCard className="p-6">
            <h2 className="text-lg font-semibold mb-4">Team Chat</h2>
            <div className="h-80 overflow-y-auto border rounded-lg p-3 space-y-2 mb-3 bg-muted/30">
              {messages.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No messages yet. Start the conversation!</p>}
              {messages.map((msg) => {
                const isOwn = msg.sender === currentUserId;
                return (
                  <div key={msg.id} className={`rounded-lg p-3 shadow-sm border ${isOwn ? 'bg-primary/10 ml-12' : 'bg-card mr-12'}`}>
                    <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'justify-end' : ''}`}>
                      {!isOwn && <span className="text-xs font-medium text-primary">{msg.senderName}</span>}
                      <span className="text-xs text-muted-foreground">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                      {isOwn && <span className="text-xs font-medium text-primary">You</span>}
                    </div>
                    <p className={`text-sm break-words whitespace-pre-wrap ${isOwn ? 'text-right' : ''}`}>{msg.content}</p>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Type a message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <Button onClick={handleSendMessage} disabled={chatSending || !chatInput.trim()}>Send</Button>
            </div>
          </GlassCard>

        </div>

        {/* Right column: Team Members & Files */}
        <div className="space-y-6">
          <GlassCard className="p-6 relative z-20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold">Team Members</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">+ Add</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Team Member</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-2">
                    {inviteError && (
                      <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive">{inviteError}</div>
                    )}
                    {inviteSuccess && (
                      <div className="p-3 rounded-md bg-green-500/10 text-green-600 text-sm border border-green-500/30">{inviteSuccess}</div>
                    )}
                    <div>
                      <label className="text-sm font-medium mb-1 block">Email address</label>
                      <Input placeholder="member@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Username</label>
                      <Input placeholder="username" value={inviteUsername} onChange={(e) => setInviteUsername(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Role</label>
                      <select 
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" 
                        value={inviteRole} 
                        onChange={(e) => setInviteRole(e.target.value)}
                      >
                        <option className="bg-background text-foreground" value="member">Member</option>
                        <option className="bg-background text-foreground" value="Developer">Developer</option>
                        <option className="bg-background text-foreground" value="Designer">Designer</option>
                        <option className="bg-background text-foreground" value="Analyst">Analyst</option>
                        <option className="bg-background text-foreground" value="other">Other</option>
                      </select>
                    </div>
                    {inviteRole === 'other' && (
                      <div>
                        <label className="text-sm font-medium mb-1 block">Custom Role</label>
                        <Input placeholder="e.g. Project Manager" value={inviteCustomRole} onChange={(e) => setInviteCustomRole(e.target.value)} />
                      </div>
                    )}
                    <Button onClick={handleAddMember} disabled={inviting || !inviteEmail.trim() || !inviteUsername.trim()} className="w-full">
                      {inviting ? 'Sending...' : 'Send Invitation'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            {members.length === 0 ? (
              <p className="text-sm text-muted-foreground">No members yet. Add team members by email or username.</p>
            ) : (
              <div className="space-y-2">
                  {members.map((m) => {
                    const isCurrentUserAdmin = members.some((member) => member.userId === currentUserId && member.role === 'admin');
                    const canMakeAdmin = isCurrentUserAdmin && m.userId !== currentUserId && m.role !== 'admin';
                    const canBlock = m.userId !== currentUserId;
                    const canRemove = (isCurrentUserAdmin || m.userId === currentUserId) && m.role !== 'admin';
                    const hasActions = canMakeAdmin || canBlock || canRemove;

                    return (
                      <div key={m.memberId || m.userId} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border hover:border-primary/20 transition-colors relative hover:z-10">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <p className="text-sm font-semibold">{m.name || m.email || m.username || m.userId?.slice(-8)}</p>
                            
                            {editingRole?.userId === m.userId ? (
                              <div className="flex items-center gap-1">
                                <Input className="h-6 text-xs w-24 px-1" value={editingRole.role} onChange={(e) => setEditingRole({ ...editingRole, role: e.target.value })} autoFocus />
                                <button onClick={() => handleUpdateRole(m.userId, editingRole.role)} className="text-[10px] text-primary">Save</button>
                                <button onClick={() => setEditingRole(null)} className="text-[10px] text-muted-foreground">Cancel</button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">{m.role || 'member'}</span>
                                {isCurrentUserAdmin && m.userId !== currentUserId && m.role !== 'admin' && (
                                  <button onClick={() => setEditingRole({ userId: m.userId, role: m.role || 'member' })} className="text-[10px] text-muted-foreground hover:text-primary underline">Edit Role</button>
                                )}
                              </div>
                            )}

                          </div>
                          <p className="text-xs text-muted-foreground">{m.email}</p>
                        </div>
                        {hasActions && (
                          <div className="relative group">
                            <button className="p-1 rounded hover:bg-accent text-muted-foreground transition-colors">
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            <div className="absolute right-0 top-full mt-1 w-36 bg-popover border rounded-md shadow-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden flex flex-col">
                              {canMakeAdmin && (
                                <button onClick={() => handleTransferOwnership(m.userId, m.name || m.email || m.username)} className="w-full text-left px-3 py-2 text-xs hover:bg-accent transition-colors">
                                  Make Admin
                                </button>
                              )}
                              {canBlock && (
                                <button onClick={() => handleBlockMember(m.userId, m.name || m.email || m.username)} className="w-full text-left px-3 py-2 text-xs hover:bg-accent text-destructive transition-colors">
                                  Block
                                </button>
                              )}
                              {canRemove && (
                                <button onClick={() => handleRemoveMember(m.userId)} className="w-full text-left px-3 py-2 text-xs hover:bg-accent text-destructive transition-colors">
                                  {m.userId === currentUserId ? 'Leave Workspace' : 'Remove Member'}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </GlassCard>

          {/* Files */}
          <GlassCard className="p-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold">Files</h2>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleUploadFile}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={uploadingFile}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-1" />
                  {uploadingFile ? 'Uploading...' : 'Upload'}
                </Button>
              </div>
            </div>
            {files.length === 0 ? (
              <p className="text-sm text-muted-foreground">No files uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {files.map((f) => (
                  <div key={f.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-3 rounded-lg border hover:bg-accent transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-lg flex-shrink-0">{getFileIcon(f.mimeType)}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{f.originalName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(f.size)} &middot; {f.uploadedBy.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <button
                        onClick={() => handleDownloadFile(f.id)}
                        className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteFile(f.id, f.originalName)}
                        className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      <Link href="/workspaces" className="inline-block mt-6 text-sm text-muted-foreground hover:underline">Back to Workspaces</Link>
      {confirmDialog}
    </div>
  );
}
