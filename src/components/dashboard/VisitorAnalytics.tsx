import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Eye, TrendingUp, Globe, Smartphone } from 'lucide-react';
import MiniLoader from '@/components/MiniLoader';

interface VisitRow {
  created_at: string;
  page_path: string;
  source: string;
  device: string;
  browser: string;
  session_id: string;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(142 76% 36%)',
  'hsl(217 91% 60%)',
  'hsl(45 93% 47%)',
  'hsl(0 84% 60%)',
  'hsl(280 67% 55%)',
];

export default function VisitorAnalytics() {
  const [visits, setVisits] = useState<VisitRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data } = await supabase
        .from('site_visits')
        .select('created_at, page_path, source, device, browser, session_id')
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: true });

      setVisits(data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[20vh]">
        <MiniLoader size="sm" text="Loading analytics..." />
      </div>
    );
  }

  const uniqueSessions = new Set(visits.map((v) => v.session_id)).size;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayVisits = visits.filter((v) => v.created_at.slice(0, 10) === todayStr).length;

  // Daily visits line chart data (last 14 days)
  const dailyMap = new Map<string, number>();
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    dailyMap.set(d.toISOString().slice(0, 10), 0);
  }
  visits.forEach((v) => {
    const day = v.created_at.slice(0, 10);
    if (dailyMap.has(day)) dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
  });
  const dailyData = Array.from(dailyMap, ([date, count]) => ({
    date: date.slice(5), // MM-DD
    visits: count,
  }));

  // Source pie chart
  const sourceMap = new Map<string, number>();
  visits.forEach((v) => {
    sourceMap.set(v.source, (sourceMap.get(v.source) || 0) + 1);
  });
  const sourceData = Array.from(sourceMap, ([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Device bar chart
  const deviceMap = new Map<string, number>();
  visits.forEach((v) => {
    deviceMap.set(v.device, (deviceMap.get(v.device) || 0) + 1);
  });
  const deviceData = Array.from(deviceMap, ([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Browser bar chart
  const browserMap = new Map<string, number>();
  visits.forEach((v) => {
    browserMap.set(v.browser, (browserMap.get(v.browser) || 0) + 1);
  });
  const browserData = Array.from(browserMap, ([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const statCards = [
    { title: 'Total Visits (30d)', value: visits.length, icon: Eye, color: 'text-blue-400' },
    { title: "Today's Visits", value: todayVisits, icon: TrendingUp, color: 'text-green-400' },
    { title: 'Unique Sessions', value: uniqueSessions, icon: Globe, color: 'text-primary' },
    { title: 'Top Device', value: deviceData[0]?.name || '-', icon: Smartphone, color: 'text-yellow-400' },
  ];

  const lineChartConfig = { visits: { label: 'Visits', color: 'hsl(var(--primary))' } };
  const barChartConfig = { value: { label: 'Count', color: 'hsl(var(--primary))' } };
  const pieChartConfig = sourceData.reduce((acc, item, i) => {
    acc[item.name] = { label: item.name, color: COLORS[i % COLORS.length] };
    return acc;
  }, {} as Record<string, { label: string; color: string }>);

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Visitor Analytics</h2>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.title} className="bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-foreground">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Daily visits line chart */}
      <Card className="bg-card border-border/50">
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">Daily Visits (Last 14 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={lineChartConfig} className="h-[250px] w-full">
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} className="text-muted-foreground" />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="visits" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Source + Device + Browser charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Traffic Source */}
        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Traffic Source</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={pieChartConfig} className="h-[200px] w-full">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie data={sourceData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name }) => name}>
                  {sourceData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Device */}
        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Device</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={barChartConfig} className="h-[200px] w-full">
              <BarChart data={deviceData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Browser */}
        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Browser</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={barChartConfig} className="h-[200px] w-full">
              <BarChart data={browserData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="hsl(142 76% 36%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
