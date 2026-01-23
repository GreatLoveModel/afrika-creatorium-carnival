import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, PieChart as PieChartIcon } from 'lucide-react';

interface Demo {
  id: string;
  title: string;
  vote_count: number;
  weighted_score: number;
  created_at: string;
  genre?: string;
}

interface VoteAnalyticsChartProps {
  demos: Demo[];
  title?: string;
}

const COLORS = ['hsl(var(--accent))', 'hsl(var(--primary))', 'hsl(var(--secondary))', '#10b981', '#f59e0b', '#8b5cf6'];

export function VoteAnalyticsChart({ demos, title = 'Vote Analytics' }: VoteAnalyticsChartProps) {
  // Prepare data for charts
  const trendData = useMemo(() => {
    if (!demos || demos.length === 0) return [];
    
    // Group by date and accumulate votes
    const sortedDemos = [...demos].sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    
    let cumulativeVotes = 0;
    return sortedDemos.map(demo => {
      cumulativeVotes += demo.vote_count || 0;
      return {
        name: new Date(demo.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        votes: demo.vote_count || 0,
        cumulative: cumulativeVotes,
        score: Math.round((demo.weighted_score || 0) * 10) / 10,
      };
    });
  }, [demos]);

  const demoComparisonData = useMemo(() => {
    if (!demos || demos.length === 0) return [];
    return demos
      .slice(0, 6)
      .map(demo => ({
        name: demo.title.length > 15 ? demo.title.substring(0, 15) + '...' : demo.title,
        votes: demo.vote_count || 0,
        score: Math.round((demo.weighted_score || 0) * 10) / 10,
      }));
  }, [demos]);

  const genreData = useMemo(() => {
    if (!demos || demos.length === 0) return [];
    const genreCounts: Record<string, number> = {};
    demos.forEach(demo => {
      const genre = demo.genre || 'Unknown';
      genreCounts[genre] = (genreCounts[genre] || 0) + (demo.vote_count || 0);
    });
    return Object.entries(genreCounts).map(([name, value]) => ({ name, value }));
  }, [demos]);

  const totalVotes = demos?.reduce((sum, d) => sum + (d.vote_count || 0), 0) || 0;
  const avgScore = demos?.length 
    ? Math.round((demos.reduce((sum, d) => sum + (d.weighted_score || 0), 0) / demos.length) * 10) / 10 
    : 0;

  if (!demos || demos.length === 0) {
    return (
      <div className="bg-card rounded-xl p-6 border border-border text-center">
        <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No demo data available for analytics</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-accent" />
            <span className="text-xs text-muted-foreground uppercase">Total Votes</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalVotes.toLocaleString()}</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground uppercase">Avg Score</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{avgScore}</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <PieChartIcon className="w-4 h-4 text-secondary" />
            <span className="text-xs text-muted-foreground uppercase">Demos</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{demos.length}</p>
        </div>
      </div>

      {/* Vote Trend Chart */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-accent" />
          Vote Trend Over Time
        </h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorVotes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="cumulative" 
                stroke="hsl(var(--accent))" 
                fillOpacity={1} 
                fill="url(#colorVotes)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Demo Comparison Bar Chart */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Demo Performance Comparison
        </h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={demoComparisonData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={100} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="votes" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Genre Distribution Pie Chart */}
      {genreData.length > 0 && (
        <div className="bg-card rounded-xl p-6 border border-border">
          <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-secondary" />
            Votes by Genre
          </h4>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genreData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {genreData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </motion.div>
  );
}
