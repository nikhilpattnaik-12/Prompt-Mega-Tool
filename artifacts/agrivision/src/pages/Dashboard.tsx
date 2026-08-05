import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  Sprout, 
  Microscope, 
  FileText, 
  AlertTriangle,
  ArrowRight
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

const severityColors: Record<string, string> = {
  Healthy: 'hsl(140 40% 40%)',
  Low: 'hsl(100 40% 60%)',
  Medium: 'hsl(35 90% 50%)',
  High: 'hsl(20 80% 50%)',
  Critical: 'hsl(0 70% 50%)',
};

export default function Dashboard() {
  const { data: stats, isLoading, isError } = useGetDashboardStats();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-[300px] w-full" />
          <Skeleton className="h-[300px] w-full" />
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Unable to load dashboard</h2>
        <p className="text-muted-foreground">Please check your connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-display font-semibold tracking-tight">Farm Overview</h1>
        <p className="text-muted-foreground">High-level summary of your agricultural operations.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover-elevate transition-all border-l-4 border-l-primary/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Plots</CardTitle>
            <Sprout className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold">{stats.total_plots}</div>
            <p className="text-xs text-muted-foreground mt-1">Active registered fields</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate transition-all border-l-4 border-l-secondary/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Diagnostics Run</CardTitle>
            <Microscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold">{stats.total_diagnostics}</div>
            <p className="text-xs text-muted-foreground mt-1">Total plant analyses</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate transition-all border-l-4 border-l-accent-foreground/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Advisories Generated</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold">{stats.total_advisories}</div>
            <p className="text-xs text-muted-foreground mt-1">Custom action plans</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2 lg:col-span-1 border-t-4 border-t-primary/20">
          <CardHeader>
            <CardTitle>Disease Severity</CardTitle>
            <CardDescription>Breakdown of all diagnostics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.severity_breakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="severity_level" 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {stats.severity_breakdown.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={severityColors[entry.severity_level] || 'hsl(var(--primary))'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 lg:col-span-1 border-t-4 border-t-secondary/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Diagnostics</CardTitle>
              <CardDescription>Latest crop analyses</CardDescription>
            </div>
            <Link href="/history" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recent_diagnostics.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No diagnostics run yet.</p>
              ) : (
                stats.recent_diagnostics.slice(0, 4).map((diag) => (
                  <div key={diag.id} className="flex items-center justify-between border-b border-border/50 last:border-0 pb-3 last:pb-0">
                    <div>
                      <p className="font-medium text-sm">{diag.crop_name}</p>
                      <p className="text-xs text-muted-foreground">{diag.condition_detected}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        diag.severity_level === 'Critical' ? 'bg-destructive/10 text-destructive' :
                        diag.severity_level === 'High' ? 'bg-orange-500/10 text-orange-600' :
                        diag.severity_level === 'Medium' ? 'bg-amber-500/10 text-amber-600' :
                        diag.severity_level === 'Low' ? 'bg-green-500/10 text-green-600' :
                        'bg-primary/10 text-primary'
                      }`}>
                        {diag.severity_level}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {format(new Date(diag.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 lg:col-span-1 border-t-4 border-t-accent-foreground/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Advisories</CardTitle>
              <CardDescription>Latest generated plans</CardDescription>
            </div>
            <Link href="/history" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recent_advisories.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No advisories generated yet.</p>
              ) : (
                stats.recent_advisories.slice(0, 4).map((adv) => (
                  <div key={adv.id} className="flex items-center justify-between border-b border-border/50 last:border-0 pb-3 last:pb-0">
                    <div>
                      <p className="font-medium text-sm">{adv.crop_name}</p>
                      <p className="text-xs text-muted-foreground">Stage: {adv.growth_stage}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground">
                        {format(new Date(adv.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
