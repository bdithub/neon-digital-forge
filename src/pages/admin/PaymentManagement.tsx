import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Check, X, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface CustomField { name: string; label: string; type: 'text' | 'number' | 'file' | 'textarea'; required: boolean; }
interface PaymentMethod { id: string; name: string; account_number: string; instructions: string; is_active: boolean; method_type: string; custom_fields: CustomField[]; }
interface Payment {
  id: string; invoice_id: string; amount: number; payment_method: string;
  payment_number: string; screenshot_url: string; status: 'pending' | 'verified' | 'rejected'; created_at: string;
  submitted_data: Record<string, any>;
  invoices?: { projects?: { title: string; tracking_id: string }; profiles?: { full_name: string } };
}

export default function PaymentManagement() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [methodDialog, setMethodDialog] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [methodForm, setMethodForm] = useState({ name: '', account_number: '', instructions: '', method_type: 'manual', custom_fields: [] as CustomField[] });
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [expandedPayment, setExpandedPayment] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    const [{ data: m }, { data: p }] = await Promise.all([
      supabase.from('payment_methods').select('*'),
      supabase.from('invoice_payments').select('*, invoices(projects(title, tracking_id), profiles(full_name))').order('created_at', { ascending: false }),
    ]);
    if (m) setMethods(m as any);
    if (p) setPayments(p as any);
  };

  useEffect(() => { fetchData(); }, []);

  const openAddMethod = () => {
    setEditingMethod(null);
    setMethodForm({ name: '', account_number: '', instructions: '', method_type: 'manual', custom_fields: [] });
    setMethodDialog(true);
  };

  const openEditMethod = (m: PaymentMethod) => {
    setEditingMethod(m);
    setMethodForm({
      name: m.name, account_number: m.account_number,
      instructions: m.instructions || '', method_type: m.method_type || 'manual',
      custom_fields: (m.custom_fields as CustomField[]) || [],
    });
    setMethodDialog(true);
  };

  const saveMethod = async () => {
    const payload = {
      name: methodForm.name,
      account_number: methodForm.account_number,
      instructions: methodForm.instructions,
      method_type: methodForm.method_type,
      custom_fields: JSON.parse(JSON.stringify(methodForm.custom_fields)),
    };

    if (editingMethod) {
      const { error } = await supabase.from('payment_methods').update(payload).eq('id', editingMethod.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Payment method updated' });
    } else {
      const { error } = await supabase.from('payment_methods').insert([payload]);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Payment method added' });
    }
    setMethodDialog(false);
    fetchData();
  };

  const deleteMethod = async (id: string) => {
    await supabase.from('payment_methods').delete().eq('id', id);
    toast({ title: 'Payment method deleted' });
    fetchData();
  };

  const addCustomField = () => {
    setMethodForm({
      ...methodForm,
      custom_fields: [...methodForm.custom_fields, { name: '', label: '', type: 'text', required: false }],
    });
  };

  const updateCustomField = (index: number, updates: Partial<CustomField>) => {
    const fields = [...methodForm.custom_fields];
    fields[index] = { ...fields[index], ...updates };
    // Auto-generate name from label
    if (updates.label !== undefined) {
      fields[index].name = updates.label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    }
    setMethodForm({ ...methodForm, custom_fields: fields });
  };

  const removeCustomField = (index: number) => {
    setMethodForm({ ...methodForm, custom_fields: methodForm.custom_fields.filter((_, i) => i !== index) });
  };

  const updatePaymentStatus = async (id: string, status: 'verified' | 'rejected', invoiceId: string) => {
    await supabase.from('invoice_payments').update({ status }).eq('id', id);
    toast({ title: `Payment ${status}` });
    fetchData();
  };

  const filteredPayments = payments.filter((p) => {
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    if (filterMethod !== 'all' && p.payment_method !== filterMethod) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Payments</h1>

      <Tabs defaultValue="submissions" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="submissions">Payment Submissions</TabsTrigger>
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
        </TabsList>

        <TabsContent value="submissions">
          {/* Filters */}
          <div className="flex gap-3 mb-4">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40 bg-secondary border-border"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterMethod} onValueChange={setFilterMethod}>
              <SelectTrigger className="w-40 bg-secondary border-border"><SelectValue placeholder="Method" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                {[...new Set(payments.map(p => p.payment_method))].map(m => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card className="bg-card border-border/50">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50">
                    <TableHead className="text-muted-foreground">Project</TableHead>
                    <TableHead className="text-muted-foreground">Client</TableHead>
                    <TableHead className="text-muted-foreground">Amount</TableHead>
                    <TableHead className="text-muted-foreground">Method</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((p) => (
                    <>
                      <TableRow key={p.id} className="border-border/50">
                        <TableCell className="text-foreground">{p.invoices?.projects?.title || 'N/A'}</TableCell>
                        <TableCell className="text-muted-foreground">{p.invoices?.profiles?.full_name || 'N/A'}</TableCell>
                        <TableCell className="text-foreground">৳{Number(p.amount).toLocaleString()}</TableCell>
                        <TableCell className="text-muted-foreground capitalize">{p.payment_method}</TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                        <TableCell className="text-right space-x-1">
                          {p.status === 'pending' && (
                            <>
                              <Button variant="ghost" size="icon" className="text-green-400" onClick={() => updatePaymentStatus(p.id, 'verified', p.invoice_id)}><Check className="h-4 w-4" /></Button>
                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => updatePaymentStatus(p.id, 'rejected', p.invoice_id)}><X className="h-4 w-4" /></Button>
                            </>
                          )}
                          <Button variant="ghost" size="icon" onClick={() => setExpandedPayment(expandedPayment === p.id ? null : p.id)}>
                            {expandedPayment === p.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </Button>
                          {p.screenshot_url && (
                            <Button variant="ghost" size="sm" asChild>
                              <a href={p.screenshot_url} target="_blank" rel="noopener noreferrer">Screenshot</a>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                      {expandedPayment === p.id && (
                        <TableRow key={`${p.id}-details`} className="border-border/50 bg-secondary/20">
                          <TableCell colSpan={6}>
                            <div className="p-3 space-y-2">
                              <p className="text-xs text-muted-foreground uppercase tracking-wider">Submitted Data</p>
                              {p.submitted_data && Object.keys(p.submitted_data).length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                  {Object.entries(p.submitted_data).map(([key, val]) => (
                                    <div key={key}>
                                      <p className="text-xs text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</p>
                                      {typeof val === 'string' && (val.startsWith('http') ? (
                                        <a href={val} target="_blank" rel="noopener noreferrer" className="text-primary text-sm underline">View File</a>
                                      ) : (
                                        <p className="text-foreground text-sm">{val}</p>
                                      ))}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-muted-foreground text-sm">No additional data</p>
                              )}
                              {p.payment_number && (
                                <div><p className="text-xs text-muted-foreground">Transaction ID</p><p className="text-foreground text-sm">{p.payment_number}</p></div>
                              )}
                              <p className="text-xs text-muted-foreground">Submitted: {new Date(p.created_at).toLocaleString()}</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                  {filteredPayments.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No payments found</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="methods">
          <div className="flex justify-end mb-4">
            <Button onClick={openAddMethod} className="neon-glow"><Plus className="mr-2 h-4 w-4" /> Add Method</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {methods.map((m) => (
              <Card key={m.id} className="bg-card border-border/50">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-foreground capitalize">{m.name}</CardTitle>
                    <p className="text-xs text-muted-foreground capitalize">{m.method_type}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEditMethod(m)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteMethod(m.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-primary font-mono">{m.account_number}</p>
                  <p className="text-sm text-muted-foreground">{m.instructions}</p>
                  {(m.custom_fields as CustomField[])?.length > 0 && (
                    <div className="pt-2 border-t border-border/30">
                      <p className="text-xs text-muted-foreground uppercase">Custom Fields</p>
                      {(m.custom_fields as CustomField[]).map((f, i) => (
                        <p key={i} className="text-xs text-foreground">{f.label} ({f.type}){f.required ? ' *' : ''}</p>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Method Dialog */}
          <Dialog open={methodDialog} onOpenChange={setMethodDialog}>
            <DialogContent className="bg-card border-border/50 max-w-lg max-h-[80vh] overflow-y-auto">
              <DialogHeader><DialogTitle className="text-foreground">{editingMethod ? 'Edit' : 'Add'} Payment Method</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-foreground">Method Name</Label>
                  <Input placeholder="e.g. bKash, Nagad, Bank" value={methodForm.name} onChange={(e) => setMethodForm({ ...methodForm, name: e.target.value })} className="bg-secondary border-border" />
                </div>
                <div className="space-y-1">
                  <Label className="text-foreground">Account Number</Label>
                  <Input placeholder="Account/Number" value={methodForm.account_number} onChange={(e) => setMethodForm({ ...methodForm, account_number: e.target.value })} className="bg-secondary border-border" />
                </div>
                <div className="space-y-1">
                  <Label className="text-foreground">Method Type</Label>
                  <Select value={methodForm.method_type} onValueChange={(v) => setMethodForm({ ...methodForm, method_type: v })}>
                    <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="merchant">Merchant (API)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-foreground">Payment Instructions</Label>
                  <Textarea placeholder="Step-by-step payment guide..." value={methodForm.instructions} onChange={(e) => setMethodForm({ ...methodForm, instructions: e.target.value })} className="bg-secondary border-border" rows={3} />
                </div>

                {/* Custom Fields Builder */}
                <div className="space-y-3 border-t border-border/30 pt-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-foreground">Custom Fields</Label>
                    <Button variant="outline" size="sm" onClick={addCustomField}><Plus className="mr-1 h-3 w-3" /> Add Field</Button>
                  </div>
                  {methodForm.custom_fields.map((field, i) => (
                    <div key={i} className="flex gap-2 items-start bg-secondary/30 p-3 rounded-lg">
                      <div className="flex-1 space-y-2">
                        <Input placeholder="Field Label" value={field.label} onChange={(e) => updateCustomField(i, { label: e.target.value })} className="bg-secondary border-border text-sm" />
                        <div className="flex gap-2 items-center">
                          <Select value={field.type} onValueChange={(v: any) => updateCustomField(i, { type: v })}>
                            <SelectTrigger className="bg-secondary border-border w-32 text-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="text">Text</SelectItem>
                              <SelectItem value="number">Number</SelectItem>
                              <SelectItem value="file">File Upload</SelectItem>
                              <SelectItem value="textarea">Textarea</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-1">
                            <Switch checked={field.required} onCheckedChange={(v) => updateCustomField(i, { required: v })} />
                            <span className="text-xs text-muted-foreground">Required</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => removeCustomField(i)}><X className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setMethodDialog(false)}>Cancel</Button>
                <Button onClick={saveMethod} className="neon-glow">Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
