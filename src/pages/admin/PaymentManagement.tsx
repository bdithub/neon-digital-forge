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
import { Plus, Settings, Check, X } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PaymentMethod { id: string; name: string; account_number: string; instructions: string; is_active: boolean; }
interface Payment {
  id: string; invoice_id: string; amount: number; payment_method: string;
  payment_number: string; screenshot_url: string; status: 'pending' | 'verified' | 'rejected'; created_at: string;
  invoices?: { projects?: { title: string; tracking_id: string }; profiles?: { full_name: string } };
}

export default function PaymentManagement() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [methodDialog, setMethodDialog] = useState(false);
  const [methodForm, setMethodForm] = useState({ name: '', account_number: '', instructions: '' });
  const { toast } = useToast();

  const fetchData = async () => {
    const [{ data: m }, { data: p }] = await Promise.all([
      supabase.from('payment_methods').select('*'),
      supabase.from('invoice_payments').select('*, invoices(projects(title, tracking_id), profiles(full_name))').order('created_at', { ascending: false }),
    ]);
    if (m) setMethods(m as PaymentMethod[]);
    if (p) setPayments(p as any);
  };

  useEffect(() => { fetchData(); }, []);

  const addMethod = async () => {
    const { error } = await supabase.from('payment_methods').insert(methodForm);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Payment method added' });
    setMethodDialog(false);
    setMethodForm({ name: '', account_number: '', instructions: '' });
    fetchData();
  };

  const updatePaymentStatus = async (id: string, status: 'verified' | 'rejected', invoiceId: string) => {
    await supabase.from('invoice_payments').update({ status }).eq('id', id);

    if (status === 'verified') {
      // Check if all payments for this invoice cover the total
      const { data: invoice } = await supabase.from('invoices').select('total_amount').eq('id', invoiceId).single();
      const { data: allPayments } = await supabase.from('invoice_payments').select('amount, status').eq('invoice_id', invoiceId);
      const verifiedTotal = allPayments?.filter((p: any) => p.status === 'verified').reduce((s: number, p: any) => s + Number(p.amount), 0) || 0;
      const newStatus = verifiedTotal >= Number(invoice?.total_amount || 0) ? 'paid' : 'partial';
      await supabase.from('invoices').update({ status: newStatus as any }).eq('id', invoiceId);
    }

    toast({ title: `Payment ${status}` });
    fetchData();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Payments</h1>

      <Tabs defaultValue="submissions" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="submissions">Payment Submissions</TabsTrigger>
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
        </TabsList>

        <TabsContent value="submissions">
          <Card className="bg-card border-border/50">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50">
                    <TableHead className="text-muted-foreground">Project</TableHead>
                    <TableHead className="text-muted-foreground">Client</TableHead>
                    <TableHead className="text-muted-foreground">Amount</TableHead>
                    <TableHead className="text-muted-foreground">Method</TableHead>
                    <TableHead className="text-muted-foreground">Number</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p) => (
                    <TableRow key={p.id} className="border-border/50">
                      <TableCell className="text-foreground">{p.invoices?.projects?.title || 'N/A'}</TableCell>
                      <TableCell className="text-muted-foreground">{p.invoices?.profiles?.full_name || 'N/A'}</TableCell>
                      <TableCell className="text-foreground">৳{Number(p.amount).toLocaleString()}</TableCell>
                      <TableCell className="text-muted-foreground capitalize">{p.payment_method}</TableCell>
                      <TableCell className="text-muted-foreground">{p.payment_number || '—'}</TableCell>
                      <TableCell><StatusBadge status={p.status} /></TableCell>
                      <TableCell className="text-right">
                        {p.status === 'pending' && (
                          <>
                            <Button variant="ghost" size="icon" className="text-green-400" onClick={() => updatePaymentStatus(p.id, 'verified', p.invoice_id)}><Check className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => updatePaymentStatus(p.id, 'rejected', p.invoice_id)}><X className="h-4 w-4" /></Button>
                          </>
                        )}
                        {p.screenshot_url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={p.screenshot_url} target="_blank" rel="noopener noreferrer">Screenshot</a>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {payments.length === 0 && (
                    <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No payments found</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="methods">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setMethodDialog(true)} className="neon-glow"><Plus className="mr-2 h-4 w-4" /> Add Method</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {methods.map((m) => (
              <Card key={m.id} className="bg-card border-border/50">
                <CardHeader><CardTitle className="text-foreground capitalize">{m.name}</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-primary font-mono">{m.account_number}</p>
                  <p className="text-sm text-muted-foreground">{m.instructions}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Dialog open={methodDialog} onOpenChange={setMethodDialog}>
            <DialogContent className="bg-card border-border/50">
              <DialogHeader><DialogTitle className="text-foreground">Add Payment Method</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <Select value={methodForm.name} onValueChange={(v) => setMethodForm({ ...methodForm, name: v })}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select method" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bkash">bKash</SelectItem>
                    <SelectItem value="nagad">Nagad</SelectItem>
                    <SelectItem value="rocket">Rocket</SelectItem>
                  </SelectContent>
                </Select>
                <Input placeholder="Account Number" value={methodForm.account_number} onChange={(e) => setMethodForm({ ...methodForm, account_number: e.target.value })} className="bg-secondary border-border" />
                <Textarea placeholder="Payment instructions..." value={methodForm.instructions} onChange={(e) => setMethodForm({ ...methodForm, instructions: e.target.value })} className="bg-secondary border-border" />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setMethodDialog(false)}>Cancel</Button>
                <Button onClick={addMethod} className="neon-glow">Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
