import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, Clock, CheckCircle } from 'lucide-react';

export default function AccountingDashboard() {
  const [stats, setStats] = useState({ totalRevenue: 0, paidAmount: 0, pendingAmount: 0, totalInvoices: 0, paidInvoices: 0, unpaidInvoices: 0 });

  useEffect(() => {
    supabase.from('invoices').select('total_amount, status').then(({ data }) => {
      if (!data) return;
      const paid = data.filter((i: any) => i.status === 'paid');
      const unpaid = data.filter((i: any) => i.status !== 'paid');
      setStats({
        totalRevenue: data.reduce((s: number, i: any) => s + Number(i.total_amount), 0),
        paidAmount: paid.reduce((s: number, i: any) => s + Number(i.total_amount), 0),
        pendingAmount: unpaid.reduce((s: number, i: any) => s + Number(i.total_amount), 0),
        totalInvoices: data.length,
        paidInvoices: paid.length,
        unpaidInvoices: unpaid.length,
      });
    });
  }, []);

  const cards = [
    { title: 'Total Revenue', value: `৳${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-primary', sub: `${stats.totalInvoices} invoices` },
    { title: 'Paid Amount', value: `৳${stats.paidAmount.toLocaleString()}`, icon: CheckCircle, color: 'text-green-400', sub: `${stats.paidInvoices} paid` },
    { title: 'Pending Amount', value: `৳${stats.pendingAmount.toLocaleString()}`, icon: Clock, color: 'text-yellow-400', sub: `${stats.unpaidInvoices} unpaid` },
    { title: 'Collection Rate', value: stats.totalRevenue ? `${Math.round((stats.paidAmount / stats.totalRevenue) * 100)}%` : '0%', icon: TrendingUp, color: 'text-blue-400', sub: 'of total' },
  ];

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
              <div className="text-2xl font-bold text-foreground">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
