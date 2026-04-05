import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Eye, Activity, Globe, Monitor, Smartphone } from "lucide-react";
import { format, subDays, subMonths, startOfDay, startOfWeek, startOfMonth, startOfYear } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["hsl(var(--primary))", "hsl(var(--destructive))", "hsl(var(--secondary))", "#8884d8", "#ffc658"];

function useVisitStats() {
  return useQuery({
    queryKey: ["visit-stats"],
    queryFn: async () => {
      const now = new Date();
      const todayStart = startOfDay(now).toISOString();
      const weekStart = startOfWeek(now).toISOString();
      const monthStart = startOfMonth(now).toISOString();
      const yearStart = startOfYear(now).toISOString();
      const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000).toISOString();

      const [total, today, weekly, monthly, yearly, live] = await Promise.all([
        supabase.from("site_visits" as any).select("id", { count: "exact", head: true }) as any,
        supabase.from("site_visits" as any).select("id", { count: "exact", head: true }).gte("created_at", todayStart) as any,
        supabase.from("site_visits" as any).select("id", { count: "exact", head: true }).gte("created_at", weekStart) as any,
        supabase.from("site_visits" as any).select("id", { count: "exact", head: true }).gte("created_at", monthStart) as any,
        supabase.from("site_visits" as any).select("id", { count: "exact", head: true }).gte("created_at", yearStart) as any,
        supabase.from("site_visits" as any).select("session_id").gte("created_at", fiveMinAgo) as any,
      ]);

      const uniqueLive = new Set((live.data || []).map((r: any) => r.session_id)).size;

      return {
        total: total.count || 0,
        today: today.count || 0,
        weekly: weekly.count || 0,
        monthly: monthly.count || 0,
        yearly: yearly.count || 0,
        live: uniqueLive,
      };
    },
    refetchInterval: 30000,
  });
}

function useChartData(range: string) {
  return useQuery({
    queryKey: ["visit-chart", range],
    queryFn: async () => {
      const now = new Date();
      let since: Date;
      if (range === "weekly") since = subDays(now, 7);
      else if (range === "monthly") since = subMonths(now, 1);
      else since = subMonths(now, 12);

      const { data } = await supabase
        .from("site_visits" as any)
        .select("created_at")
        .gte("created_at", since.toISOString())
        .order("created_at") as any;

      const visits = (data || []) as { created_at: string }[];
      const grouped: Record<string, number> = {};

      visits.forEach(v => {
        const key = range === "yearly"
          ? format(new Date(v.created_at), "yyyy-MM")
          : format(new Date(v.created_at), "yyyy-MM-dd");
        grouped[key] = (grouped[key] || 0) + 1;
      });

      return Object.entries(grouped).map(([date, count]) => ({ date, visitors: count }));
    },
  });
}

function useSourceData() {
  return useQuery({
    queryKey: ["visit-sources"],
    queryFn: async () => {
      const { data } = await supabase.from("site_visits" as any).select("source") as any;
      const counts: Record<string, number> = {};
      (data || []).forEach((v: any) => { counts[v.source] = (counts[v.source] || 0) + 1; });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },
  });
}

function useRecentVisits(dateFrom: string, dateTo: string) {
  return useQuery({
    queryKey: ["recent-visits", dateFrom, dateTo],
    queryFn: async () => {
      let q = supabase.from("site_visits" as any).select("*").order("created_at", { ascending: false }).limit(100) as any;
      if (dateFrom) q = q.gte("created_at", new Date(dateFrom).toISOString());
      if (dateTo) q = q.lte("created_at", new Date(dateTo + "T23:59:59").toISOString());
      const { data } = await q;
      return (data || []) as any[];
    },
  });
}

function StatCard({ title, value, icon: Icon, live }: { title: string; value: number; icon: any; live?: boolean }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-6">
        <div className="rounded-lg bg-primary/10 p-3">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground flex items-center gap-2">
            {value.toLocaleString()}
            {live && <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VisitorAnalytics() {
  const { data: stats } = useVisitStats();
  const [chartRange, setChartRange] = useState("weekly");
  const { data: chartData } = useChartData(chartRange);
  const { data: sourceData } = useSourceData();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const { data: recentVisits } = useRecentVisits(dateFrom, dateTo);
  const [liveCount, setLiveCount] = useState(stats?.live || 0);

  useEffect(() => { if (stats) setLiveCount(stats.live); }, [stats]);

  // Real-time subscription for live count
  useEffect(() => {
    const channel = supabase.channel("live-visits").on(
      "postgres_changes" as any,
      { event: "INSERT", schema: "public", table: "site_visits" },
      () => setLiveCount(c => c + 1)
    ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const s = stats || { total: 0, today: 0, weekly: 0, monthly: 0, yearly: 0, live: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground">Visitor Analytics</h1>
        <p className="text-muted-foreground text-sm">Monitor website traffic and visitor data</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        <StatCard title="Live Now" value={liveCount} icon={Activity} live />
        <StatCard title="Today" value={s.today} icon={Eye} />
        <StatCard title="This Week" value={s.weekly} icon={Users} />
        <StatCard title="This Month" value={s.monthly} icon={Users} />
        <StatCard title="This Year" value={s.yearly} icon={Globe} />
        <StatCard title="All Time" value={s.total} icon={Globe} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <CardTitle className="text-base md:text-lg">Traffic Trend</CardTitle>
              <Tabs value={chartRange} onValueChange={setChartRange}>
                <TabsList>
                  <TabsTrigger value="weekly" className="text-xs md:text-sm">7 Days</TabsTrigger>
                  <TabsTrigger value="monthly" className="text-xs md:text-sm">30 Days</TabsTrigger>
                  <TabsTrigger value="yearly" className="text-xs md:text-sm">12 Months</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] md:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }} />
                  <Line type="monotone" dataKey="visitors" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base md:text-lg">Traffic Sources</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px] md:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sourceData || []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {(sourceData || []).map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Visits Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base md:text-lg">Recent Visits</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <div className="flex gap-2 items-center">
                <Label className="text-sm">From</Label>
                <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-auto" />
              </div>
              <div className="flex gap-2 items-center">
                <Label className="text-sm">To</Label>
                <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-auto" />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Page</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Device</TableHead>
                  <TableHead>Browser</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(recentVisits || []).map((v: any) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-mono text-sm">{v.page_path}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{v.source}</Badge>
                    </TableCell>
                    <TableCell className="flex items-center gap-1">
                      {v.device === "mobile" ? <Smartphone className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                      <span className="capitalize">{v.device}</span>
                    </TableCell>
                    <TableCell>{v.browser}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{format(new Date(v.created_at), "MMM d, HH:mm")}</TableCell>
                  </TableRow>
                ))}
                {(!recentVisits || recentVisits.length === 0) && (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No visits recorded yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
