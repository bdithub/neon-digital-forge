import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Link, Copy } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

interface Project {
  id: string;
  client_id: string;
  tracking_id: string;
  title: string;
  description: string;
  budget: number;
  payment_type: 'full' | 'partial';
  first_payment_amount: number;
  status: 'pending' | 'in_progress' | 'completed';
  progress: number;
  last_update_note: string;
  created_at: string;
  profiles?: { full_name: string; email: string };
}

interface Client { id: string; full_name: string; email: string; }

export default function ProjectList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [invoiceTokens, setInvoiceTokens] = useState<Record<string, string>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState({
    client_id: '', title: '', description: '', budget: '', payment_type: 'full' as 'full' | 'partial',
    first_payment_amount: '0',
    status: 'pending' as 'pending' | 'in_progress' | 'completed', progress: '0', last_update_note: '',
  });
  const { toast } = useToast();

  const fetchData = async () => {
    const [{ data: projectData }, { data: clientData }, { data: invoiceData }] = await Promise.all([
      supabase.from('projects').select('*, profiles(full_name, email)').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, email'),
      supabase.from('invoices').select('project_id, payment_token'),
    ]);
    if (projectData) setProjects(projectData as any);
    if (clientData) setClients(clientData as Client[]);
    if (invoiceData) {
      const tokens: Record<string, string> = {};
      invoiceData.forEach((inv: any) => { tokens[inv.project_id] = inv.payment_token; });
      setInvoiceTokens(tokens);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ client_id: '', title: '', description: '', budget: '', payment_type: 'full', first_payment_amount: '0', status: 'pending', progress: '0', last_update_note: '' });
    setDialogOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setForm({
      client_id: p.client_id, title: p.title, description: p.description || '',
      budget: String(p.budget), payment_type: p.payment_type,
      first_payment_amount: String(p.first_payment_amount || 0),
      status: p.status, progress: String(p.progress), last_update_note: p.last_update_note || '',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      client_id: form.client_id, title: form.title, description: form.description,
      budget: parseFloat(form.budget) || 0, payment_type: form.payment_type as any,
      first_payment_amount: form.payment_type === 'partial' ? (parseFloat(form.first_payment_amount) || 0) : 0,
      status: form.status as any, progress: parseInt(form.progress) || 0, last_update_note: form.last_update_note,
    };

    if (editing) {
      const { error } = await supabase.from('projects').update(payload).eq('id', editing.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      await supabase.from('invoices').update({
        total_amount: payload.budget, payment_type: payload.payment_type as any,
        first_payment_amount: payload.first_payment_amount,
      }).eq('project_id', editing.id);
      toast({ title: 'Project updated' });
    } else {
      const { error } = await supabase.from('projects').insert(payload);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Project created' });
    }
    setDialogOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('projects').delete().eq('id', id);
    toast({ title: 'Project deleted' });
    fetchData();
  };

  const copyPaymentLink = (projectId: string) => {
    const token = invoiceTokens[projectId];
    if (!token) { toast({ title: 'No invoice found', variant: 'destructive' }); return; }
    navigator.clipboard.writeText(`${window.location.origin}/pay/${token}`);
    toast({ title: 'Payment link copied!' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Projects</h1>
        <Button onClick={openAdd} className="neon-glow"><Plus className="mr-2 h-4 w-4" /> Add Project</Button>
      </div>

      <Card className="bg-card border-border/50">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">Tracking ID</TableHead>
                <TableHead className="text-muted-foreground">Title</TableHead>
                <TableHead className="text-muted-foreground">Client</TableHead>
                <TableHead className="text-muted-foreground">Budget</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Progress</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p) => (
                <TableRow key={p.id} className="border-border/50">
                  <TableCell className="text-primary font-mono text-sm">{p.tracking_id}</TableCell>
                  <TableCell className="text-foreground font-medium">{p.title}</TableCell>
                  <TableCell className="text-muted-foreground">{p.profiles?.full_name || 'N/A'}</TableCell>
                  <TableCell className="text-foreground">৳{Number(p.budget).toLocaleString()}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={p.progress} className="h-2 w-20" />
                      <span className="text-xs text-muted-foreground">{p.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => copyPaymentLink(p.id)} title="Copy Payment Link"><Link className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {projects.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No projects found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/50 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editing ? 'Edit Project' : 'New Project'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <Select value={form.client_id} onValueChange={(v) => setForm({ ...form, client_id: v })}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select Client" /></SelectTrigger>
              <SelectContent>
                {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.full_name} ({c.email})</SelectItem>)}
              </SelectContent>
            </Select>
            <Input placeholder="Project Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-secondary border-border" />
            <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-secondary border-border" />
            <Input placeholder="Budget (৳)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="bg-secondary border-border" />
            <Select value={form.payment_type} onValueChange={(v: any) => setForm({ ...form, payment_type: v })}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Payment</SelectItem>
                <SelectItem value="partial">Partial Payment</SelectItem>
              </SelectContent>
            </Select>
            {form.payment_type === 'partial' && (
              <Input
                placeholder="First Payment Amount (Advance) ৳"
                type="number"
                value={form.first_payment_amount}
                onChange={(e) => setForm({ ...form, first_payment_amount: e.target.value })}
                className="bg-secondary border-border"
              />
            )}
            <Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Progress ({form.progress}%)</label>
              <Input type="range" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} className="bg-secondary" />
            </div>
            <Textarea placeholder="Status update note..." value={form.last_update_note} onChange={(e) => setForm({ ...form, last_update_note: e.target.value })} className="bg-secondary border-border" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="neon-glow">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
