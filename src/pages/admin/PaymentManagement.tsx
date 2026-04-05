import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Check, X, ChevronDown, ChevronUp } from 'lucide-react';

interface Payment {
  id: string; invoice_id: string; amount: number; payment_method: string;
  payment_number: string; screenshot_url: string; status: 'pending' | 'verified' | 'rejected'; created_at: string;
  submitted_data: Record<string, any>;
  invoices?: { projects?: { title: string; tracking_id: string }; profiles?: { full_name: string } };
}

export default function PaymentManagement() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [expandedPayment, setExpandedPayment] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    const { data: p } = await supabase
      .from('invoice_payments')
      .select('*, invoices(projects(title, tracking_id), profiles(full_name))')
      .order('created_at', { ascending: false });
    if (p) setPayments(p as any);
  };

  useEffect(() => { fetchData(); }, []);

  const updatePaymentStatus = async (id: string, status: 'verified' | 'rejected') => {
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
      <h1 className="text-xl md:text-2xl font-bold text-foreground">Payment Submissions</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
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
        <CardContent className="p-0 overflow-x-auto">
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
                          <Button variant="ghost" size="icon" className="text-green-400" onClick={() => updatePaymentStatus(p.id, 'verified')}><Check className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => updatePaymentStatus(p.id, 'rejected')}><X className="h-4 w-4" /></Button>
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
    </div>
  );
}
