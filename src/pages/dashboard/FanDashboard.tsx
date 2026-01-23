import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Heart, Vote, Bell, Watch, Home, Search, User, Play, ChevronRight, Sparkles, Clock, BarChart3, Eye, MessageSquare, Share2 } from 'lucide-react';

export default function FanDashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const { data: engagement } = useQuery({
    queryKey: ['user-engagement', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase.from('user_engagement').select('*').eq('user_id', user.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: demos } = useQuery({
    queryKey: ['featured-demos'],
    queryFn: async () => {
      const { data } = await supabase.from('creator_demos').select('*, profiles:creator_id(display_name)').order('vote_count', { ascending: false }).limit(3);
      return data || [];
    },
  });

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

      <div className="container max-w-lg mx-auto px-4 py-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-6 mb-6 text-primary-foreground">
          <div className="flex items-center gap-2 mb-2"><Clock className="w-4 h-4 text-accent" /><span className="text-sm font-medium text-accent">ACC 2026</span></div>
          <h2 className="font-display text-2xl mb-1">142 {t.dashboard.daysUntilCarnival}</h2>
          <p className="text-sm text-primary-foreground/70">Lagos, Nigeria • June 15-20</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 gap-4 mb-8">
          <Button variant="golden" size="lg" className="h-auto py-4 flex-col gap-2" asChild><Link to="/voting"><Vote className="w-6 h-6" /><span>{t.dashboard.voteNow}</span></Link></Button>
          <Button variant="connection" size="lg" className="h-auto py-4 flex-col gap-2" asChild><Link to="/connect-bloom"><Heart className="w-6 h-6" /><span>{t.dashboard.sendPulse}</span></Link></Button>
        </motion.div>

        {/* Engagement Metrics */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-8">
          <h3 className="font-display text-lg text-foreground mb-4">{t.dashboard.engagementMetrics}</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card rounded-xl p-4 border border-border"><div className="flex items-center gap-2 mb-2"><Eye className="w-4 h-4 text-accent" /><span className="text-xs text-muted-foreground">{t.dashboard.demosWatched}</span></div><p className="text-2xl font-bold text-foreground">{engagement?.demos_watched || 0}</p></div>
            <div className="bg-card rounded-xl p-4 border border-border"><div className="flex items-center gap-2 mb-2"><MessageSquare className="w-4 h-4 text-accent" /><span className="text-xs text-muted-foreground">{t.dashboard.commentsPosted}</span></div><p className="text-2xl font-bold text-foreground">{engagement?.comments_made || 0}</p></div>
            <div className="bg-card rounded-xl p-4 border border-border"><div className="flex items-center gap-2 mb-2"><Share2 className="w-4 h-4 text-accent" /><span className="text-xs text-muted-foreground">{t.dashboard.sharesCompleted}</span></div><p className="text-2xl font-bold text-foreground">{engagement?.shares_made || 0}</p></div>
            <div className="bg-card rounded-xl p-4 border border-border"><div className="flex items-center gap-2 mb-2"><BarChart3 className="w-4 h-4 text-accent" /><span className="text-xs text-muted-foreground">Score</span></div><p className="text-2xl font-bold text-foreground">{engagement?.engagement_score?.toFixed(1) || '1.0'}</p></div>
          </div>
        </motion.section>

        {/* Featured Creators */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg text-foreground">{t.dashboard.featuredCreators}</h3>
            <Link to="/voting" className="text-sm text-accent flex items-center gap-1">{t.dashboard.seeAll} <ChevronRight className="w-4 h-4" /></Link>
          </div>
          <div className="space-y-3">
            {demos?.map((demo: any, index: number) => (
              <motion.div key={demo.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + index * 0.1 }} className="bg-card rounded-xl p-4 border border-border flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center"><span className="font-display text-accent text-lg">{demo.title?.charAt(0)}</span></div>
                <div className="flex-1"><h4 className="font-semibold text-foreground">{demo.title}</h4><p className="text-sm text-muted-foreground">{demo.genre || 'Music'}</p></div>
                <div className="text-right"><span className="text-sm font-semibold text-accent">{demo.vote_count || 0}</span><p className="text-xs text-muted-foreground">{t.voting.votes}</p></div>
                <Button variant="ghost" size="icon"><Play className="w-5 h-5" /></Button>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Connect Status */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-8">
          <h3 className="font-display text-lg text-foreground mb-4">{t.dashboard.connectStatus}</h3>
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center pulse-connection"><Watch className="w-6 h-6 text-accent" /></div>
              <div className="flex-1"><h4 className="font-semibold text-foreground">{t.dashboard.notPairedYet}</h4><p className="text-sm text-muted-foreground">{t.dashboard.connectWithLovedOnes}</p></div>
              <Button variant="outline" size="sm" asChild><Link to="/connect-wearable">{t.dashboard.setup}</Link></Button>
            </div>
          </div>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h3 className="font-display text-lg text-foreground mb-4">{t.bloom.title}</h3>
          <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl p-5 border border-accent/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center"><Sparkles className="w-6 h-6 text-accent" /></div>
              <div className="flex-1"><h4 className="font-semibold text-foreground">{t.dashboard.connectionGarden}</h4><p className="text-sm text-muted-foreground">{t.dashboard.noBloomsYet}</p></div>
            </div>
          </div>
        </motion.section>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border safe-bottom">
        <div className="container max-w-lg mx-auto px-4">
          <div className="flex items-center justify-around py-3">
            <Link to="/dashboard/fan" className="flex flex-col items-center gap-1 text-accent"><Home className="w-5 h-5" /><span className="text-xs">{t.dashboard.home}</span></Link>
            <Link to="/voting" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent transition-colors"><Search className="w-5 h-5" /><span className="text-xs">{t.dashboard.discover}</span></Link>
            <Link to="/voting" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent transition-colors"><Vote className="w-5 h-5" /><span className="text-xs">{t.dashboard.vote}</span></Link>
            <Link to="/wallet" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent transition-colors"><User className="w-5 h-5" /><span className="text-xs">{t.dashboard.profile}</span></Link>
          </div>
        </div>
      </nav>
    </div>
  );
}
