import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { KeyRound, Plus, Pencil, Trash2, Eye, EyeOff, Copy, Check, Globe, Mail, User, Lock } from 'lucide-react';
import { toast } from 'sonner';

interface Credential {
  id: string;
  project_id: string;
  title: string;
  email: string;
  username: string;
  password_encrypted: string;
  url: string;
  notes: string;
  visibility: string;
  tags: string[];
  created_by: string;
  created_by_role: string;
  created_at: string;
}

interface Props {
  projectId: string;
  isAdmin: boolean;
}

const TAG_OPTIONS = ['Hosting', 'Domain', 'Website', 'API'];
const TAG_COLORS: Record<string, string> = {
  Hosting: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Domain: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  Website: 'bg-green-500/20 text-green-400 border-green-500/30',
  API: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
};

export function ProjectCredentials({ projectId, isAdmin }: Props) {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Credential | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [creatorRoles, setCreatorRoles] = useState<Record<string, string>>({});
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'client'>('all');
  const [form, setForm] = useState({
    title: '', email: '', username: '', password: '', url: '', notes: '',
    visibility: 'shared', tags: [] as string[],
  });

  const fetchCredentials = async () => {
    const { data } = await (supabase.from('project_credentials' as any)
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false }) as any);
    if (data) {
      setCredentials(data);
      const userIds = [...new Set(data.map((c: any) => c.created_by))] as string[];
      if (userIds.length > 0) {
        const { data: roles } = await supabase
          .from('user_roles').select('user_id, role')
          .in('user_id', userIds);
        const roleMap: Record<string, string> = {};
        roles?.forEach((r: any) => { roleMap[r.user_id] = r.role; });
        setCreatorRoles(roleMap);
      }
    }
  };

  useEffect(() => { fetchCredentials(); }, [projectId]);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', email: '', username: '', password: '', url: '', notes: '', visibility: 'shared', tags: [] });
    setDialogOpen(true);
  };

  const openEdit = (c: Credential) => {
    setEditing(c);
    setForm({
      title: c.title, email: c.email, username: c.username,
      password: c.password_encrypted ? atob(c.password_encrypted) : '',
      url: c.url, notes: c.notes, visibility: c.visibility, tags: c.tags || [],
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const payload = {
      project_id: projectId,
      title: form.title.trim(),
      email: form.email.trim(),
      username: form.username.trim(),
      password_encrypted: form.password ? btoa(form.password) : '',
      url: form.url.trim(),
      notes: form.notes.trim(),
      visibility: isAdmin ? form.visibility : 'shared',
      tags: form.tags,
      created_by: user.id,
    };

    if (editing) {
      const { created_by: _, ...updatePayload } = payload;
      const { error } = await (supabase.from('project_credentials' as any)
        .update(updatePayload).eq('id', editing.id) as any);
      if (error) { toast.error('Failed to update'); return; }
      toast.success('Credential updated');
    } else {
      const { error } = await (supabase.from('project_credentials' as any)
        .insert(payload) as any);
      if (error) { toast.error('Failed to save'); return; }
      toast.success('Credential added');
    }
    setDialogOpen(false);
    fetchCredentials();
  };

  const handleDelete = async (id: string) => {
    const { error } = await (supabase.from('project_credentials' as any)
      .delete().eq('id', id) as any);
    if (error) { toast.error('Failed to delete'); return; }
    toast.success('Credential deleted');
    fetchCredentials();
  };

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    toast.success('Copied!');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const toggleTag = (tag: string) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag],
    }));
  };

  const CopyBtn = ({ text, id }: { text: string; id: string }) => (
    text ? (
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyToClipboard(text, id)}>
        {copiedField === id ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
      </Button>
    ) : null
  );

  return (
    <Card className="bg-card border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-foreground flex items-center gap-2">
          <KeyRound className="h-5 w-5" /> Credentials
        </CardTitle>
        <Button size="sm" onClick={openAdd}><Plus className="mr-1 h-4 w-4" /> Add</Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2 mb-2">
          {(['all', 'admin', 'client'] as const).map(f => (
            <button key={f} onClick={() => setRoleFilter(f)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors capitalize ${roleFilter === f ? 'bg-primary/20 text-primary border-primary/50' : 'bg-secondary text-muted-foreground border-border hover:border-primary/50'}`}>
              {f === 'all' ? 'All' : f === 'admin' ? '👨‍💼 Admin' : '👤 Client'}
            </button>
          ))}
        </div>
        {credentials.filter(c => {
          if (roleFilter === 'all') return true;
          return (creatorRoles[c.created_by] || 'client') === roleFilter;
        }).length === 0 && (
          <p className="text-muted-foreground text-sm text-center py-4">No credentials found</p>
        )}
        {credentials.filter(c => {
          if (roleFilter === 'all') return true;
          return (creatorRoles[c.created_by] || 'client') === roleFilter;
        }).map((c) => {
          const pwd = c.password_encrypted ? atob(c.password_encrypted) : '';
          const shown = showPasswords[c.id];
          return (
            <div key={c.id} className="bg-secondary/50 rounded-lg p-4 border border-border/30 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-foreground font-semibold">{c.title}</h4>
                  {c.tags?.map(t => (
                    <span key={t} className={`text-[10px] px-1.5 py-0.5 rounded border ${TAG_COLORS[t] || 'bg-muted text-muted-foreground border-border'}`}>{t}</span>
                  ))}
                  {isAdmin && c.visibility === 'admin_only' && (
                    <Badge variant="outline" className="text-[10px] border-primary/50 text-primary">Admin Only</Badge>
                  )}
                  {(() => {
                    const role = creatorRoles[c.created_by] || 'client';
                    return role === 'admin' ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded border bg-[#d5f244]/20 text-[#d5f244] border-[#d5f244]/30">👨‍💼 Admin</span>
                    ) : (
                      <span className="text-[10px] px-1.5 py-0.5 rounded border bg-blue-500/20 text-blue-400 border-blue-500/30">👤 Client</span>
                    );
                  })()}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(c)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(c.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                {c.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-foreground truncate">{c.email}</span>
                    <CopyBtn text={c.email} id={`email-${c.id}`} />
                  </div>
                )}
                {c.username && (
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-foreground truncate">{c.username}</span>
                    <CopyBtn text={c.username} id={`user-${c.id}`} />
                  </div>
                )}
                {pwd && (
                  <div className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-foreground font-mono">{shown ? pwd : '••••••••'}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowPasswords(p => ({ ...p, [c.id]: !p[c.id] }))}>
                      {shown ? <EyeOff className="h-3.5 w-3.5 text-muted-foreground" /> : <Eye className="h-3.5 w-3.5 text-muted-foreground" />}
                    </Button>
                    <CopyBtn text={pwd} id={`pwd-${c.id}`} />
                  </div>
                )}
                {c.url && (
                  <div className="flex items-center gap-2">
                    <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-primary truncate hover:underline">{c.url}</a>
                    <CopyBtn text={c.url} id={`url-${c.id}`} />
                  </div>
                )}
              </div>
              {c.notes && <p className="text-xs text-muted-foreground">{c.notes}</p>}
            </div>
          );
        })}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/50 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editing ? 'Edit Credential' : 'Add Credential'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            <Input placeholder="Title (e.g., cPanel Login)" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="bg-secondary border-border" />
            <Input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="bg-secondary border-border" />
            <Input placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="bg-secondary border-border" />
            <Input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="bg-secondary border-border" />
            <Input placeholder="URL (optional)" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} className="bg-secondary border-border" />
            <Textarea placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="bg-secondary border-border" rows={2} />
            
            <div>
              <p className="text-xs text-muted-foreground uppercase mb-2">Tags</p>
              <div className="flex flex-wrap gap-2">
                {TAG_OPTIONS.map(tag => (
                  <button key={tag} onClick={() => toggleTag(tag)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${form.tags.includes(tag) ? TAG_COLORS[tag] : 'bg-secondary text-muted-foreground border-border hover:border-primary/50'}`}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {isAdmin && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground">Admin Only</p>
                  <p className="text-xs text-muted-foreground">Hide from client</p>
                </div>
                <Switch checked={form.visibility === 'admin_only'} onCheckedChange={v => setForm({ ...form, visibility: v ? 'admin_only' : 'shared' })} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
