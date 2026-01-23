import { motion } from 'framer-motion';
import { ArrowLeft, Vote, Shield, TrendingUp, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VotingGrid } from '@/components/voting/VotingGrid';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function Voting() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            {!isAuthenticated && (
              <Link to="/onboarding/fan">
                <Button variant="golden" size="sm">{t.voting.signInToVote}</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            {t.voting.title}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {t.voting.subtitle}
          </p>
        </motion.div>

        {/* Trust indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12"
        >
          <div className="flex items-center gap-4 p-4 bg-card/60 rounded-xl border border-primary/10">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">{t.voting.antiFraud}</h3>
              <p className="text-sm text-muted-foreground">Rate-limited, verified voting</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-card/60 rounded-xl border border-primary/10">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">{t.voting.engagementWeighted}</h3>
              <p className="text-sm text-muted-foreground">Quality over quantity</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-card/60 rounded-xl border border-primary/10">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">{t.voting.realTime}</h3>
              <p className="text-sm text-muted-foreground">Watch votes update live</p>
            </div>
          </div>
        </motion.div>

        {/* Voting grid */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <Vote className="w-6 h-6 text-primary" />
            <h2 className="font-display text-2xl font-semibold text-foreground">{t.voting.openForVoting}</h2>
          </div>
          <VotingGrid status="in_voting" />
        </section>

        {/* All demos section */}
        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-foreground mb-6">{t.voting.allSubmissions}</h2>
          <VotingGrid status="submitted" maxItems={6} />
        </section>
      </main>
    </div>
  );
}
