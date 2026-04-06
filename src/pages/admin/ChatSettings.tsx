import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, ArrowUp, ArrowDown, Save, Pencil, Check, X, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useChatSettings, type PrechatField, type ChatSettings as ChatSettingsType, type ChatDepartment } from '@/hooks/useChatSettings';
import { toast } from 'sonner';

type Lead = { id: string; name: string; email: string; phone: string; source: string; created_at: string };

function RetentionTab({ localSettings, updateField }: { localSettings: ChatSettingsType; updateField: <K extends keyof ChatSettingsType>(key: K, value: ChatSettingsType[K]) => void }) {
  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
      return (data || []) as Lead[];
    },
  });

  const exportCSV = () => {
    if (leads.length === 0) { toast.info('No leads to export'); return; }
    const header = 'Name,Email,Phone,Source,Date\n';
    const rows = leads.map(l => `"${l.name}","${l.email}","${l.phone}","${l.source}","${new Date(l.created_at).toLocaleDateString()}"`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'leads.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Message Retention</h3>
        <p className="text-xs text-muted-foreground">Messages older than this will be automatically deleted daily. Customer contact data is always preserved in the leads table.</p>
        <div className="flex items-center gap-3">
          <Input
            type="number" min={1} max={365}
            value={localSettings.message_retention_days}
            onChange={e => updateField('message_retention_days', parseInt(e.target.value) || 14)}
            className="w-24 text-sm"
          />
          <span className="text-sm text-muted-foreground">days</span>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Leads / Contacts</h3>
            <p className="text-xs text-muted-foreground">{leads.length} total leads from chat</p>
          </div>
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-1" /> Export CSV
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Name</TableHead>
                <TableHead className="text-xs">Email</TableHead>
                <TableHead className="text-xs">Phone</TableHead>
                <TableHead className="text-xs">Source</TableHead>
                <TableHead className="text-xs">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.slice(0, 50).map(lead => (
                <TableRow key={lead.id}>
                  <TableCell className="text-sm">{lead.name || '—'}</TableCell>
                  <TableCell className="text-sm">{lead.email || '—'}</TableCell>
                  <TableCell className="text-sm">{lead.phone || '—'}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{lead.source}</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(lead.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
              {leads.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">No leads yet. Leads are auto-created when visitors start a chat.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

export default function ChatSettings() {
  const queryClient = useQueryClient();
  const { settings, departments, isLoading } = useChatSettings();
  const [localSettings, setLocalSettings] = useState<ChatSettingsType | null>(null);
  const [saving, setSaving] = useState(false);

  // Department state
  const [newDeptName, setNewDeptName] = useState('');
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editDeptName, setEditDeptName] = useState('');

  // Quick replies
  const [quickReplies, setQuickReplies] = useState<{ id: string; shortcode: string; message: string }[]>([]);
  const [newShortcode, setNewShortcode] = useState('');
  const [newShortcodeMsg, setNewShortcodeMsg] = useState('');

  useEffect(() => {
    if (settings) setLocalSettings({ ...settings });
  }, [settings]);

  useEffect(() => {
    const fetchQR = async () => {
      const { data } = await supabase.from('chat_quick_replies').select('*');
      if (data) setQuickReplies(data);
    };
    fetchQR();
  }, []);

  if (isLoading || !localSettings) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading settings...</div>;
  }

  const updateField = <K extends keyof ChatSettingsType>(key: K, value: ChatSettingsType[K]) => {
    setLocalSettings(prev => prev ? { ...prev, [key]: value } : prev);
  };

  const saveSettings = async () => {
    if (!localSettings) return;
    setSaving(true);
    const { id, ...rest } = localSettings;
    await supabase.from('chat_settings').update(rest as any).eq('id', id);
    queryClient.invalidateQueries({ queryKey: ['chat-settings'] });
    toast.success('Settings saved');
    setSaving(false);
  };

  // Pre-chat field helpers
  const fields = [...localSettings.prechat_fields].sort((a, b) => a.order - b.order);

  const updatePrechatField = (fieldId: string, updates: Partial<PrechatField>) => {
    const updated = localSettings.prechat_fields.map(f => f.id === fieldId ? { ...f, ...updates } : f);
    updateField('prechat_fields', updated);
  };

  const addField = () => {
    const id = `field_${Date.now()}`;
    const newField: PrechatField = { id, label: 'New Field', type: 'text', placeholder: '', required: false, order: fields.length };
    updateField('prechat_fields', [...localSettings.prechat_fields, newField]);
  };

  const removeField = (fieldId: string) => {
    updateField('prechat_fields', localSettings.prechat_fields.filter(f => f.id !== fieldId));
  };

  const moveField = (fieldId: string, direction: 'up' | 'down') => {
    const sorted = [...fields];
    const idx = sorted.findIndex(f => f.id === fieldId);
    if (direction === 'up' && idx > 0) {
      [sorted[idx].order, sorted[idx - 1].order] = [sorted[idx - 1].order, sorted[idx].order];
    } else if (direction === 'down' && idx < sorted.length - 1) {
      [sorted[idx].order, sorted[idx + 1].order] = [sorted[idx + 1].order, sorted[idx].order];
    }
    updateField('prechat_fields', sorted);
  };

  // Department helpers
  const addDepartment = async () => {
    if (!newDeptName.trim()) return;
    await supabase.from('chat_departments').insert({ name: newDeptName.trim(), sort_order: departments.length });
    setNewDeptName('');
    queryClient.invalidateQueries({ queryKey: ['chat-departments'] });
    toast.success('Department added');
  };

  const deleteDepartment = async (id: string) => {
    await supabase.from('chat_departments').delete().eq('id', id);
    queryClient.invalidateQueries({ queryKey: ['chat-departments'] });
    toast.success('Department deleted');
  };

  const saveDeptEdit = async () => {
    if (!editingDeptId || !editDeptName.trim()) return;
    await supabase.from('chat_departments').update({ name: editDeptName.trim() } as any).eq('id', editingDeptId);
    setEditingDeptId(null);
    queryClient.invalidateQueries({ queryKey: ['chat-departments'] });
    toast.success('Department updated');
  };

  // Quick reply helpers
  const addQuickReply = async () => {
    if (!newShortcode.trim() || !newShortcodeMsg.trim()) return;
    await supabase.from('chat_quick_replies').insert({ shortcode: newShortcode.trim(), message: newShortcodeMsg.trim() });
    setNewShortcode('');
    setNewShortcodeMsg('');
    const { data } = await supabase.from('chat_quick_replies').select('*');
    if (data) setQuickReplies(data);
    queryClient.invalidateQueries({ queryKey: ['quick-replies'] });
    toast.success('Quick reply added');
  };

  const deleteQuickReply = async (id: string) => {
    await supabase.from('chat_quick_replies').delete().eq('id', id);
    setQuickReplies(prev => prev.filter(qr => qr.id !== id));
    queryClient.invalidateQueries({ queryKey: ['quick-replies'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl md:text-2xl font-bold text-foreground">Chat Settings</h1>
        <Button onClick={saveSettings} disabled={saving} className="w-full sm:w-auto">
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      <Tabs defaultValue="prechat" className="space-y-4">
        <TabsList className="flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="prechat" className="text-xs sm:text-sm">Pre-Chat Form</TabsTrigger>
          <TabsTrigger value="departments" className="text-xs sm:text-sm">Departments</TabsTrigger>
          <TabsTrigger value="messages" className="text-xs sm:text-sm">Auto Messages</TabsTrigger>
          <TabsTrigger value="behavior" className="text-xs sm:text-sm">Behavior</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs sm:text-sm">Notifications</TabsTrigger>
          <TabsTrigger value="shortcuts" className="text-xs sm:text-sm">Quick Replies</TabsTrigger>
          <TabsTrigger value="retention" className="text-xs sm:text-sm">Data & Retention</TabsTrigger>
          <TabsTrigger value="appearance" className="text-xs sm:text-sm">Appearance</TabsTrigger>
        </TabsList>

        {/* Pre-Chat Form */}
        <TabsContent value="prechat">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Pre-Chat Form</h3>
                <p className="text-xs text-muted-foreground">Configure fields shown before chat starts</p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="prechat-toggle" className="text-sm">Enabled</Label>
                <Switch id="prechat-toggle" checked={localSettings.prechat_enabled} onCheckedChange={v => updateField('prechat_enabled', v)} />
              </div>
            </div>

            {localSettings.prechat_enabled && (
              <>
                <div className="space-y-3">
                  {fields.map((field, idx) => (
                    <div key={field.id} className="flex items-start gap-3 p-3 border border-border/50 rounded-lg">
                      <div className="flex flex-col gap-1">
                        <button onClick={() => moveField(field.id, 'up')} disabled={idx === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30">
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button onClick={() => moveField(field.id, 'down')} disabled={idx === fields.length - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30">
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                        <Input value={field.label} onChange={e => updatePrechatField(field.id, { label: e.target.value })} placeholder="Label" className="text-sm" />
                        <select
                          value={field.type}
                          onChange={e => updatePrechatField(field.id, { type: e.target.value as PrechatField['type'] })}
                          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="text">Text</option>
                          <option value="email">Email</option>
                          <option value="number">Number</option>
                          <option value="dropdown">Dropdown</option>
                          <option value="textarea">Textarea</option>
                        </select>
                        <Input value={field.placeholder} onChange={e => updatePrechatField(field.id, { placeholder: e.target.value })} placeholder="Placeholder" className="text-sm" />
                        <div className="flex items-center gap-2">
                          <Switch checked={field.required} onCheckedChange={v => updatePrechatField(field.id, { required: v })} />
                          <Label className="text-xs">Required</Label>
                        </div>
                      </div>
                      {field.type === 'dropdown' && (
                        <Input
                          value={(field.options || []).join(', ')}
                          onChange={e => updatePrechatField(field.id, { options: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                          placeholder="Options (comma separated)"
                          className="text-sm w-48"
                        />
                      )}
                      <button onClick={() => removeField(field.id)} className="text-muted-foreground hover:text-destructive mt-2">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={addField}>
                  <Plus className="h-4 w-4 mr-1" /> Add Field
                </Button>
              </>
            )}
          </Card>
        </TabsContent>

        {/* Departments */}
        <TabsContent value="departments">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Departments</h3>
                <p className="text-xs text-muted-foreground">Manage chat departments for routing</p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="dept-toggle" className="text-sm">Show in form</Label>
                <Switch id="dept-toggle" checked={localSettings.departments_enabled} onCheckedChange={v => updateField('departments_enabled', v)} />
              </div>
            </div>

            <div className="flex gap-2">
              <Input value={newDeptName} onChange={e => setNewDeptName(e.target.value)} placeholder="Department name" className="text-sm" />
              <Button size="sm" onClick={addDepartment}><Plus className="h-4 w-4" /></Button>
            </div>

            <div className="space-y-2">
              {departments.map(dept => (
                <div key={dept.id} className="flex items-center justify-between p-3 border border-border/50 rounded-lg">
                  {editingDeptId === dept.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input value={editDeptName} onChange={e => setEditDeptName(e.target.value)} className="text-sm flex-1" />
                      <button onClick={saveDeptEdit} className="text-primary"><Check className="h-4 w-4" /></button>
                      <button onClick={() => setEditingDeptId(null)} className="text-muted-foreground"><X className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm text-foreground">{dept.name}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setEditingDeptId(dept.id); setEditDeptName(dept.name); }} className="text-muted-foreground hover:text-foreground">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => deleteDepartment(dept.id)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {departments.length === 0 && <p className="text-sm text-muted-foreground">No departments yet.</p>}
            </div>
          </Card>
        </TabsContent>

        {/* Auto Messages */}
        <TabsContent value="messages">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Auto Messages</h3>
            <div className="space-y-3">
              <div>
                <Label className="text-sm">Welcome Message</Label>
                <Textarea value={localSettings.welcome_message} onChange={e => updateField('welcome_message', e.target.value)} className="mt-1 text-sm" rows={3} />
              </div>
              <div>
                <Label className="text-sm">Auto Reply</Label>
                <Textarea value={localSettings.auto_reply} onChange={e => updateField('auto_reply', e.target.value)} className="mt-1 text-sm" rows={3} />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Behavior */}
        <TabsContent value="behavior">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Chat Behavior</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Enable Live Chat</Label>
                  <p className="text-xs text-muted-foreground">Show chat widget on website</p>
                </div>
                <Switch checked={localSettings.chat_enabled} onCheckedChange={v => updateField('chat_enabled', v)} />
              </div>
              <div>
                <Label className="text-sm">Offline Message</Label>
                <Textarea value={localSettings.offline_message} onChange={e => updateField('offline_message', e.target.value)} className="mt-1 text-sm" rows={2} />
              </div>
              <div>
                <Label className="text-sm">Auto-close inactive chats (minutes, 0 = disabled)</Label>
                <Input type="number" min={0} value={localSettings.auto_close_minutes} onChange={e => updateField('auto_close_minutes', parseInt(e.target.value) || 0)} className="mt-1 w-32 text-sm" />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Notification Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Browser Notifications</Label>
                <Switch checked={localSettings.browser_notifications} onCheckedChange={v => updateField('browser_notifications', v)} />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Sound Notifications</Label>
                <Switch checked={localSettings.sound_notifications} onCheckedChange={v => updateField('sound_notifications', v)} />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Quick Replies */}
        <TabsContent value="shortcuts">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Quick Replies / Shortcodes</h3>
            <div className="flex gap-2">
              <Input placeholder="#shortcode" value={newShortcode} onChange={e => setNewShortcode(e.target.value)} className="w-32 text-sm" />
              <Input placeholder="Full message" value={newShortcodeMsg} onChange={e => setNewShortcodeMsg(e.target.value)} className="flex-1 text-sm" />
              <Button size="sm" onClick={addQuickReply}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="space-y-2">
              {quickReplies.map(qr => (
                <div key={qr.id} className="flex items-start justify-between p-3 border border-border/50 rounded-lg">
                  <div>
                    <code className="text-xs text-primary">#{qr.shortcode}</code>
                    <p className="text-sm text-muted-foreground mt-1">{qr.message}</p>
                  </div>
                  <button onClick={() => deleteQuickReply(qr.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {quickReplies.length === 0 && <p className="text-sm text-muted-foreground">No quick replies yet.</p>}
            </div>
          </Card>
        </TabsContent>

        {/* Data & Retention */}
        <TabsContent value="retention">
          <RetentionTab localSettings={localSettings} updateField={updateField} />
        </TabsContent>

        <TabsContent value="appearance">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Chat Appearance</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm">Button Text</Label>
                <Input value={localSettings.button_text} onChange={e => updateField('button_text', e.target.value)} className="mt-1 text-sm w-64" />
              </div>
              <div>
                <Label className="text-sm">Button Position</Label>
                <div className="flex gap-4 mt-1">
                  {['left', 'right'].map(pos => (
                    <label key={pos} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="position" value={pos} checked={localSettings.button_position === pos} onChange={() => updateField('button_position', pos)} />
                      <span className="text-sm capitalize">{pos}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm">Theme Color</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input type="color" value={localSettings.theme_color} onChange={e => updateField('theme_color', e.target.value)} className="h-10 w-10 rounded cursor-pointer border-0" />
                  <Input value={localSettings.theme_color} onChange={e => updateField('theme_color', e.target.value)} className="w-32 text-sm" />
                  <div className="h-8 w-8 rounded-full" style={{ background: localSettings.theme_color }} />
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
