import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { VoteAnalyticsChart } from '@/components/dashboard/VoteAnalyticsChart';
import { Bell, Home, Sparkles, BarChart3, User, Upload, Users, Music, ChevronRight, TrendingUp, Wallet, Calendar, Plus, Play, Edit } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function CreatorDashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: demos } = useQuery({
    queryKey: ['creator-demos', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from('creator_demos').select('*').eq('creator_id', user.id).order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const totalVotes = demos?.reduce((sum: number, d: any) => sum + (d.vote_count || 0), 0) || 0;
  const topDemo = demos?.sort((a: any, b: any) => (b.vote_count || 0) - (a.vote_count || 0))[0];

  const aiTools = [
    { id: 'generate', label: t.dashboard.generateDemo, icon: Sparkles, description: t.dashboard.aiPoweredCreation, path: '/creatorium' },
    { id: 'remix', label: t.dashboard.createVersions, icon: Music, description: t.dashboard.exploreAlternateTakes, path: '/creatorium' },
    { id: 'collaborate', label: t.dashboard.findCollaborators, icon: Users, description: t.dashboard.matchWithCreators, path: '/creatorium' },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <ACCLogo size="sm" variant="dark" />
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <button className="relative"><Bell className="w-5 h-5 text-muted-foreground" /><span className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full" /></button>
          </div>
        </div>
      </header>

      <div className="container max-w-4xl mx-auto px-4 py-6">
        {/* Stats Overview */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-6 mb-6 text-primary-foreground">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/20 px-2 py-1 rounded">{demos?.length || 0} {t.dashboard.totalDemos}</span>
            <span className="text-sm text-primary-foreground/70">{t.dashboard.yourProject}</span>
          </div>
          <div className="flex items-end justify-between">
            <div><h2 className="font-display text-3xl mb-1">{totalVotes.toLocaleString()}</h2><p className="text-sm text-primary-foreground/70">{t.dashboard.totalVotes}</p></div>
            <div className="text-right"><span className="text-sm font-semibold text-accent flex items-center gap-1"><TrendingUp className="w-4 h-4" />+12%</span><p className="text-xs text-primary-foreground/70">{t.dashboard.thisWeek}</p></div>
          </div>
          {topDemo && <div className="mt-4 pt-4 border-t border-primary-foreground/20"><p className="text-sm text-primary-foreground/70"><span className="text-accent">{t.dashboard.topDemo}:</span> {topDemo.title}</p></div>}
        </motion.div>

        {/* Tabs for Overview and Analytics */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* My Demos */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg text-foreground">{t.dashboard.myDemos}</h3>
                <Button variant="outline" size="sm" asChild><Link to="/submit-demo"><Plus className="w-4 h-4 mr-1" />{t.dashboard.createNew}</Link></Button>
              </div>
              <div className="space-y-3">
                {demos?.slice(0, 3).map((demo: any) => (
                  <div key={demo.id} className="bg-card rounded-xl p-4 border border-border flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center"><Play className="w-5 h-5 text-accent" /></div>
                    <div className="flex-1"><h4 className="font-semibold text-foreground">{demo.title}</h4><p className="text-sm text-muted-foreground">{demo.vote_count || 0} {t.voting.votes} • {demo.status}</p></div>
                    <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                  </div>
                ))}
                {(!demos || demos.length === 0) && <p className="text-muted-foreground text-center py-4">{t.common.noResults}</p>}
              </div>
            </motion.section>

            {/* Creatorium AI */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="flex items-center gap-2 mb-4"><Sparkles className="w-5 h-5 text-accent" /><h3 className="font-display text-lg text-foreground">{t.dashboard.creatoriumAI}</h3></div>
              <div className="space-y-3">
                {aiTools.map((tool, index) => (
                  <Link key={tool.id} to={tool.path}>
                    <motion.button initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + index * 0.1 }} className="w-full bg-card rounded-xl p-4 border border-border flex items-center gap-4 hover:shadow-md hover:border-accent/30 transition-all text-left">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center"><tool.icon className="w-6 h-6 text-accent" /></div>
                      <div className="flex-1"><h4 className="font-semibold text-foreground">{tool.label}</h4><p className="text-sm text-muted-foreground">{tool.description}</p></div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </motion.button>
                  </Link>
                ))}
              </div>
            </motion.section>

            {/* Quick Actions */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <h3 className="font-display text-lg text-foreground mb-4">{t.dashboard.quickActions}</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="golden" className="h-auto py-4 flex-col gap-2" asChild><Link to="/submit-demo"><Upload className="w-5 h-5" /><span className="text-sm">{t.dashboard.uploadDemo}</span></Link></Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild><Link to="/connect-bloom/invite"><Users className="w-5 h-5" /><span className="text-sm">{t.dashboard.inviteCollaborator}</span></Link></Button>
              </div>
            </motion.section>

            {/* Royalties */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <h3 className="font-display text-lg text-foreground mb-4">{t.dashboard.royaltiesRights}</h3>
              <div className="bg-card rounded-xl p-5 border border-border">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center"><Wallet className="w-6 h-6 text-accent" /></div>
                  <div className="flex-1"><h4 className="font-semibold text-foreground">$0.00</h4><p className="text-sm text-muted-foreground">{t.dashboard.pendingEarnings}</p></div>
                  <Button variant="ghost" size="sm" asChild><Link to="/wallet">{t.common.view} <ChevronRight className="w-4 h-4" /></Link></Button>
                </div>
                <div className="text-xs text-muted-foreground">{t.dashboard.earningsInfo} <Link to="#" className="text-accent ml-1">{t.dashboard.learnMore}</Link></div>
              </div>
            </motion.section>

            {/* Schedule */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <h3 className="font-display text-lg text-foreground mb-4">{t.dashboard.yourSchedule}</h3>
              <div className="bg-card rounded-xl p-5 border border-border">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center"><Calendar className="w-6 h-6 text-muted-foreground" /></div>
                  <div className="flex-1"><h4 className="font-semibold text-foreground">{t.dashboard.noUpcomingEvents}</h4><p className="text-sm text-muted-foreground">{t.dashboard.checkBackOnce}</p></div>
                </div>
              </div>
            </motion.section>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <VoteAnalyticsChart demos={demos || []} title="Analytics" />
          </TabsContent>
        </Tabs>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border safe-bottom">
        <div className="container max-w-lg mx-auto px-4">
          <div className="flex items-center justify-around py-3">
            <Link to="/dashboard/creator" className="flex flex-col items-center gap-1 text-accent"><Home className="w-5 h-5" /><span className="text-xs">{t.dashboard.home}</span></Link>
            <Link to="/creatorium" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent transition-colors"><Sparkles className="w-5 h-5" /><span className="text-xs">{t.dashboard.aiTools}</span></Link>
            <Link to="/voting" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent transition-colors"><BarChart3 className="w-5 h-5" /><span className="text-xs">{t.dashboard.analytics}</span></Link>
            <Link to="/wallet" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent transition-colors"><User className="w-5 h-5" /><span className="text-xs">{t.dashboard.profile}</span></Link>
          </div>
        </div>
      </nav>
    </div>
  );
}
