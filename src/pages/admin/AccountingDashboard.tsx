import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign, TrendingDown, ArrowDownCircle, Wallet } from 'lucide-react';

interface LedgerEntry {
  type: 'income' | 'expense' | 'refund';
  amount: number;
  reference: string;
  date: string;
}

export default function AccountingDashboard() {
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalRefunds, setTotalRefunds] = useState(0);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  useEffect(() => {
    const load = async () => {
      const [{ data: payments }, { data: expenses }, { data: refunds }] = await Promise.all([
        supabase.from('invoice_payments').select('amount, created_at, payment_method, status').eq('status', 'verified'),
        supabase.from('expenses').select('*'),
        supabase.from('refunds').select('*, projects(title)'),
      ]);

      const incomeTotal = (payments || []).reduce((s, p: any) => s + Number(p.amount), 0);
      const expenseTotal = (expenses || []).reduce((s, e: any) => s + Number(e.amount), 0);
      const refundTotal = (refunds || []).reduce((s, r: any) => s + Number(r.amount), 0);

      setTotalIncome(incomeTotal);
      setTotalExpenses(expenseTotal);
      setTotalRefunds(refundTotal);

      const entries: LedgerEntry[] = [
        ...(payments || []).map((p: any) => ({ type: 'income' as const, amount: Number(p.amount), reference: `Payment via ${p.payment_method}`, date: p.created_at })),
        ...(expenses || []).map((e: any) => ({ type: 'expense' as const, amount: Number(e.amount), reference: `${e.title} (${e.category})`, date: e.expense_date || e.created_at })),
        ...(refunds || []).map((r: any) => ({ type: 'refund' as const, amount: Number(r.amount), reference: `Refund — ${(r as any).projects?.title || 'Project'}`, date: r.created_at })),
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setLedger(entries);
    };
    load();
  }, []);

  const netBalance = totalIncome - totalExpenses - totalRefunds;

  const cards = [
    { title: 'Total Income', value: `৳${totalIncome.toLocaleString()}`, icon: DollarSign, color: 'text-green-400', prefix: '+' },
    { title: 'Total Expenses', value: `৳${totalExpenses.toLocaleString()}`, icon: TrendingDown, color: 'text-red-400', prefix: '-' },
    { title: 'Total Refunds', value: `৳${totalRefunds.toLocaleString()}`, icon: ArrowDownCircle, color: 'text-orange-400', prefix: '-' },
    { title: 'Net Balance', value: `৳${netBalance.toLocaleString()}`, icon: Wallet, color: netBalance >= 0 ? 'text-green-400' : 'text-red-400', prefix: '' },
  ];

  const typeBadge = (type: string) => {
    const styles = { income: 'bg-green-500/20 text-green-400 border-green-500/30', expense: 'bg-red-500/20 text-red-400 border-red-500/30', refund: 'bg-orange-500/20 text-orange-400 border-orange-500/30' };
    return <Badge variant="outline" className={`text-xs ${styles[type as keyof typeof styles]}`}>{type.charAt(0).toUpperCase() + type.slice(1)}</Badge>;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Accounting</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="bg-card border-border/50 hover:border-primary/30 transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${card.color}`}>{card.prefix}{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border/50">
        <CardHeader><CardTitle className="text-foreground">Transaction History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground">Reference</TableHead>
                <TableHead className="text-muted-foreground text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ledger.map((entry, i) => (
                <TableRow key={i} className="border-border/50">
                  <TableCell className="text-muted-foreground">{new Date(entry.date).toLocaleDateString()}</TableCell>
                  <TableCell>{typeBadge(entry.type)}</TableCell>
                  <TableCell className="text-foreground">{entry.reference}</TableCell>
                  <TableCell className={`text-right font-medium ${entry.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                    {entry.type === 'income' ? '+' : '-'}৳{entry.amount.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
              {ledger.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No transactions yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
