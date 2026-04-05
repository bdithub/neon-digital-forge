import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Eye, Printer } from 'lucide-react';

interface Invoice {
  id: string;
  project_id: string;
  client_id: string;
  total_amount: number;
  payment_type: string;
  status: 'unpaid' | 'partial' | 'paid';
  created_at: string;
  projects?: { title: string; tracking_id: string; description: string };
  profiles?: { full_name: string; email: string; phone: string; company: string };
}

export default function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selected, setSelected] = useState<Invoice | null>(null);

  useEffect(() => {
    supabase.from('invoices')
      .select('*, projects(title, tracking_id, description), profiles(full_name, email, phone, company)')
      .order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setInvoices(data as any); });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Invoices</h1>

      <Card className="bg-card border-border/50">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">Project</TableHead>
                <TableHead className="text-muted-foreground">Client</TableHead>
                <TableHead className="text-muted-foreground">Amount</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id} className="border-border/50">
                  <TableCell className="text-foreground font-medium">{inv.projects?.title || 'N/A'}</TableCell>
                  <TableCell className="text-muted-foreground">{inv.profiles?.full_name || 'N/A'}</TableCell>
                  <TableCell className="text-foreground">৳{Number(inv.total_amount).toLocaleString()}</TableCell>
                  <TableCell className="text-muted-foreground capitalize">{inv.payment_type}</TableCell>
                  <TableCell><StatusBadge status={inv.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => setSelected(inv)}><Eye className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {invoices.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No invoices found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-card border-border/50 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-foreground">Invoice Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-6 print:text-black" id="invoice-print">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-primary">Websiy Agency</h3>
                  <p className="text-sm text-muted-foreground">Digital Agency Services</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Invoice Date</p>
                  <p className="text-foreground">{new Date(selected.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="border-t border-border/50 pt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Bill To</p>
                  <p className="text-foreground font-medium">{selected.profiles?.full_name}</p>
                  <p className="text-sm text-muted-foreground">{selected.profiles?.email}</p>
                  <p className="text-sm text-muted-foreground">{selected.profiles?.phone}</p>
                  <p className="text-sm text-muted-foreground">{selected.profiles?.company}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Project</p>
                  <p className="text-foreground font-medium">{selected.projects?.title}</p>
                  <p className="text-sm text-primary font-mono">{selected.projects?.tracking_id}</p>
                </div>
              </div>

              <div className="border border-border/50 rounded-lg overflow-hidden">
                <div className="grid grid-cols-3 bg-secondary/50 px-4 py-2 text-xs text-muted-foreground uppercase">
                  <span>Description</span><span>Type</span><span className="text-right">Amount</span>
                </div>
                <div className="grid grid-cols-3 px-4 py-3">
                  <span className="text-foreground">{selected.projects?.title}</span>
                  <span className="text-muted-foreground capitalize">{selected.payment_type}</span>
                  <span className="text-right text-foreground font-bold">৳{Number(selected.total_amount).toLocaleString()}</span>
                </div>
                {selected.payment_type === 'partial' && (
                  <>
                    <div className="grid grid-cols-3 px-4 py-2 border-t border-border/30">
                      <span className="text-muted-foreground text-sm">1st Installment (50%)</span><span></span>
                      <span className="text-right text-foreground">৳{(Number(selected.total_amount) / 2).toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-3 px-4 py-2 border-t border-border/30">
                      <span className="text-muted-foreground text-sm">2nd Installment (50%)</span><span></span>
                      <span className="text-right text-foreground">৳{(Number(selected.total_amount) / 2).toLocaleString()}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-between items-center pt-2">
                <StatusBadge status={selected.status} />
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="mr-2 h-4 w-4" /> Print Invoice
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
